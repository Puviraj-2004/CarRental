import { paymentService } from './payment.service';
import { GraphQLContext } from '../../graphql/context';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { isAdmin } from '../../core/middleware/admin.middleware';
import { isAdminRole } from '../../core/constants/roles';

async function assertBookingBranchScope(ctx: GraphQLContext, bookingId: string) {
  if (ctx.role !== 'ADMIN' || !ctx.branchId) return;
  const booking = await ctx.prisma.booking.findUnique({ where: { id: bookingId }, select: { pickupBranchId: true, returnBranchId: true } });
  if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
  if (booking.pickupBranchId !== ctx.branchId && booking.returnBranchId !== ctx.branchId) throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
}

export const paymentResolvers: any = {
  Payment: {
    amount: (parent: any) => Number(parent.amount),
    refundedAmount: (parent: any) => Number(parent.refundedAmount),
    refundedAt: (parent: any) => parent.refundedAt ?? null,
  },

  Query: {
    payment: async (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      const payment = await ctx.prisma.payment.findUnique({ where: { id }, select: { bookingId: true } });
      if (payment) await assertBookingBranchScope(ctx, payment.bookingId);
      return paymentService.getPaymentById(id, ctx.userId, isAdminRole(ctx.role));
    },

    paymentByBooking: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.getPaymentByBooking(bookingId, ctx.userId, isAdminRole(ctx.role));
    },

    refundPreview: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.getRefundPreview(bookingId, ctx.userId, isAdminRole(ctx.role));
    },

    myPayments: async (_: unknown, { pagination }: { pagination?: { page?: number; pageSize?: number } }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      return paymentService.getMyPayments(ctx.userId, pagination);
    },

    payments: async (_: unknown, { pagination }: { pagination?: { page?: number; pageSize?: number } }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return paymentService.getAllPayments(pagination, ctx.branchId);
    },

    paymentMethods: async (_: unknown, __: Record<string, never>, ctx: GraphQLContext) => {
      return ctx.prisma.paymentMethod.findMany({ orderBy: { name: 'asc' } });
    },
  },

  Mutation: {
    createCheckoutSession: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.createCheckoutSession(bookingId, ctx.userId, isAdminRole(ctx.role));
    },

    createBookingPaymentLink: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.createBookingPaymentLink(bookingId, ctx.userId!);
    },

    adminRecordBookingPayment: async (
      _: unknown,
      { bookingId, paymentMethodId, amount }: { bookingId: string; paymentMethodId: string; amount: number },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.adminRecordBookingPayment({
        bookingId,
        paymentMethodId,
        amount,
        adminId: ctx.userId!,
      });
    },

    adminRefundBookingPayment: async (
      _: unknown,
      { bookingId }: { bookingId: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await assertBookingBranchScope(ctx, bookingId);
      return paymentService.adminRefundBookingPayment(bookingId, ctx.userId!);
    },

    refundPayment: async (
      _: unknown,
      { paymentId }: { paymentId: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      const payment = await ctx.prisma.payment.findUnique({ where: { id: paymentId }, select: { bookingId: true } });
      if (payment) await assertBookingBranchScope(ctx, payment.bookingId);
      return paymentService.refundPayment(paymentId, true);
    },

    // ── PaymentMethod CRUD ─────────────────────────────────────────────────
    createPaymentMethod: async (
      _: unknown,
      { name }: { name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.paymentMethod.create({ data: { name } });
    },

    updatePaymentMethod: async (
      _: unknown,
      { id, name }: { id: string; name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.paymentMethod.update({ where: { id }, data: { name } });
    },

    deletePaymentMethod: async (
      _: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await ctx.prisma.paymentMethod.delete({ where: { id } });
      return true;
    },
  },
};
