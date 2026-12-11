import { BookingStatus } from '@prisma/client';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { prisma } from '../../config/database';
import { documentRepository } from './document.repository';
import { userRepository } from '../users/user.repository';

/** Queries and reuse for the private R2 document workflow. */
export class DocumentService {
  getByBookingId(bookingId: string) {
    return documentRepository.findByBookingId(bookingId);
  }

  async hasApprovedDocuments(userId: string) {
    const documents = await userRepository.findDocumentsByUserId(userId);
    const hasApprovedDocuments = documents?.status === 'APPROVED';
    return { hasApprovedDocuments, documents: hasApprovedDocuments ? documents : null };
  }

  async reuseDocumentsForBooking(userId: string, bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { userId: true, status: true },
    });
    if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    if (booking.userId !== userId) throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
    if (booking.status !== BookingStatus.RESERVED) {
      throw new AppError('Documents can only be attached to RESERVED bookings.', ErrorCode.BAD_USER_INPUT);
    }
    const documents = await userRepository.findDocumentsByUserId(userId);
    if (!documents || documents.status !== 'APPROVED') {
      throw new AppError('No verified profile documents found to reuse.', ErrorCode.BAD_USER_INPUT);
    }
    if (!documents.licenseFrontKey || !documents.licenseBackKey || !documents.idCardFrontKey || !documents.idCardBackKey || !documents.addressProofKey) {
      throw new AppError('Profile documents are not stored in private R2.', ErrorCode.BAD_USER_INPUT);
    }
    await documentRepository.linkDocumentToBooking(bookingId, documents.id);
    return documents;
  }
}

export const documentService = new DocumentService();
