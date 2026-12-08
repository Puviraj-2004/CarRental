import { BookingStatus, BookingType, CarStatus, PaymentStatus } from '@prisma/client';
import { bookingBranches } from '../branches/bookingBranches';
import { configurationService } from '../configuration/configuration.service';

import { AppError, ErrorCode }   from '../../core/errors/AppError';
import { normalizePagination }   from '../../core/utils/pagination';
import { daysBetween }           from '../../core/utils/date';
import { multiplyMoney }         from '../../core/utils/money';
import { prisma }                from '../../config/database'; 
import { env }                   from '../../config/env';
import logger                    from '../../config/logger';
import {
  MIN_BOOKING_DAYS,
  MAX_BOOKING_DAYS,
} from '../../core/constants/booking';
import { bookingRepository }     from './booking.repository';
import { carRepository }         from '../cars/car.repository';
import { paymentService }        from '../payments/payment.service';
import { notificationService, buildBookingEmailData } from '../notifications/notification.service';
import type { BookingWithRelations } from '../../prisma/types';
import type { PaginatedResult }      from '../../core/utils/pagination';

const CANCELLABLE_STATUSES: BookingStatus[] = [
  BookingStatus.RESERVED,
  BookingStatus.CONFIRMED,
];

export interface BookingQuote {
  carId:        string;
  startDate:    Date;
  endDate:      Date;
  numberOfDays: number;
  basePrice:    number;
  subtotal:     number;
  taxRate:      number;
  taxAmount:    number;
  totalPrice:   number;
  currency:     string;
}

export class BookingService {
  async getBookingById(id: string, userId: string, isAdmin: boolean, branchId?: string | null): Promise<BookingWithRelations | null> {
    const booking = await bookingRepository.findById(id);
    if (!booking) return null;

    if (isAdmin && branchId && booking.pickupBranchId !== branchId && booking.returnBranchId !== branchId) {
      throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
    }
    if (!isAdmin && booking.userId !== userId) {
      throw new AppError(
        'Access denied. You do not own this booking.',
        ErrorCode.FORBIDDEN,
      );
    }

    return booking;
  }

  async getMyBookings(
    userId:      string,
    pagination?: { page?: number; pageSize?: number },
  ): Promise<PaginatedResult<BookingWithRelations>> {
    return bookingRepository.findPaginatedByUser(
      userId,
      normalizePagination(pagination),
    );
  }

  // ── Updated: Filters the Admin Queue strictly [1.1.5] ───────────────────
  async getAllBookings(
    pagination?: { page?: number; pageSize?: number },
    filter?: {
      status?:    BookingStatus;
      type?:      BookingType;
      lane?:      string | null;
      userId?:    string;
      carId?:     string;
      startDate?: string;
      endDate?:   string;
      branchId?:  string;
    },
  ): Promise<PaginatedResult<BookingWithRelations>> {
    const p = normalizePagination(pagination);
    const where: any = {
      status: filter?.status ?? undefined,
      type:   filter?.type   ?? undefined,
      userId: filter?.userId ?? undefined,
      carId:  filter?.carId  ?? undefined,
    };

    if (filter?.lane === 'ONLINE') {
      where.type = BookingType.RENTAL;
      where.userId = { not: null };
    }

    if (filter?.lane === 'ONSITE') {
      where.type = BookingType.RENTAL;
      where.userId = null;
    }

    if (filter?.lane === 'COURTESY') {
      where.type = BookingType.COURTESY;
    }

    if (filter?.startDate) {
      where.startDate = { gte: new Date(filter.startDate) };
    }

    if (filter?.endDate) {
      where.endDate = { lte: new Date(filter.endDate) };
    }

    if (filter?.branchId) {
      where.AND = [{ OR: [
        { pickupBranchId: filter.branchId },
        { returnBranchId: filter.branchId },
      ] }];
    }

    if (p.search) {
      const searchClause = { OR: [
        { id: { contains: p.search, mode: 'insensitive' } },
        { guestName: { contains: p.search, mode: 'insensitive' } },
        { guestPhone: { contains: p.search, mode: 'insensitive' } },
        { user: { email: { contains: p.search, mode: 'insensitive' } } },
        { car: { plateNumber: { contains: p.search, mode: 'insensitive' } } },
        { car: { model: { name: { contains: p.search, mode: 'insensitive' } } } },
        { car: { model: { brand: { name: { contains: p.search, mode: 'insensitive' } } } } },
      ] };
      where.AND = [...(where.AND ?? []), searchClause];
    }

    return bookingRepository.findPaginated(
      p,
      where,
    );
  }

  async getBookingQuote(input: {
    pickupBranchId?: string | null;
    returnBranchId?: string | null;
    carId:     string;
    startDate: string;
    endDate:   string;
    type?:     BookingType | null;
  }): Promise<BookingQuote> {
    const { start, end, numberOfDays } = await this.validateBookingDates(input.startDate, input.endDate);

    const car = await carRepository.findById(input.carId);
    if (!car) {
      throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    }
    if (await bookingRepository.hasConflict(input.carId, start, end)) {
      throw new AppError(
        'This car is not available for the selected pickup and return times.',
        ErrorCode.ALREADY_EXISTS,
      );
    }
    if (car.status !== CarStatus.AVAILABLE || await prisma.vehicleTransfer.findFirst({ where: { carId: car.id, status: { in: ['REQUESTED', 'IN_TRANSIT'] } } })) {
      throw new AppError('Vehicle is unavailable or has an open transfer.', ErrorCode.BAD_USER_INPUT);
    }

    const branches = await bookingBranches(prisma, input.carId, input.pickupBranchId, input.returnBranchId);
    const bookingType = input.type ?? BookingType.RENTAL;
    const pricing = this.calculateBookingPricing(
      Number(car.basePrice),
      numberOfDays,
      bookingType,
      branches.dropFee,
    );

    return {
      carId: input.carId,
      startDate: start,
      endDate: end,
      numberOfDays,
      ...pricing,
      currency: env.appCurrency,
    };
  }

  async createBooking(input: {
    pickupBranchId?: string | null;
    returnBranchId?: string | null;
    carId:       string;
    userId?:     string;
    startDate:   string;
    endDate:     string;
    guestName?:  string;
    guestPhone?: string;
    notes?:      string;
    type?:       BookingType;
  }): Promise<BookingWithRelations> {
    const { start, end, numberOfDays } = await this.validateBookingDates(input.startDate, input.endDate);

    const bookingType = input.type ?? BookingType.RENTAL;
    if (!input.userId) {
      if (!input.guestName || !input.guestPhone) {
        throw new AppError(
          'Guest name and phone are required for bookings without a user account.',
          ErrorCode.BAD_USER_INPUT,
        );
      }
    }

    const car = await carRepository.findById(input.carId);
    if (!car) {
      throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    }
    if (car.status === CarStatus.UNAVAILABLE) {
      throw new AppError(
        'This car is not available for booking.',
        ErrorCode.BAD_USER_INPUT,
      );
    }

    // Atomic check-and-create inside a serializable transaction to prevent double-booking
    return prisma.$transaction(async (tx) => {
      // Row-level advisory lock on the car to serialize concurrent booking attempts
      await tx.$queryRaw`SELECT id FROM "Car" WHERE id = ${input.carId} FOR UPDATE`;
      const lockedCar = await tx.car.findUniqueOrThrow({ where: { id: input.carId } });
      const transfer = await tx.vehicleTransfer.findFirst({ where: { carId: input.carId, status: { in: ['REQUESTED', 'IN_TRANSIT'] } } });
      if (lockedCar.status !== CarStatus.AVAILABLE || transfer) {
        throw new AppError('Vehicle is unavailable or has an open transfer.', ErrorCode.BAD_USER_INPUT);
      }
      const branches = await bookingBranches(tx, input.carId, input.pickupBranchId, input.returnBranchId);
      const finalPricing = this.calculateBookingPricing(Number(lockedCar.basePrice), numberOfDays, bookingType, branches.dropFee);

      const conflict = await tx.booking.findFirst({
        where: {
          carId: input.carId,
          status: { in: [BookingStatus.RESERVED, BookingStatus.CONFIRMED, BookingStatus.ONGOING] },
          AND: [
            { startDate: { lt: end } },
            { endDate:   { gt: start } },
          ],
        },
        select: { id: true },
      });

      if (conflict) {
        throw new AppError(
          'This car is already booked for the selected dates.',
          ErrorCode.ALREADY_EXISTS,
        );
      }

      return tx.booking.create({
        data: {
          ...branches,
          carId:       input.carId,
          userId:      input.userId,
          startDate:   start,
          endDate:     end,
          numberOfDays,
          basePrice:   finalPricing.basePrice,
          subtotal:    finalPricing.subtotal,
          taxRate:     finalPricing.taxRate,
          taxAmount:   finalPricing.taxAmount,
          totalPrice:  finalPricing.totalPrice,
          guestName:   input.guestName,
          guestPhone:  input.guestPhone,
          notes:       input.notes,
          type:        bookingType,
        },
        include: {
          car:       { include: { model: { include: { brand: true } }, images: true, fuelType: true } },
          user:      true,
          payment:   { include: { paymentMethod: true } },
          documents: true,
        },
      });
    });
  }

  async cancelBooking(
    id:      string,
    userId:  string,
    isAdmin: boolean,
  ): Promise<BookingWithRelations> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    }

    if (!isAdmin && booking.userId !== userId) {
      throw new AppError(
        'Access denied. You do not own this booking.',
        ErrorCode.FORBIDDEN,
      );
    }

    if (!CANCELLABLE_STATUSES.includes(booking.status)) {
      throw new AppError(
        `Cannot cancel a booking with status "${booking.status}".`,
        ErrorCode.BAD_USER_INPUT,
      );
    }

    if (!isAdmin) {
      const hoursUntilStart =
        (booking.startDate.getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntilStart <= 0) {
        throw new AppError(
          'Bookings can only be cancelled before the rental starts.',
          ErrorCode.BAD_USER_INPUT,
        );
      }
    }

    // Compare-and-set the status so concurrent cancellation requests cannot
    // both trigger refund/release side effects.
    const claimed = await prisma.booking.updateMany({
      where: { id, status: { in: CANCELLABLE_STATUSES } },
      data: { status: BookingStatus.CANCELLED },
    });
    if (claimed.count !== 1) {
      throw new AppError('Booking has already changed state.', ErrorCode.ALREADY_EXISTS);
    }
    const updated = await bookingRepository.findById(id);
    if (!updated) throw new AppError('Booking disappeared after cancellation.', ErrorCode.INTERNAL_SERVER_ERROR);

    // Await refund — surface failures instead of silently swallowing them
    try {
      await paymentService.cancelAndRefund(id, userId, isAdmin);
    } catch (err) {
      logger.error('REFUND FAILED after cancellation — requires manual resolution', {
        bookingId: id,
        userId,
        error: err instanceof Error ? err.message : String(err),
      });
    }

    if (updated.user?.email) {
      void notificationService
        .sendBookingCancelled(
          updated.user.email,
          buildBookingEmailData(updated),
        )
        .catch((err) => {
          logger.warn('Cancellation email failed', {
            bookingId: id,
            error:     err instanceof Error ? err.message : String(err),
          });
        });
    }

    return updated;
  }

  async updateBooking(
    id:      string,
    userId:  string,
    isAdmin: boolean,
    input: {
      notes?:      string;
      guestName?:  string;
      guestPhone?: string;
    },
  ): Promise<BookingWithRelations> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    }

    if (!isAdmin && booking.userId !== userId) {
      throw new AppError(
        'Access denied. You do not own this booking.',
        ErrorCode.FORBIDDEN,
      );
    }

    const editableStatuses: BookingStatus[] = [
      BookingStatus.RESERVED,
      BookingStatus.CONFIRMED,
    ];
    if (!editableStatuses.includes(booking.status)) {
      throw new AppError(
        `Cannot edit a booking with status "${booking.status}".`,
        ErrorCode.BAD_USER_INPUT,
      );
    }

    const data: Record<string, unknown> = {};
    if (input.notes      !== undefined) data.notes      = input.notes;
    if (input.guestName  !== undefined) data.guestName  = input.guestName;
    if (input.guestPhone !== undefined) data.guestPhone = input.guestPhone;

    return bookingRepository.update(id, data);
  }

  async adminUpdateBookingStatus(
    id:     string,
    status: BookingStatus,
    actorId: string,
  ): Promise<BookingWithRelations> {
    const initial = await bookingRepository.findById(id);
    if (!initial) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);

    // Lock the vehicle and perform the transition plus all database-side
    // vehicle/document effects atomically. External Stripe/email work happens
    // only after this transaction commits.
    await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM "Car" WHERE id = ${initial.carId} FOR UPDATE`;
      const current = await tx.booking.findUniqueOrThrow({
        where: { id },
        include: { documents: true, payment: true, drivers: true },
      });
      this.assertValidTransition(current.status, status);

      if (current.type === BookingType.RENTAL && !current.userId && (status === BookingStatus.CONFIRMED || status === BookingStatus.ONGOING)) {
        this.assertOnsiteRentalReady(current as unknown as BookingWithRelations);
      }
      if (status === BookingStatus.CONFIRMED && current.type === BookingType.RENTAL) {
        if (!current.documents || current.documents.status !== 'APPROVED') {
          throw new AppError('Rental bookings require approved identity documents before confirmation.', ErrorCode.BAD_USER_INPUT);
        }
        if (!current.payment || current.payment.status !== PaymentStatus.PAID) {
          throw new AppError('Rental bookings require a paid payment before confirmation.', ErrorCode.BAD_USER_INPUT);
        }
        const primaryDriver = current.drivers.find((driver) => driver.role === 'PRIMARY');
        if (!primaryDriver || primaryDriver.status !== 'APPROVED') {
          throw new AppError('Rental bookings require an approved primary driver before confirmation.', ErrorCode.BAD_USER_INPUT);
        }
        if (current.drivers.some((driver) => driver.status !== 'APPROVED')) {
          throw new AppError('All additional drivers must be approved before confirmation.', ErrorCode.BAD_USER_INPUT);
        }
      }

      if (status === BookingStatus.ONGOING) {
        await tx.car.update({ where: { id: current.carId }, data: { status: CarStatus.RENTED } });
      } else if (status === BookingStatus.COMPLETED) {
        const car = await tx.car.findUniqueOrThrow({ where: { id: current.carId } });
        await tx.car.update({ where: { id: current.carId }, data: { status: CarStatus.AVAILABLE, ...(current.returnBranchId ? { branchId: current.returnBranchId } : {}) } });
        if (current.returnBranchId) {
          await tx.fleetMovementEvent.create({ data: { carId: current.carId, actorId, action: 'RENTAL_RETURN', fromBranchId: car.branchId, toBranchId: current.returnBranchId } });
        }
      }

      if (status === BookingStatus.REJECTED && current.documentId) {
        await tx.documents.update({ where: { id: current.documentId }, data: { status: 'REJECTED' } });
        await tx.user.updateMany({ where: { documentId: current.documentId }, data: { documentId: null } });
      }

      await tx.booking.update({ where: { id }, data: { status } });
    });

    const updated = await bookingRepository.findById(id);
    if (!updated) throw new AppError('Booking disappeared after status transition.', ErrorCode.INTERNAL_SERVER_ERROR);

    if (status === BookingStatus.REJECTED && updated.type === BookingType.RENTAL && updated.payment) {
      void paymentService.cancelOrVoidPayment(id).catch(err => logger.warn('Failed to release payment after rejection', { bookingId: id, error: err instanceof Error ? err.message : String(err) }));
    }
    if (status === BookingStatus.CANCELLED && updated.type === BookingType.RENTAL && updated.payment) {
      void paymentService.cancelAndRefund(id, updated.userId ?? '', true).catch(err => logger.warn('Refund failed after admin cancellation', { bookingId: id, error: err instanceof Error ? err.message : String(err) }));
    }
    if (status === BookingStatus.ONGOING) logger.info('Handover processed: car marked as RENTED', { carId: updated.carId, bookingId: id });
    if (updated.user?.email && status === BookingStatus.REJECTED) void notificationService.sendBookingRejected(updated.user.email, buildBookingEmailData(updated)).catch(err => logger.warn('Rejection email failed', { bookingId: id, error: err instanceof Error ? err.message : String(err) }));
    if (updated.user?.email && status === BookingStatus.CANCELLED) void notificationService.sendBookingCancelled(updated.user.email, buildBookingEmailData(updated)).catch(err => logger.warn('Cancellation email failed after admin cancel', { bookingId: id, error: err instanceof Error ? err.message : String(err) }));
    return updated;
  }

  private assertValidTransition(
    from: BookingStatus,
    to:   BookingStatus,
  ): void {
    const ALLOWED: Partial<Record<BookingStatus, BookingStatus[]>> = {
      [BookingStatus.RESERVED]:  [
        BookingStatus.CONFIRMED,
        BookingStatus.CANCELLED,
        BookingStatus.REJECTED,
      ],
      [BookingStatus.CONFIRMED]: [
        BookingStatus.ONGOING,
        BookingStatus.CANCELLED,
        BookingStatus.EXPIRED,
      ],
      [BookingStatus.ONGOING]:   [
        BookingStatus.COMPLETED,
        BookingStatus.CANCELLED,
      ],
      [BookingStatus.COMPLETED]: [],
      [BookingStatus.EXPIRED]:   [],
      [BookingStatus.CANCELLED]: [],
      [BookingStatus.REJECTED]:  [],
    };

    if (!ALLOWED[from]?.includes(to)) {
      throw new AppError(
        `Invalid status transition: "${from}" → "${to}".`,
        ErrorCode.BAD_USER_INPUT,
      );
    }
  }

  private assertOnsiteRentalReady(booking: BookingWithRelations): void {
    if (!booking.guestName?.trim() || !booking.guestPhone?.trim()) {
      throw new AppError(
        'Onsite rentals require guest name and phone before confirmation or start.',
        ErrorCode.BAD_USER_INPUT,
      );
    }

    if (!booking.documents || booking.documents.status !== 'APPROVED') {
      throw new AppError(
        'Onsite rentals require approved documents before confirmation or start.',
        ErrorCode.BAD_USER_INPUT,
      );
    }

    if (!booking.payment || booking.payment.status !== PaymentStatus.PAID) {
      throw new AppError(
        'Onsite rentals require a paid payment record before confirmation or start.',
        ErrorCode.BAD_USER_INPUT,
      );
    }
  }

  private async validateBookingDates(startDate: string, endDate: string): Promise<{
    start: Date;
    end: Date;
    numberOfDays: number;
  }> {
    const start = new Date(startDate);
    const end   = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new AppError('Invalid date format.', ErrorCode.BAD_USER_INPUT);
    }
    if (start < new Date()) {
      throw new AppError(
        'Start date cannot be in the past.',
        ErrorCode.BAD_USER_INPUT,
      );
    }
    if (start >= end) {
      throw new AppError(
        'Start date must be before end date.',
        ErrorCode.BAD_USER_INPUT,
      );
    }

    const numberOfDays = daysBetween(start, end);

    const timing = await configurationService.getPublishedValue('BOOKING_TIMING');
    const minDays = typeof timing?.minimumDays === 'number' ? timing.minimumDays : MIN_BOOKING_DAYS;
    const maxDays = typeof timing?.maximumDays === 'number' ? timing.maximumDays : MAX_BOOKING_DAYS;
    if (numberOfDays < minDays) {
      throw new AppError(
        `Minimum booking duration is ${minDays} day(s).`,
        ErrorCode.BAD_USER_INPUT,
      );
    }
    if (numberOfDays > maxDays) {
      throw new AppError(
        `Maximum booking duration is ${maxDays} days.`,
        ErrorCode.BAD_USER_INPUT,
      );
    }

    return { start, end, numberOfDays };
  }

  private calculateBookingPricing(
    basePrice: number,
    numberOfDays: number,
    bookingType: BookingType,
    dropFee = 0,
  ): Omit<BookingQuote, 'carId' | 'startDate' | 'endDate' | 'numberOfDays' | 'currency'> {
    if (bookingType === BookingType.COURTESY) {
      return {
        basePrice,
        subtotal:   0,
        taxRate:    0,
        taxAmount:  0,
        totalPrice: 0,
      };
    }

    const subtotal = multiplyMoney(basePrice, numberOfDays).add(dropFee).toDecimalPlaces(2);
    const taxRate = env.appTaxRate;
    const taxAmount = subtotal.mul(taxRate).toDecimalPlaces(2);
    const totalPrice = subtotal.add(taxAmount).toDecimalPlaces(2);

    return {
      basePrice,
      subtotal:   subtotal.toNumber(),
      taxRate,
      taxAmount:  taxAmount.toNumber(),
      totalPrice: totalPrice.toNumber(),
    };
  }

  async extendBookingDates(
    id:         string,
    userId:     string,
    isAdmin:    boolean,
    newEndDate: string,
  ): Promise<BookingWithRelations> {
    const booking = await bookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    }

    if (!isAdmin && booking.userId !== userId) {
      throw new AppError(
        'Access denied. You do not own this booking.',
        ErrorCode.FORBIDDEN,
      );
    }

    // Allow extension only for RESERVED and certain states that haven't started [1]
    const allowedStatuses: BookingStatus[] = [BookingStatus.RESERVED];
    if (!allowedStatuses.includes(booking.status)) {
      throw new AppError(
        `Cannot extend dates for a booking with status "${booking.status}".`,
        ErrorCode.BAD_USER_INPUT,
      );
    }

    const parsedNewEndDate = new Date(newEndDate);
    if (isNaN(parsedNewEndDate.getTime())) {
      throw new AppError('Invalid date format.', ErrorCode.BAD_USER_INPUT);
    }

    if (parsedNewEndDate <= booking.endDate) {
      throw new AppError(
        'New end date must be after the current end date.',
        ErrorCode.BAD_USER_INPUT,
      );
    }

    // Lock the vehicle and re-check the booking/conflict inside one
    // transaction. Without this, two concurrent extensions can both observe
    // a free interval and write overlapping end dates.
    await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM "Car" WHERE id = ${booking.carId} FOR UPDATE`;
      const current = await tx.booking.findUniqueOrThrow({ where: { id } });
      if (current.status !== BookingStatus.RESERVED) {
        throw new AppError(`Cannot extend dates for a booking with status "${current.status}".`, ErrorCode.BAD_USER_INPUT);
      }
      if (parsedNewEndDate <= current.endDate) {
        throw new AppError('New end date must be after the current end date.', ErrorCode.BAD_USER_INPUT);
      }

      const conflictingBooking = await tx.booking.findFirst({
        where: {
          carId: current.carId,
          id: { not: id },
          status: { in: [BookingStatus.RESERVED, BookingStatus.CONFIRMED, BookingStatus.ONGOING] },
          AND: [
            { startDate: { lt: parsedNewEndDate } },
            { endDate: { gt: current.startDate } },
          ],
        },
        select: { id: true },
      });
      if (conflictingBooking) {
        throw new AppError('The requested dates conflict with another booking.', ErrorCode.BAD_USER_INPUT);
      }

      const calculatedNumberOfDays = Math.ceil((parsedNewEndDate.getTime() - current.startDate.getTime()) / (1000 * 60 * 60 * 24));
      const pricing = this.calculateBookingPricing(
        Number(current.basePrice),
        calculatedNumberOfDays,
        current.type,
        Number(current.dropFee),
      );
      await tx.booking.update({
        where: { id },
        data: {
          endDate: parsedNewEndDate,
          numberOfDays: calculatedNumberOfDays,
          subtotal: pricing.subtotal,
          taxRate: pricing.taxRate,
          taxAmount: pricing.taxAmount,
          totalPrice: pricing.totalPrice,
        },
      });
    });

    const updated = await bookingRepository.findById(id);
    if (!updated) throw new AppError('Booking disappeared after extension.', ErrorCode.INTERNAL_SERVER_ERROR);

    logger.info('Booking dates extended', {
      bookingId: id,
      previousEndDate: booking.endDate,
      newEndDate: parsedNewEndDate,
      newNumberOfDays: Math.ceil((parsedNewEndDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24)),
    });

    return updated;
  }
}

export const bookingService = new BookingService();
