import { Prisma } from '@prisma/client';
import { AppError, ErrorCode } from '../../core/errors/AppError';

export async function bookingBranches(tx: Prisma.TransactionClient, carId: string, pickup?: string | null, destination?: string | null) {
  const car = await tx.car.findUniqueOrThrow({ where: { id: carId } });
  const pickupBranchId = pickup || car.branchId;
  const returnBranchId = destination || pickupBranchId;
  const fail = (message: string): never => { throw new AppError(message, ErrorCode.BAD_USER_INPUT); };
  if (!pickupBranchId && !returnBranchId) return { pickupBranchId: null, returnBranchId: null, dropFee: 0 };
  if (!pickupBranchId || !returnBranchId || pickupBranchId !== car.branchId) return fail('Vehicle is not assigned to the selected pickup branch.');
  const active = await tx.branch.count({ where: { id: { in: [pickupBranchId, returnBranchId] }, active: true } });
  if (active !== (pickupBranchId === returnBranchId ? 1 : 2)) return fail('Pickup and return branches must be active.');
  // Until a one-way rental has physically returned, later reservations must
  // not assume that the vehicle is still at its departure branch.
  const existing = await tx.booking.findMany({ where: { carId, status: { in: ['RESERVED', 'CONFIRMED', 'ONGOING'] } }, select: { pickupBranchId: true, returnBranchId: true } });
  if (existing.some(b => b.pickupBranchId !== b.returnBranchId) || (pickupBranchId !== returnBranchId && existing.length)) return fail('Complete existing bookings before scheduling a cross-branch return.');
  let dropFee = 0;
  if (pickupBranchId !== returnBranchId) {
    const rule = await tx.dropRule.findUnique({ where: { fromBranchId_toBranchId: { fromBranchId: pickupBranchId, toBranchId: returnBranchId } } });
    if (!rule?.enabled) return fail('Cross-branch returns are not enabled for this route.');
    dropFee = Number(rule.fee);
  }
  return { pickupBranchId, returnBranchId, dropFee };
}
