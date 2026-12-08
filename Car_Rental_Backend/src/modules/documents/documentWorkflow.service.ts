import { BookingStatus, VerificationStatus } from '@prisma/client';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { r2StorageService } from '../storage/r2.service';
import { documentRepository } from './document.repository';
import { documentAiService } from './documentAi.service';
import { prisma } from '../../config/database';
import { securityLogger } from '../../config/logger';
import { DOCUMENT_RESUBMISSION_HOLD_MINUTES } from '../../core/constants/booking';
import { configurationService } from '../configuration/configuration.service';

type ObjectKeys = {
  licenseFrontKey: string;
  licenseBackKey: string;
  idCardFrontKey: string;
  idCardBackKey: string;
  addressProofKey: string;
};

export class DocumentWorkflowService {
  async savePrivateDocumentKeys(
    bookingId: string,
    actorId: string,
    isAdmin: boolean,
    saveToProfile: boolean,
    keys: ObjectKeys,
  ) {
    const booking = await documentRepository.findBookingAccess(bookingId);
    if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    if (!isAdmin && booking.userId !== actorId) throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
    if (booking.status !== BookingStatus.RESERVED) throw new AppError('Documents can only be saved for RESERVED bookings.', ErrorCode.BAD_USER_INPUT);

    const ownerId = booking.userId ?? actorId;
    for (const key of Object.values(keys)) r2StorageService.assertDocumentKey(key, ownerId, booking.id);

    return documentRepository.createPrivateR2Document({
      bookingId: booking.id,
      userId: ownerId,
      saveToProfile,
      keys,
    });
  }

  private async assertBookingAccess(bookingId: string, actorId: string, isAdmin: boolean) {
    const booking = await documentRepository.findPrivateDocumentForBooking(bookingId);
    if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    if (!isAdmin && booking.userId !== actorId) {
      throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
    }
    if (!booking.documents || !booking.documentId) {
      throw new AppError('No private documents are linked to this booking.', ErrorCode.NOT_FOUND);
    }
    return booking;
  }

  async getPrivateBookingDocumentReview(bookingId: string) {
    const booking = await documentRepository.findPrivateDocumentForBooking(bookingId);
    if (!booking?.documents || !booking.documentId) {
      throw new AppError('No private documents are linked to this booking.', ErrorCode.NOT_FOUND);
    }
    const document = booking.documents;
    const keys = [
      document.licenseFrontKey,
      document.licenseBackKey,
      document.idCardFrontKey,
      document.idCardBackKey,
      document.addressProofKey,
    ];
    if (keys.some((key) => !key)) {
      throw new AppError('This booking does not use private document storage.', ErrorCode.BAD_USER_INPUT);
    }
    for (const key of keys) {
      if (booking.userId) r2StorageService.assertDocumentKey(key!, booking.userId, booking.id);
      else r2StorageService.assertDocumentKey(key!);
    }
    return {
      id: document.id,
      status: document.status,
      licenseFrontDownloadUrl: r2StorageService.createDownloadUrl(document.licenseFrontKey!),
      licenseBackDownloadUrl: r2StorageService.createDownloadUrl(document.licenseBackKey!),
      idCardFrontDownloadUrl: r2StorageService.createDownloadUrl(document.idCardFrontKey!),
      idCardBackDownloadUrl: r2StorageService.createDownloadUrl(document.idCardBackKey!),
      addressProofDownloadUrl: r2StorageService.createDownloadUrl(document.addressProofKey!),
      licenseNumber: document.licenseNumber,
      licenseExpiry: document.licenseExpiry,
      age: document.age,
      idNumber: document.idNumber,
      idExpiry: document.idExpiry,
      address: document.address,
      ocrConfidence: document.ocrConfidence ? Number(document.ocrConfidence) : null,
      ocrProcessedAt: document.ocrProcessedAt,
      ocrProcessorVersion: document.ocrProcessorVersion,
      ocrReviewRequired: document.ocrReviewRequired,
      ocrFieldConfidence: document.ocrFieldConfidence,
    };
  }

  async processPrivateBookingDocuments(bookingId: string, actorId: string, isAdmin: boolean) {
    const booking = await this.assertBookingAccess(bookingId, actorId, isAdmin);
    const document = booking.documents!;
    const keys = [
      document.licenseFrontKey,
      document.licenseBackKey,
      document.idCardFrontKey,
      document.idCardBackKey,
      document.addressProofKey,
    ];
    if (keys.some((key) => !key)) {
      throw new AppError('Private document set is incomplete.', ErrorCode.BAD_USER_INPUT);
    }
    for (const key of keys) {
      if (booking.userId) r2StorageService.assertDocumentKey(key!, booking.userId, booking.id);
      else r2StorageService.assertDocumentKey(key!);
    }

    if (!await documentRepository.claimForOcr(document.id)) {
      throw new AppError('Documents are not ready for OCR processing.', ErrorCode.BAD_USER_INPUT);
    }
    await documentRepository.addAuditEvent({
      documentId: document.id, actorId, action: 'OCR_STARTED', fromStatus: 'UPLOADED', toStatus: 'OCR_PROCESSING',
    });

    try {
      const [licenseFront, idFront, addressProof] = await Promise.all([
        r2StorageService.downloadPrivateDocument(document.licenseFrontKey!),
        r2StorageService.downloadPrivateDocument(document.idCardFrontKey!),
        r2StorageService.downloadPrivateDocument(document.addressProofKey!),
      ]);
      const [license, identity, address] = await Promise.all([
        documentAiService.extract(licenseFront.buffer, licenseFront.contentType),
        documentAiService.extract(idFront.buffer, idFront.contentType),
        documentAiService.extract(addressProof.buffer, addressProof.contentType),
      ]);
      const confidence = (license.confidence + identity.confidence + address.confidence) / 3;
      const ocrPolicy = await configurationService.getPublishedValue('OCR_POLICY');
      const minimumConfidence = typeof ocrPolicy?.minimumConfidence === 'number' && ocrPolicy.minimumConfidence >= 0 && ocrPolicy.minimumConfidence <= 1 ? ocrPolicy.minimumConfidence : 0.82;
      const reviewRequired = confidence < minimumConfidence || Boolean(ocrPolicy?.alwaysRequireReview ?? true);
      const updated = await documentRepository.update(document.id, {
        status: VerificationStatus.MANUAL_REVIEW,
        licenseNumber: license.licenseNumber ?? null,
        licenseExpiry: parseOcrDate(license.licenseExpiry),
        idNumber: identity.idNumber ?? null,
        idExpiry: parseOcrDate(identity.idExpiry),
        address: address.address ?? null,
        age: calculateAge(license.birthDate ?? identity.birthDate),
        ocrConfidence: confidence,
        ocrFieldConfidence: { ...license.fieldConfidence, ...identity.fieldConfidence, ...address.fieldConfidence },
        ocrReviewRequired: reviewRequired,
        ocrProcessedAt: new Date(),
        ocrProcessorVersion: `document-ai/${license.processorVersion}`,
      });
      await documentRepository.addAuditEvent({
        documentId: document.id, actorId, action: 'OCR_COMPLETED', fromStatus: 'OCR_PROCESSING', toStatus: 'MANUAL_REVIEW',
      });
      securityLogger.info('Private document OCR completed; manual review required', { documentId: document.id, bookingId });
      return updated;
    } catch (error) {
      await prisma.documents.updateMany({
        where: { id: document.id, status: VerificationStatus.OCR_PROCESSING },
        data: { status: VerificationStatus.UPLOADED },
      });
      await documentRepository.addAuditEvent({
        documentId: document.id, actorId, action: 'OCR_FAILED', fromStatus: 'OCR_PROCESSING', toStatus: 'UPLOADED',
      });
      securityLogger.error('Private document OCR failed', { documentId: document.id, bookingId });
      throw error;
    }
  }

  async reviewPrivateBookingDocuments(
    bookingId: string,
    actorId: string,
    decision: 'APPROVED' | 'REJECTED',
    reason?: string | null,
  ) {
    const booking = await this.assertBookingAccess(bookingId, actorId, true);
    const document = booking.documents!;
    if (document.status !== VerificationStatus.MANUAL_REVIEW) {
      throw new AppError('Only documents awaiting manual review can be decided.', ErrorCode.BAD_USER_INPUT);
    }
    const cleanReason = reason?.trim() || null;
    if (decision === 'REJECTED' && !cleanReason) {
      throw new AppError('A rejection reason is required.', ErrorCode.BAD_USER_INPUT);
    }

    if (decision === 'APPROVED') {
      const updated = await prisma.$transaction(async (tx) => {
        const changed = await tx.documents.updateMany({
          where: { id: document.id, status: VerificationStatus.MANUAL_REVIEW },
          data: { status: VerificationStatus.APPROVED },
        });
        if (changed.count !== 1) throw new AppError('Document review state changed. Refresh and try again.', ErrorCode.BAD_USER_INPUT);
        await tx.booking.update({ where: { id: booking.id }, data: { documentRejectedAt: null, documentReuploadDeadline: null } });
        await tx.documentReviewAuditEvent.create({
          data: { documentId: document.id, actorId, action: 'MANUAL_APPROVED', fromStatus: 'MANUAL_REVIEW', toStatus: 'APPROVED' },
        });
        return tx.documents.findUniqueOrThrow({ where: { id: document.id } });
      });
      securityLogger.info('Private documents manually approved', { documentId: document.id, bookingId, actorId });
      return updated;
    }

    const keys = [document.licenseFrontKey, document.licenseBackKey, document.idCardFrontKey, document.idCardBackKey, document.addressProofKey]
      .filter((key): key is string => Boolean(key));
    await Promise.all(keys.map((key) => r2StorageService.deletePrivateDocument(key)));
    const rejectedAt = new Date();
    const reuploadDeadline = new Date(
      rejectedAt.getTime() + DOCUMENT_RESUBMISSION_HOLD_MINUTES * 60 * 1000,
    );
    const updated = await prisma.$transaction(async (tx) => {
      const changed = await tx.documents.updateMany({
        where: { id: document.id, status: VerificationStatus.MANUAL_REVIEW },
        data: {
          status: VerificationStatus.REJECTED,
          licenseFrontKey: null, licenseBackKey: null, idCardFrontKey: null, idCardBackKey: null, addressProofKey: null,
          licenseNumber: null, licenseExpiry: null, idNumber: null, idExpiry: null, address: null, age: null,
        },
      });
      if (changed.count !== 1) throw new AppError('Document review state changed. Refresh and try again.', ErrorCode.BAD_USER_INPUT);
      await tx.booking.updateMany({ where: { id: booking.id, documentId: document.id }, data: { documentId: null, documentRejectedAt: rejectedAt, documentReuploadDeadline: reuploadDeadline } });
      await tx.user.updateMany({ where: { documentId: document.id }, data: { documentId: null } });
      await tx.documentReviewAuditEvent.create({
        data: { documentId: document.id, actorId, action: 'MANUAL_REJECTED', fromStatus: 'MANUAL_REVIEW', toStatus: 'REJECTED', reason: cleanReason },
      });
      return tx.documents.findUniqueOrThrow({ where: { id: document.id } });
    });
    securityLogger.info('Private documents manually rejected and purged', { documentId: document.id, bookingId, actorId });
    return updated;
  }

  async correctPrivateBookingDocument(bookingId: string, actorId: string, input: { licenseNumber?: string | null; licenseExpiry?: Date | null; idNumber?: string | null; idExpiry?: Date | null; address?: string | null; reason: string }) {
    const booking = await this.assertBookingAccess(bookingId, actorId, true);
    if (booking.documents!.status !== VerificationStatus.MANUAL_REVIEW) throw new AppError('Only documents awaiting manual review can be corrected.', ErrorCode.BAD_USER_INPUT);
    const reason = input.reason.trim();
    if (!reason || reason.length > 500) throw new AppError('A correction reason is required and must be under 500 characters.', ErrorCode.BAD_USER_INPUT);
    return prisma.$transaction(async (tx) => {
      const updated = await tx.documents.update({ where: { id: booking.documents!.id }, data: { licenseNumber: input.licenseNumber?.trim() || undefined, licenseExpiry: input.licenseExpiry ?? undefined, idNumber: input.idNumber?.trim() || undefined, idExpiry: input.idExpiry ?? undefined, address: input.address?.trim() || undefined } });
      await tx.documentReviewAuditEvent.create({ data: { documentId: booking.documents!.id, actorId, action: 'MANUAL_CORRECTED', fromStatus: VerificationStatus.MANUAL_REVIEW, toStatus: VerificationStatus.MANUAL_REVIEW, reason } });
      return updated;
    });
  }
}

function parseOcrDate(value?: string): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function calculateAge(value?: string): number | null {
  if (!value) return null;
  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  if (now.getUTCMonth() < birthDate.getUTCMonth() || (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() < birthDate.getUTCDate())) age--;
  return age >= 0 && age < 130 ? age : null;
}

export const documentWorkflowService = new DocumentWorkflowService();
