import { BookingStatus, BookingType, DriverEligibilityStatus, DriverRole } from '@prisma/client';

import { isAuthenticated } from '../../core/middleware/auth.middleware';
import { isAdmin }         from '../../core/middleware/admin.middleware';
import { isAdminRole }     from '../../core/constants/roles';
import { GraphQLContext }  from '../../graphql/context';
import { bookingService }  from './booking.service';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import { driverService } from './driver.service';
import type {
  Resolvers,
  QueryMyBookingsArgs,
  QueryBookingsArgs,
  QueryBookingArgs,
  QueryBookingQuoteArgs,
  MutationCreateBookingArgs,
  MutationCancelBookingArgs,
  MutationUpdateBookingArgs,
  MutationAdminUpdateBookingStatusArgs,
} from '../../graphql/__generated__/types';

export const bookingResolvers: Partial<Resolvers> = {
  Booking: {
    pickupAt:       (parent: { startDate: Date }) => parent.startDate,
    returnAt:       (parent: { endDate: Date }) => parent.endDate,
    basePrice:      (parent) => Number(parent.basePrice),
    subtotal:       (parent) => Number(parent.subtotal),
    taxRate:        (parent) => Number(parent.taxRate),
    taxAmount:      (parent) => Number(parent.taxAmount),
    totalPrice:     (parent) => Number(parent.totalPrice),
    documentRejectedAt: (parent) => parent.documentRejectedAt ?? null,
    documentReuploadDeadline: (parent) => parent.documentReuploadDeadline ?? null,
    reminderSentAt: (parent) => parent.reminderSentAt ?? null,
  },

  Query: {
    booking: (_: unknown, { id }: QueryBookingArgs, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return bookingService.getBookingById(id, ctx.userId!, isAdminRole(ctx.role), ctx.branchId);
    },

    bookingQuote: (
      _: unknown,
      { carId, startDate, endDate, type, pickupBranchId, returnBranchId }: QueryBookingQuoteArgs,
    ) => {
      return bookingService.getBookingQuote({
        pickupBranchId, returnBranchId,
        carId,
        startDate,
        endDate,
        type: (type ?? undefined) as BookingType | undefined,
      });
    },

    myBookings: (_: unknown, { pagination }: QueryMyBookingsArgs, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return bookingService.getMyBookings(
        ctx.userId!,
        pagination != null
          ? { page: pagination.page ?? undefined, pageSize: pagination.pageSize ?? undefined }
          : undefined,
      );
    },

    bookings: (_: unknown, { pagination, filter }: QueryBookingsArgs, ctx: GraphQLContext) => {
      isAdmin(ctx);
      const filterInput = filter as (typeof filter & { lane?: string | null }) | null | undefined;
      return bookingService.getAllBookings(
        pagination != null
          ? { page: pagination.page ?? undefined, pageSize: pagination.pageSize ?? undefined }
          : undefined,
        {
          status:    (filterInput?.status    ?? undefined) as BookingStatus | undefined,
          type:      (filterInput?.type      ?? undefined) as BookingType   | undefined,
          lane:      filterInput?.lane       ?? undefined,
          userId:    filterInput?.userId     ?? undefined,
          carId:     filterInput?.carId      ?? undefined,
          startDate: filterInput?.startDate  ?? undefined,
          endDate:   filterInput?.endDate    ?? undefined,
          branchId:  ctx.role === 'ADMIN' ? (ctx.branchId ?? undefined) : undefined,
        },
      );
    },

    bookingDrivers: async (_: unknown, { bookingId }: { bookingId: string }, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      const booking = await ctx.prisma.booking.findUnique({ where: { id: bookingId }, select: { userId: true, pickupBranchId: true, returnBranchId: true } });
      if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
      if (!isAdminRole(ctx.role) && booking.userId !== ctx.userId) throw new AppError('Access denied.', ErrorCode.FORBIDDEN);
      if (ctx.role === 'ADMIN' && ctx.branchId && booking.pickupBranchId !== ctx.branchId && booking.returnBranchId !== ctx.branchId) throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
      return driverService.list(bookingId);
    },
  },

  Mutation: {
    createBooking: (
      _: unknown,
      { input }: MutationCreateBookingArgs,
      ctx: GraphQLContext,
    ) => {
      if (input.type === BookingType.COURTESY && !isAdminRole(ctx.role)) {
        throw new AppError('Courtesy bookings can only be created by admins.', ErrorCode.FORBIDDEN);
      }

      // Authenticated users attach their userId; unauthenticated guests use guestName/Phone
      return bookingService.createBooking({
        pickupBranchId: input.pickupBranchId, returnBranchId: input.returnBranchId,
        carId:      input.carId,
        userId:     isAdminRole(ctx.role) && input.type === BookingType.COURTESY ? undefined : (ctx.userId ?? undefined),
        startDate:  input.startDate,
        endDate:    input.endDate,
        guestName:  input.guestName  ?? undefined,
        guestPhone: input.guestPhone ?? undefined,
        notes:      input.notes      ?? undefined,
        type:       (input.type ?? undefined) as BookingType | undefined,
      });
    },

    adminCreateBooking: (
      _: unknown,
      { input }: MutationCreateBookingArgs,
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return bookingService.createBooking({
        pickupBranchId: input.pickupBranchId, returnBranchId: input.returnBranchId,
        carId:      input.carId,
        startDate:  input.startDate,
        endDate:    input.endDate,
        guestName:  input.guestName  ?? undefined,
        guestPhone: input.guestPhone ?? undefined,
        notes:      input.notes      ?? undefined,
        type:       (input.type ?? BookingType.RENTAL) as BookingType,
      });
    },

    cancelBooking: (
      _: unknown,
      { id }: MutationCancelBookingArgs,
      ctx: GraphQLContext,
    ) => {
      isAuthenticated(ctx);
      return bookingService.cancelBooking(
        id,
        ctx.userId!,
        isAdminRole(ctx.role),
      );
    },

    updateBooking: (
      _: unknown,
      { id, input }: MutationUpdateBookingArgs,
      ctx: GraphQLContext,
    ) => {
      isAuthenticated(ctx);
      return bookingService.updateBooking(
        id,
        ctx.userId!,
        isAdminRole(ctx.role),
        {
          notes:      input.notes      ?? undefined,
          guestName:  input.guestName  ?? undefined,
          guestPhone: input.guestPhone ?? undefined,
        },
      );
    },

    adminUpdateBookingStatus: (
      _: unknown,
      { id, status }: MutationAdminUpdateBookingStatusArgs,
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return bookingService.adminUpdateBookingStatus(id, status as BookingStatus, ctx.userId!);
    },

    extendBookingDates: (
      _: unknown,
      { id, newEndDate }: { id: string; newEndDate: string },
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) {
        throw new AppError('Authentication required.', ErrorCode.UNAUTHENTICATED);
      }
      return bookingService.extendBookingDates(
        id,
        ctx.userId,
        isAdminRole(ctx.role),
        newEndDate,
      );
    },

    addBookingDriver: (_: unknown, args: { bookingId: string; role: DriverRole; fullName: string; email?: string | null; phone?: string | null; dateOfBirth: Date; licenseNumber: string; licenseExpiry: Date; licenseCountry: string; licenseDocumentId?: string | null; consent: boolean }, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return driverService.add({ ...args, actorId: ctx.userId!, isAdmin: isAdminRole(ctx.role), branchId: ctx.branchId });
    },

    removeBookingDriver: (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      isAuthenticated(ctx);
      return driverService.remove(id, ctx.userId!, isAdminRole(ctx.role), ctx.branchId);
    },

    reviewBookingDriver: (_: unknown, { id, status, rejectionReason }: { id: string; status: DriverEligibilityStatus; rejectionReason?: string | null }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return driverService.review(id, status, rejectionReason, ctx.userId!, ctx.role === 'ADMIN' ? ctx.branchId : undefined);
    },
  },
};
