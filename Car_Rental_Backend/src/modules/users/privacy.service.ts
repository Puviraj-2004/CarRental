import { randomUUID } from 'node:crypto';
import { PrivacyRequestStatus, PrivacyRequestType } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { r2StorageService } from '../storage/r2.service';

export class PrivacyService {
  async request(userId: string, type: PrivacyRequestType) {
    const existing = await prisma.privacyRequest.findFirst({ where: { userId, type, status: { in: [PrivacyRequestStatus.REQUESTED, PrivacyRequestStatus.PROCESSING] } } });
    if (existing) return existing;
    return prisma.privacyRequest.create({ data: { userId, type } });
  }

  async exportUser(userId: string, requestId?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { bookings: { include: { payment: true, drivers: true, car: { select: { plateNumber: true } } } }, documents: true } });
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    const request = requestId ? await prisma.privacyRequest.findFirst({ where: { id: requestId, userId, type: PrivacyRequestType.EXPORT } }) : await this.request(userId, PrivacyRequestType.EXPORT);
    if (!request) throw new AppError('Privacy request not found.', ErrorCode.NOT_FOUND);
    const result = { exportedAt: new Date().toISOString(), profile: { id: user.id, email: user.email, phoneNumber: user.phoneNumber, role: user.role }, bookings: user.bookings.map((booking) => ({ id: booking.id, status: booking.status, type: booking.type, startDate: booking.startDate, endDate: booking.endDate, totalPrice: booking.totalPrice, carPlate: booking.car.plateNumber, drivers: booking.drivers.map((driver) => ({ role: driver.role, fullName: driver.fullName, licenseNumber: driver.licenseNumber, status: driver.status })) })), documents: user.documents ? { id: user.documents.id, status: user.documents.status, licenseNumber: user.documents.licenseNumber, licenseExpiry: user.documents.licenseExpiry, idNumber: user.documents.idNumber, address: user.documents.address } : null };
    await prisma.privacyRequest.update({ where: { id: request.id }, data: { status: PrivacyRequestStatus.COMPLETED, processedAt: new Date(), result } });
    return result;
  }

  async eraseUser(userId: string, requestId: string, actorId: string) {
    const request = await prisma.privacyRequest.findFirst({ where: { id: requestId, userId, type: PrivacyRequestType.ERASURE, status: PrivacyRequestStatus.REQUESTED } });
    if (!request) throw new AppError('A pending erasure request is required.', ErrorCode.BAD_USER_INPUT);
    const user = await prisma.user.findUnique({ where: { id: userId }, include: { documents: true } });
    if (!user) throw new AppError('User not found.', ErrorCode.NOT_FOUND);
    const keys = user.documents ? [user.documents.licenseFrontKey, user.documents.licenseBackKey, user.documents.idCardFrontKey, user.documents.idCardBackKey, user.documents.addressProofKey].filter((key): key is string => Boolean(key)) : [];
    await Promise.all(keys.map((key) => r2StorageService.deletePrivateDocument(key)));
    return prisma.$transaction(async (tx) => {
      const anonymizedEmail = `deleted-${user.id}-${randomUUID()}@invalid.local`;
      if (user.documentId) await tx.documents.delete({ where: { id: user.documentId } });
      await tx.booking.updateMany({ where: { userId }, data: { userId: null, guestName: null, guestPhone: null, documentId: null } });
      await tx.user.update({ where: { id: userId }, data: { email: anonymizedEmail, password: randomUUID(), phoneNumber: null, documentId: null, anonymizedAt: new Date() } });
      await tx.privacyRequest.update({ where: { id: request.id }, data: { status: PrivacyRequestStatus.COMPLETED, processedAt: new Date(), processedBy: actorId, result: { anonymized: true } } });
      return true;
    });
  }

  listConsents(userId: string) { return prisma.privacyConsentEvent.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }); }
  recordConsent(userId: string, purpose: string, legalBasis: string, policyVersion: string, granted: boolean) { return prisma.privacyConsentEvent.create({ data: { userId, purpose, legalBasis, policyVersion, grantedAt: granted ? new Date() : null, revokedAt: granted ? null : new Date() } }); }
}

export const privacyService = new PrivacyService();
