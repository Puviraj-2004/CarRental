import { documentService } from './document.service';
import { GraphQLContext } from '../../graphql/context';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { isAdmin } from '../../core/middleware/admin.middleware';
import { isAdminRole } from '../../core/constants/roles';
import { documentUploadService } from './documentUpload.service';
import { documentWorkflowService } from './documentWorkflow.service';

async function assertBookingBranchScope(ctx: GraphQLContext, bookingId: string) {
  if (ctx.role !== 'ADMIN' || !ctx.branchId) return;
  const booking = await ctx.prisma.booking.findUnique({ where: { id: bookingId }, select: { pickupBranchId: true, returnBranchId: true } });
  if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
  if (booking.pickupBranchId !== ctx.branchId && booking.returnBranchId !== ctx.branchId) {
    throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
  }
}

export const documentResolvers: any = {
  // Custom field resolvers to populate userId and bookingId on Documents type [1]
  Documents: {
    userId: async (parent: any, _: any, ctx: GraphQLContext) => {
      const user = await ctx.prisma.user.findFirst({
        where: { documentId: parent.id },
        select: { id: true },
      });
      if (user) return user.id;

      const booking = await ctx.prisma.booking.findFirst({
        where: { documentId: parent.id },
        select: { userId: true },
      });
      return booking?.userId || null;
    },

    bookingId: async (parent: any, _: any, ctx: GraphQLContext) => {
      const booking = await ctx.prisma.booking.findFirst({
        where: { documentId: parent.id },
        select: { id: true },
      });
      return booking?.id || null;
    }
  },

  Query: {
    privateBookingDocumentReview: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return documentWorkflowService.getPrivateBookingDocumentReview(bookingId);
    },
    bookingDocuments: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      await assertBookingBranchScope(ctx, bookingId);

      const booking = await ctx.prisma.booking.findUnique({
        where: { id: bookingId },
        select: { userId: true },
      });
      if (!booking) {
        throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
      }
      if (booking.userId !== ctx.userId && !isAdminRole(ctx.role)) {
        throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
      }

      return documentService.getByBookingId(bookingId);
    },

    hasApprovedDocuments: async (_: unknown, __: any, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      return documentService.hasApprovedDocuments(ctx.userId);
    },
  },

  Mutation: {
    createDocumentUploadTargets: async (
      _: unknown,
      { bookingId, files }: { bookingId: string; files: Array<{ field: string; fileName: string; contentType: string; size: number }> },
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      await assertBookingBranchScope(ctx, bookingId);
      return documentUploadService.createUploadTargets(
        bookingId,
        ctx.userId,
        isAdminRole(ctx.role),
        files,
      );
    },
    savePrivateR2BookingDocuments: async (
      _: unknown,
      { bookingId, keys, saveToProfile }: { bookingId: string; keys: { licenseFrontKey: string; licenseBackKey: string; idCardFrontKey: string; idCardBackKey: string; addressProofKey: string }; saveToProfile: boolean },
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      await assertBookingBranchScope(ctx, bookingId);
      return documentWorkflowService.savePrivateDocumentKeys(
        bookingId,
        ctx.userId,
        isAdminRole(ctx.role),
        saveToProfile,
        keys,
      );
    },
    processPrivateBookingDocuments: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      await assertBookingBranchScope(ctx, bookingId);
      return documentWorkflowService.processPrivateBookingDocuments(bookingId, ctx.userId, isAdminRole(ctx.role));
    },
    reviewPrivateBookingDocuments: async (
      _: unknown,
      { bookingId, decision, reason }: { bookingId: string; decision: 'APPROVED' | 'REJECTED'; reason?: string | null },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return documentWorkflowService.reviewPrivateBookingDocuments(bookingId, ctx.userId!, decision, reason);
    },
    correctPrivateBookingDocument: async (_: unknown, { bookingId, licenseNumber, licenseExpiry, idNumber, idExpiry, address, reason }: { bookingId: string; licenseNumber?: string | null; licenseExpiry?: Date | null; idNumber?: string | null; idExpiry?: Date | null; address?: string | null; reason: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return documentWorkflowService.correctPrivateBookingDocument(bookingId, ctx.userId!, { licenseNumber, licenseExpiry, idNumber, idExpiry, address, reason });
    },
    reuseDocumentsForBooking: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      await assertBookingBranchScope(ctx, bookingId);

      const booking = await ctx.prisma.booking.findUnique({
        where: { id: bookingId },
        select: { userId: true },
      });
      if (!booking) {
        throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
      }
      if (booking.userId !== ctx.userId && !isAdminRole(ctx.role)) {
        throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
      }

      return documentService.reuseDocumentsForBooking(ctx.userId, bookingId);
    },
  },
};
