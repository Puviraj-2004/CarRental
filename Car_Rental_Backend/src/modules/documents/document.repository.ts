import { Documents, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class DocumentRepository {
  async findBookingAccess(bookingId: string) {
    return prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, userId: true, status: true },
    });
  }

  async findById(id: string): Promise<Documents | null> {
    return prisma.documents.findUnique({
      where: { id },
    });
  }

  async findByBookingId(bookingId: string): Promise<Documents | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { documents: true },
    });
    return booking?.documents || null;
  }

  async findPrivateDocumentForBooking(bookingId: string) {
    return prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        userId: true,
        status: true,
        type: true,
        documentId: true,
        documents: true,
      },
    });
  }

  async claimForOcr(documentId: string): Promise<boolean> {
    const result = await prisma.documents.updateMany({
      where: { id: documentId, status: 'UPLOADED' },
      data: { status: 'OCR_PROCESSING' },
    });
    return result.count === 1;
  }

  async addAuditEvent(data: {
    documentId: string;
    actorId?: string | null;
    action: string;
    fromStatus?: 'UPLOADED' | 'OCR_PROCESSING' | 'MANUAL_REVIEW' | 'APPROVED' | 'REJECTED' | null;
    toStatus?: 'UPLOADED' | 'OCR_PROCESSING' | 'MANUAL_REVIEW' | 'APPROVED' | 'REJECTED' | null;
    reason?: string | null;
  }): Promise<void> {
    await prisma.documentReviewAuditEvent.create({ data });
  }

  async create(data: Prisma.DocumentsCreateInput): Promise<Documents> {
    return prisma.documents.create({ data });
  }

  async createPrivateR2Document(data: {
    bookingId: string;
    userId: string;
    saveToProfile: boolean;
    keys: {
      licenseFrontKey: string;
      licenseBackKey: string;
      idCardFrontKey: string;
      idCardBackKey: string;
      addressProofKey: string;
    };
  }): Promise<Documents> {
    return prisma.$transaction(async (tx) => {
      const document = await tx.documents.create({
        data: { ...data.keys, status: 'UPLOADED' },
      });
      await tx.booking.update({
        where: { id: data.bookingId },
        data: { documentId: document.id, documentRejectedAt: null, documentReuploadDeadline: null },
      });
      if (data.saveToProfile) {
        await tx.user.update({ where: { id: data.userId }, data: { documentId: document.id } });
      }
      return document;
    });
  }

  async update(id: string, data: Prisma.DocumentsUpdateInput): Promise<Documents> {
    return prisma.documents.update({
      where: { id },
      data,
    });
  }

  // Links a Document ID to a Booking record [1]
  async linkDocumentToBooking(bookingId: string, documentId: string): Promise<void> {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { documentId },
    });
  }
}

export const documentRepository = new DocumentRepository();
