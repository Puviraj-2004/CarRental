import { Prisma, TransferStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { GraphQLContext } from '../../graphql/context';
import { canManageBranch, isAdmin, isBranchAdmin, isSuperAdmin } from '../../core/middleware/admin.middleware';
import { AppError, ErrorCode } from '../../core/errors/AppError';

const fail = (message: string): never => { throw new AppError(message, ErrorCode.BAD_USER_INPUT); };
async function lockAvailableCar(tx: Prisma.TransactionClient, carId: string) {
  await tx.$queryRaw`SELECT id FROM "Car" WHERE id = ${carId} FOR UPDATE`;
  const car = await tx.car.findUnique({ where: { id: carId } });
  if (!car) return fail('Vehicle not found.');
  const booking = await tx.booking.findFirst({ where: { carId, status: { in: ['RESERVED', 'CONFIRMED', 'ONGOING'] } } });
  if (booking) return fail('Vehicle has an active booking. Complete or cancel it before moving the vehicle.');
  return car;
}
async function activeBranch(tx: Prisma.TransactionClient, id: string) {
  if (!await tx.branch.findFirst({ where: { id, active: true } })) fail('Branch is not active.');
}
export const branchResolvers = {
  DropRule: { fee: (rule: { fee: Prisma.Decimal }) => Number(rule.fee) },
  Booking: { dropFee: (booking: { dropFee: Prisma.Decimal }) => Number(booking.dropFee) },
  Query: {
    dropRules: (_: unknown, __: unknown, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return prisma.dropRule.findMany({ orderBy: { id: 'asc' } });
    },
    branches: (_: unknown, __: unknown, ctx: GraphQLContext) => prisma.branch.findMany({
      where: { active: true, ...(ctx.role === 'ADMIN' && ctx.branchId ? { id: ctx.branchId } : {}) },
      orderBy: { name: 'asc' },
    }),
    vehicleTransfers: (_: unknown, __: unknown, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return prisma.vehicleTransfer.findMany({
        where: ctx.role === 'ADMIN' && ctx.branchId
          ? { OR: [{ fromBranchId: ctx.branchId }, { toBranchId: ctx.branchId }] }
          : undefined,
        orderBy: { createdAt: 'desc' }, take: 200,
      });
    },
    fleetMovementEvents: (_: unknown, { carId }: { carId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return prisma.fleetMovementEvent.findMany({
        where: {
          carId,
          ...(ctx.role === 'ADMIN' && ctx.branchId
            ? { OR: [{ fromBranchId: ctx.branchId }, { toBranchId: ctx.branchId }] }
            : {}),
        },
        orderBy: { createdAt: 'desc' }, take: 200,
      });
    },
  },
  Mutation: {
    saveDropRule: async (_: unknown, input: { fromBranchId: string; toBranchId: string; fee: number; enabled: boolean }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      if (input.fromBranchId === input.toBranchId || !Number.isFinite(input.fee) || input.fee < 0 || input.fee > 99999999.99 || Math.abs(input.fee * 100 - Math.round(input.fee * 100)) > 0.00001) fail('Choose different branches and a nonnegative fee with at most two decimals.');
      return prisma.$transaction(async tx => {
        await activeBranch(tx, input.fromBranchId);
        await activeBranch(tx, input.toBranchId);
        return tx.dropRule.upsert({ where: { fromBranchId_toBranchId: { fromBranchId: input.fromBranchId, toBranchId: input.toBranchId } }, create: input, update: { fee: input.fee, enabled: input.enabled } });
      });
    },
    saveBranch: async (_: unknown, { id, input }: { id?: string; input: { name: string; address: string; phone: string; hours: string; timezone?: string } }, ctx: GraphQLContext) => {
      isSuperAdmin(ctx);
      const timezone = input.timezone?.trim() || 'Europe/Paris';
      try {
        Intl.DateTimeFormat(undefined, { timeZone: timezone });
      } catch {
        fail('Invalid branch timezone.');
      }
      const data = { name: input.name.trim(), address: input.address.trim(), phone: input.phone.trim(), hours: input.hours.trim(), timezone };
      if (Object.values(data).some(value => !value || value.length > 1000)) fail('All branch fields are required and must be under 1000 characters.');
      return id ? prisma.branch.update({ where: { id }, data }) : prisma.branch.create({ data });
    },
    assignCarBranch: async (_: unknown, { carId, branchId }: { carId: string; branchId: string }, ctx: GraphQLContext) => {
      canManageBranch(ctx, branchId);
      return prisma.$transaction(async tx => {
        const car = await lockAvailableCar(tx, carId);
        if (car.branchId) fail('Use a vehicle transfer to move an assigned vehicle.');
        await activeBranch(tx, branchId);
        await tx.car.update({ where: { id: carId }, data: { branchId } });
        await tx.fleetMovementEvent.create({ data: { carId, actorId: ctx.userId!, action: 'ASSIGNED', toBranchId: branchId } });
        return true;
      });
    },
    requestVehicleTransfer: async (_: unknown, { carId, toBranchId }: { carId: string; toBranchId: string }, ctx: GraphQLContext) => {
      isBranchAdmin(ctx);
      return prisma.$transaction(async tx => {
        const car = await lockAvailableCar(tx, carId);
        if (ctx.role !== 'SUPER_ADMIN' && car.branchId !== ctx.branchId) fail('Access denied outside your assigned branch.');
        if (!car.branchId || car.branchId === toBranchId || car.status !== 'AVAILABLE') return fail('Transfer requires an available vehicle and two different branches.');
        await activeBranch(tx, toBranchId);
        if (await tx.vehicleTransfer.findFirst({ where: { carId, status: { in: ['REQUESTED', 'IN_TRANSIT'] } } })) fail('Vehicle already has an open transfer.');
        const transfer = await tx.vehicleTransfer.create({ data: { carId, fromBranchId: car.branchId, toBranchId, requestedBy: ctx.userId! } });
        await tx.fleetMovementEvent.create({ data: { carId, transferId: transfer.id, actorId: ctx.userId!, action: 'REQUESTED', fromBranchId: car.branchId, toBranchId } });
        return transfer;
      });
    },
    transitionVehicleTransfer: async (_: unknown, { id, action }: { id: string; action: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      const initial = await prisma.vehicleTransfer.findUnique({ where: { id } });
      if (!initial) return fail('Transfer not found.');
      return prisma.$transaction(async tx => {
        const car = await lockAvailableCar(tx, initial.carId);
        const transfer = await tx.vehicleTransfer.findUniqueOrThrow({ where: { id } });
        if (ctx.role !== 'SUPER_ADMIN' && ctx.role !== 'ADMIN') fail('Branch Admin rights required.');
        if (ctx.role !== 'SUPER_ADMIN' && ctx.branchId !== (action === 'RECEIVE' ? transfer.toBranchId : transfer.fromBranchId)) {
          fail('Access denied outside your assigned branch.');
        }
        let status: TransferStatus;
        if (action === 'DISPATCH' && transfer.status === 'REQUESTED') {
          if (car.branchId !== transfer.fromBranchId || car.status !== 'AVAILABLE') return fail('Vehicle is no longer available at the departure branch.');
          await activeBranch(tx, transfer.toBranchId);
          status = 'IN_TRANSIT';
          await tx.car.update({ where: { id: car.id }, data: { status: 'UNAVAILABLE' } });
        } else if (action === 'RECEIVE' && transfer.status === 'IN_TRANSIT') {
          if (transfer.dispatchedBy === ctx.userId) return fail('A different administrator must confirm receipt.');
          status = 'RECEIVED';
          await tx.car.update({ where: { id: car.id }, data: { branchId: transfer.toBranchId, status: 'AVAILABLE' } });
        } else if (action === 'CANCEL' && transfer.status === 'REQUESTED') {
          status = 'CANCELLED';
        } else return fail('Invalid transfer transition.');
        const updated = await tx.vehicleTransfer.update({ where: { id }, data: { status, ...(action === 'DISPATCH' ? { dispatchedBy: ctx.userId } : {}), ...(action === 'RECEIVE' ? { receivedBy: ctx.userId } : {}) } });
        await tx.fleetMovementEvent.create({ data: { carId: car.id, transferId: id, actorId: ctx.userId!, action: status, fromBranchId: transfer.fromBranchId, toBranchId: transfer.toBranchId } });
        return updated;
      });
    },
  },
};
