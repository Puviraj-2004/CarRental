import { BookingStatus } from '@prisma/client';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { r2StorageService } from '../storage/r2.service';
import { documentRepository } from './document.repository';

const DOCUMENT_FIELDS = new Set([
  'LICENSE_FRONT',
  'LICENSE_BACK',
  'ID_CARD_FRONT',
  'ID_CARD_BACK',
  'ADDRESS_PROOF',
]);

type UploadRequest = {
  field: string;
  fileName: string;
  contentType: string;
  size: number;
};

export class DocumentUploadService {
  async createUploadTargets(
    bookingId: string,
    actorId: string,
    isAdmin: boolean,
    requests: UploadRequest[],
  ) {
    if (requests.length === 0 || requests.length > 5) {
      throw new AppError('Between one and five document files are required.', ErrorCode.BAD_USER_INPUT);
    }

    const uniqueFields = new Set(requests.map(({ field }) => field));
    if (uniqueFields.size !== requests.length || [...uniqueFields].some((field) => !DOCUMENT_FIELDS.has(field))) {
      throw new AppError('Invalid or duplicate document upload fields.', ErrorCode.BAD_USER_INPUT);
    }

    const booking = await documentRepository.findBookingAccess(bookingId);
    if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    if (!isAdmin && booking.userId !== actorId) {
      throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
    }
    if (booking.status !== BookingStatus.RESERVED) {
      throw new AppError('Documents can only be uploaded for RESERVED bookings.', ErrorCode.BAD_USER_INPUT);
    }

    return requests.map((request) => {
      if (!request.fileName || request.fileName.length > 160 || request.size <= 0 || request.size > 10_000_000) {
        throw new AppError('Document file metadata is invalid.', ErrorCode.BAD_USER_INPUT);
      }
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(request.contentType)) {
        throw new AppError('Document file type is not allowed.', ErrorCode.BAD_USER_INPUT);
      }
      const key = r2StorageService.createDocumentKey(booking.userId ?? actorId, booking.id, request.field.toLowerCase(), request.fileName);
      const target = r2StorageService.createUploadUrl(key, 'private', request.contentType);
      return { field: request.field, ...target };
    });
  }
}

export const documentUploadService = new DocumentUploadService();
