import { DriverEligibilityStatus, DriverRole } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError, ErrorCode } from '../../core/errors/AppError';

const MIN_DRIVER_AGE = 21;
const MAX_ADDITIONAL_DRIVERS = 4;

function validateDriver(input: { fullName: string; dateOfBirth: Date; licenseNumber: string; licenseExpiry: Date; licenseCountry: string; consent: boolean }, bookingEnd: Date, minimumAge: number) {
  const name = input.fullName.trim();
  if (!name || name.length > 160) throw new AppError('Driver name is required and must be under 160 characters.', ErrorCode.BAD_USER_INPUT);
  if (!input.consent) throw new AppError('Driver consent is required.', ErrorCode.BAD_USER_INPUT);
  if (!input.licenseNumber.trim() || input.licenseNumber.length > 80) throw new AppError('A valid licence number is required.', ErrorCode.BAD_USER_INPUT);
  if (!input.licenseCountry.trim() || input.licenseCountry.length > 80) throw new AppError('Licence country is required.', ErrorCode.BAD_USER_INPUT);
  const now = new Date();
  const age = now.getUTCFullYear() - input.dateOfBirth.getUTCFullYear() - ((now.getUTCMonth() < input.dateOfBirth.getUTCMonth() || (now.getUTCMonth() === input.dateOfBirth.getUTCMonth() && now.getUTCDate() < input.dateOfBirth.getUTCDate())) ? 1 : 0);
  if (age < minimumAge || age > 100) throw new AppError(`Drivers must be at least ${minimumAge} years old.`, ErrorCode.BAD_USER_INPUT);
  if (input.licenseExpiry <= bookingEnd) throw new AppError('The licence must remain valid through the rental return date.', ErrorCode.BAD_USER_INPUT);
  return name;
}

export class DriverService {
  private async minimumAge() {
    const policy = await prisma.configurationPolicy.findUnique({ where: { key: 'DRIVER_POLICY' }, select: { versions: { where: { status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1, select: { value: true } } } });
    const value = policy?.versions[0]?.value as { minimumAge?: unknown } | undefined;
    return typeof value?.minimumAge === 'number' && Number.isInteger(value.minimumAge) && value.minimumAge >= 18 && value.minimumAge <= 80 ? value.minimumAge : MIN_DRIVER_AGE;
  }
  async list(bookingId: string) {
    return prisma.bookingDriver.findMany({ where: { bookingId }, orderBy: [{ role: 'asc' }, { createdAt: 'asc' }] });
  }

  async add(input: { bookingId: string; role: DriverRole; fullName: string; email?: string | null; phone?: string | null; dateOfBirth: Date; licenseNumber: string; licenseExpiry: Date; licenseCountry: string; licenseDocumentId?: string | null; consent: boolean; actorId: string; isAdmin: boolean; branchId?: string | null }) {
    const booking = await prisma.booking.findUnique({ where: { id: input.bookingId }, include: { drivers: true } });
    if (!booking) throw new AppError('Booking not found.', ErrorCode.NOT_FOUND);
    if (!input.isAdmin && booking.userId !== input.actorId) throw new AppError('Access denied. You do not own this booking.', ErrorCode.FORBIDDEN);
    if (input.isAdmin && input.branchId && booking.pickupBranchId !== input.branchId && booking.returnBranchId !== input.branchId) throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
    if (![ 'RESERVED' ].includes(booking.status)) throw new AppError('Drivers can only be changed while a booking is reserved.', ErrorCode.BAD_USER_INPUT);
    if (input.role === DriverRole.ADDITIONAL && booking.drivers.filter((driver) => driver.role === DriverRole.ADDITIONAL).length >= MAX_ADDITIONAL_DRIVERS) throw new AppError('A booking can have at most four additional drivers.', ErrorCode.BAD_USER_INPUT);
    const name = validateDriver(input, booking.endDate, await this.minimumAge());
    try {
      return await prisma.bookingDriver.create({ data: { bookingId: input.bookingId, role: input.role, fullName: name, email: input.email?.trim() || null, phone: input.phone?.trim() || null, dateOfBirth: input.dateOfBirth, licenseNumber: input.licenseNumber.trim().toUpperCase(), licenseExpiry: input.licenseExpiry, licenseCountry: input.licenseCountry.trim().toUpperCase(), licenseDocumentId: input.licenseDocumentId ?? null, consentAt: new Date() } });
    } catch (error: any) {
      if (error?.code === 'P2002') throw new AppError(`A ${input.role.toLowerCase()} driver is already assigned.`, ErrorCode.ALREADY_EXISTS);
      throw error;
    }
  }

  async remove(id: string, actorId: string, isAdmin: boolean, branchId?: string | null) {
    const driver = await prisma.bookingDriver.findUnique({ where: { id }, include: { booking: true } });
    if (!driver) throw new AppError('Driver not found.', ErrorCode.NOT_FOUND);
    if (!isAdmin && driver.booking.userId !== actorId) throw new AppError('Access denied.', ErrorCode.FORBIDDEN);
    if (isAdmin && branchId && driver.booking.pickupBranchId !== branchId && driver.booking.returnBranchId !== branchId) throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
    if (driver.booking.status !== 'RESERVED') throw new AppError('Drivers can only be changed while a booking is reserved.', ErrorCode.BAD_USER_INPUT);
    await prisma.bookingDriver.delete({ where: { id } });
    return true;
  }

  async review(id: string, status: DriverEligibilityStatus, rejectionReason: string | null | undefined, actorId: string, branchId?: string | null) {
    const driver = await prisma.bookingDriver.findUnique({ where: { id }, include: { booking: true } });
    if (!driver) throw new AppError('Driver not found.', ErrorCode.NOT_FOUND);
    if (branchId && driver.booking.pickupBranchId !== branchId && driver.booking.returnBranchId !== branchId) throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
    if (status === DriverEligibilityStatus.REJECTED && !rejectionReason?.trim()) throw new AppError('A rejection reason is required.', ErrorCode.BAD_USER_INPUT);
    return prisma.bookingDriver.update({ where: { id }, data: { status, rejectionReason: status === DriverEligibilityStatus.REJECTED ? rejectionReason!.trim() : null, reviewedBy: actorId, reviewedAt: new Date() } });
  }
}

export const driverService = new DriverService();
