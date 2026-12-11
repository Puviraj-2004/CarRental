import { CarStatus, InspectionType, MaintenanceStatus } from '@prisma/client';

import { isAdmin } from '../../core/middleware/admin.middleware';
import { GraphQLContext } from '../../graphql/context';
import { carService } from './car.service';
import { r2StorageService } from '../storage/r2.service';
import { AppError, ErrorCode } from '../../core/errors/AppError';
import type {
  Resolvers,
  QueryCarsArgs,
  QueryAvailableCarsArgs,
  QueryCarsByStatusArgs,
  QueryCarAvailabilityCalendarArgs,
} from '../../graphql/__generated__/types';

async function assertCarBranchScope(ctx: GraphQLContext, carId: string) {
  if (ctx.role !== 'ADMIN' || !ctx.branchId) return;
  const car = await ctx.prisma.car.findUnique({ where: { id: carId }, select: { branchId: true } });
  if (!car) throw new Error('Car not found.');
  if (car.branchId !== ctx.branchId) throw new Error('Access denied outside your assigned branch.');
}

export const carResolvers: Partial<Resolvers> = {
  Car: {
    basePrice: (parent) => Number(parent.basePrice),
  },

  CarImage: {
    carId: (parent) => parent.carId,
  },

  VehicleModel: {
    brand: (parent, _, ctx) => 
      ctx.prisma.brand.findUniqueOrThrow({ where: { id: parent.brandId } }),
  },

  Query: {
    fleetSchedule: async (_parent, { carIds, startDate, endDate }, ctx) => {
      isAdmin(ctx);
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end.getTime() - start.getTime() > 32 * 86400000 || carIds.length > 100) {
        throw new AppError('Invalid fleet schedule range.', ErrorCode.BAD_USER_INPUT);
      }
      if (!carIds.length) return [];
      return ctx.prisma.booking.findMany({
        where: {
          carId: { in: carIds }, startDate: { lt: end }, endDate: { gt: start },
          status: { in: ['RESERVED', 'CONFIRMED', 'ONGOING'] },
          ...(ctx.role === 'ADMIN' ? { car: { branchId: ctx.branchId ?? '__none__' } } : {}),
        },
        select: { id: true, carId: true, startDate: true, endDate: true, status: true },
        orderBy: { startDate: 'asc' },
      });
    },
    car: async (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      const car = await carService.getCarById(id);
      if (car && ctx.role === 'ADMIN' && ctx.branchId && car.branchId !== ctx.branchId) {
        throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
      }
      return car;
    },

    brands: (_: unknown, __: Record<string, never>, ctx: GraphQLContext) =>
      ctx.prisma.brand.findMany({ orderBy: { name: 'asc' } }),

    models: async (_: unknown, __: Record<string, never>, ctx: GraphQLContext) => {
      return ctx.prisma.vehicleModel.findMany({
        include: { brand: true }
      });
    },

    fuelTypes: (_: unknown, __: Record<string, never>, ctx: GraphQLContext) =>
      ctx.prisma.fuelType.findMany({ orderBy: { name: 'asc' } }),

    carMaintenance: async (_: unknown, { carId }: { carId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertCarBranchScope(ctx, carId);
      return ctx.prisma.maintenanceRecord.findMany({ where: { carId }, orderBy: { createdAt: 'desc' }, take: 100 });
    },

    carInspections: async (_: unknown, { carId }: { carId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertCarBranchScope(ctx, carId);
      return ctx.prisma.vehicleInspection.findMany({ where: { carId }, include: { photos: true }, orderBy: { createdAt: 'desc' }, take: 100 });
    },

    vehicleOperationAudit: async (_: unknown, { carId }: { carId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertCarBranchScope(ctx, carId);
      return ctx.prisma.vehicleOperationAuditEvent.findMany({ where: { carId }, orderBy: { createdAt: 'desc' }, take: 200 });
    },

    cars: (_: unknown, { pagination, filter }: QueryCarsArgs, ctx: GraphQLContext) => {
      const isStaffOrAdmin = ['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(ctx.role ?? '');
      return carService.getCars(
        pagination != null
          ? { page: pagination.page ?? undefined, pageSize: pagination.pageSize ?? undefined }
          : undefined,
        {
          status:     (filter?.status     ?? undefined) as CarStatus | undefined,
          statusNot:  (filter?.statusNot  ?? undefined) as CarStatus | undefined,
          brandId:    filter?.brandId    ?? undefined,
          modelId:    filter?.modelId    ?? undefined,
          fuelTypeId: filter?.fuelTypeId ?? undefined,
          branchId:   ctx.role === 'ADMIN' && ctx.branchId ? ctx.branchId : (filter?.branchId ?? undefined),
          minPrice:   filter?.minPrice   ?? undefined,
          maxPrice:   filter?.maxPrice   ?? undefined,
          search:     filter?.search     ?? undefined,
          assignedOnly: !isStaffOrAdmin,
        },
      );
    },

    availableCars: (
      _: unknown,
      { startDate, endDate, pagination, filter }: QueryAvailableCarsArgs,
      ctx: GraphQLContext,
    ) => {
      const isStaffOrAdmin = ['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(ctx.role ?? '');
      return carService.getAvailableCars(
        startDate,
        endDate,
        pagination != null
          ? { page: pagination.page ?? undefined, pageSize: pagination.pageSize ?? undefined }
          : undefined,
        ctx.role === 'ADMIN' ? (ctx.branchId ?? undefined) : undefined,
        {
          branchId: filter?.branchId ?? undefined,
          brandId: filter?.brandId ?? undefined,
          modelId: filter?.modelId ?? undefined,
          fuelTypeId: filter?.fuelTypeId ?? undefined,
          search: filter?.search ?? undefined,
          minPrice: filter?.minPrice ?? undefined,
          maxPrice: filter?.maxPrice ?? undefined,
          status: filter?.status ?? undefined,
          statusNot: filter?.statusNot ?? undefined,
          assignedOnly: !isStaffOrAdmin,
        },
      );
    },

    carsByStatus: (
      _: unknown,
      { status, pagination }: QueryCarsByStatusArgs,
    ) =>
      carService.getCarsByStatus(
        status as CarStatus,
        pagination != null
          ? { page: pagination.page ?? undefined, pageSize: pagination.pageSize ?? undefined }
          : undefined,
      ),

    carAvailabilityCalendar: (
      _: unknown,
      { carId, month, year }: QueryCarAvailabilityCalendarArgs,
      ctx: GraphQLContext,
    ) => carService.getCarById(carId).then((car) => {
      if (car && ctx.role === 'ADMIN' && ctx.branchId && car.branchId !== ctx.branchId) {
        throw new AppError('Access denied outside your assigned branch.', ErrorCode.FORBIDDEN);
      }
      return carService.getAvailabilityCalendar(carId, month, year);
    }),

  },

  Mutation: {
    createVehicleImageUploadTargets: async (_: unknown, { carId, files }: { carId: string; files: Array<{ fileName: string; contentType: string; size: number }> }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return (await carService.createImageUploadTargets(carId, files)).map((target) => ({ ...target, publicUrl: r2StorageService.publicUrl(target.key) }));
    },
    addCar: (_: unknown, { input }: { input: {
      branchId: string;
      modelId:      string;
      plateNumber:  string;
      fuelTypeId?:  string | null;
      basePrice:    number;
      status?:      string | null;
      primaryImage?: { url: string; publicId: string } | null; // <-- Updated: Expects metadata object
    }}, ctx: GraphQLContext) => {
      isAdmin(ctx);

      if (ctx.role === 'ADMIN' && (!ctx.branchId || input.branchId !== ctx.branchId)) {
        throw new AppError('Select your assigned branch to create a vehicle.', ErrorCode.FORBIDDEN);
      }
      return carService.addCar({
        branchId: ctx.role === 'ADMIN' ? ctx.branchId! : input.branchId,
        modelId:      input.modelId,
        plateNumber:  input.plateNumber,
        fuelTypeId:   input.fuelTypeId  ?? undefined,
        basePrice:    input.basePrice,
        status:       (input.status as CarStatus | undefined) ?? undefined,
        primaryImage: input.primaryImage ?? undefined,
      });
    },

    updateCar: (_: unknown, { id, input }: { id: string; input: {
      plateNumber?:  string | null;
      fuelTypeId?:   string | null;
      basePrice?:    number | null;
      primaryImage?: { url: string; publicId: string } | null; // <-- Updated: Expects metadata object
    }}, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return carService.updateCar(id, {
        plateNumber:  input.plateNumber  ?? undefined,
        fuelTypeId:   input.fuelTypeId  !== undefined ? input.fuelTypeId : undefined,
        basePrice:    input.basePrice    ?? undefined,
        primaryImage: input.primaryImage ?? undefined,
      });
    },

    deleteCar: async (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return carService.deleteCar(id);
    },

    uploadCarImages: (
      _: unknown,
      { carId, images, setPrimary }: { carId: string; images: { url: string; publicId: string }[]; setPrimary?: boolean | null }, // <-- Updated: Array of metadata
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return carService.uploadCarImages(carId, images, setPrimary ?? false);
    },

    deleteCarImage: (_: unknown, { imageId }: { imageId: string }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      return carService.deleteCarImage(imageId);
    },

    setPrimaryImage: (
      _: unknown,
      { carId, imageId }: { carId: string; imageId: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return carService.setPrimaryImage(carId, imageId);
    },

    updateCarStatus: (
      _: unknown,
      { id, status }: { id: string; status: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return carService.updateCarStatus(id, status as CarStatus);
    },

    updateCarPricing: (
      _: unknown,
      { id, basePrice }: { id: string; basePrice: number },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return carService.updateCarPricing(id, basePrice);
    },

    scheduleCarMaintenance: (
      _: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return carService.scheduleCarMaintenance(id);
    },

    createMaintenanceRecord: async (_: unknown, { carId, reason, notes, scheduledAt }: { carId: string; reason: string; notes?: string | null; scheduledAt?: Date | string | null }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertCarBranchScope(ctx, carId);
      const cleanReason = reason.trim();
      if (!cleanReason || cleanReason.length > 500) throw new Error('Maintenance reason is required and must be under 500 characters.');
      const active = await ctx.prisma.booking.findFirst({ where: { carId, status: { in: ['RESERVED', 'CONFIRMED', 'ONGOING'] } } });
      if (active) throw new Error('Vehicle has an active booking. Complete or cancel it before maintenance.');
      return ctx.prisma.$transaction(async (tx) => {
        await tx.car.update({ where: { id: carId }, data: { status: CarStatus.MAINTENANCE } });
        const record = await tx.maintenanceRecord.create({ data: { carId, reason: cleanReason, notes: notes?.trim() || null, scheduledAt: scheduledAt ? new Date(scheduledAt) : null, createdBy: ctx.userId! } });
        await tx.vehicleOperationAuditEvent.create({ data: { carId, actorId: ctx.userId!, action: 'MAINTENANCE_SCHEDULED', metadata: { maintenanceId: record.id, reason: cleanReason } } });
        return record;
      });
    },

    updateMaintenanceRecord: async (_: unknown, { id, status, notes }: { id: string; status: MaintenanceStatus; notes?: string | null }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      const record = await ctx.prisma.maintenanceRecord.findUnique({ where: { id }, select: { carId: true, status: true } });
      if (!record) throw new Error('Maintenance record not found.');
      await assertCarBranchScope(ctx, record.carId);
      const now = new Date();
      return ctx.prisma.$transaction(async (tx) => {
        const updated = await tx.maintenanceRecord.update({ where: { id }, data: { status, notes: notes === undefined ? undefined : (notes?.trim() || null), startedAt: status === MaintenanceStatus.IN_PROGRESS ? now : undefined, completedAt: status === MaintenanceStatus.COMPLETED ? now : undefined } });
        if (status === MaintenanceStatus.COMPLETED || status === MaintenanceStatus.CANCELLED) await tx.car.update({ where: { id: record.carId }, data: { status: CarStatus.AVAILABLE } });
        else await tx.car.update({ where: { id: record.carId }, data: { status: CarStatus.MAINTENANCE } });
        await tx.vehicleOperationAuditEvent.create({ data: { carId: record.carId, actorId: ctx.userId!, action: `MAINTENANCE_${status}`, metadata: { maintenanceId: id } } });
        return updated;
      });
    },

    createVehicleInspection: async (_: unknown, { carId, bookingId, type, odometerKm, fuelLevelPercent, notes, photos }: { carId: string; bookingId?: string | null; type: InspectionType; odometerKm: number; fuelLevelPercent?: number | null; notes?: string | null; photos?: Array<{ url: string; publicId: string }> | null }, ctx: GraphQLContext) => {
      isAdmin(ctx);
      await assertCarBranchScope(ctx, carId);
      if (!Number.isInteger(odometerKm) || odometerKm < 0) throw new Error('Odometer must be a nonnegative integer.');
      if (fuelLevelPercent != null && (!Number.isInteger(fuelLevelPercent) || fuelLevelPercent < 0 || fuelLevelPercent > 100)) throw new Error('Fuel level must be between 0 and 100.');
      return ctx.prisma.$transaction(async (tx) => {
        const inspection = await tx.vehicleInspection.create({ data: { carId, bookingId: bookingId ?? null, type, odometerKm, fuelLevelPercent: fuelLevelPercent ?? null, notes: notes?.trim() || null, createdBy: ctx.userId!, photos: photos?.length ? { create: photos.map((photo) => ({ url: photo.url, publicId: photo.publicId })) } : undefined }, include: { photos: true } });
        await tx.car.update({ where: { id: carId }, data: { odometerKm, fuelLevelPercent: fuelLevelPercent ?? undefined } });
        await tx.vehicleOperationAuditEvent.create({ data: { carId, actorId: ctx.userId!, action: type === InspectionType.PICKUP ? 'INSPECTION_PICKUP' : 'INSPECTION_RETURN', metadata: { inspectionId: inspection.id, bookingId: bookingId ?? null, odometerKm, fuelLevelPercent: fuelLevelPercent ?? null } } });
        return inspection;
      });
    },

    // ── Brand CRUD ─────────────────────────────────────────────────────────
    createBrand: async (
      _: unknown,
      { name }: { name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.brand.create({ data: { name } });
    },

    updateBrand: async (
      _: unknown,
      { id, name }: { id: string; name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.brand.update({ where: { id }, data: { name } });
    },

    deleteBrand: async (
      _: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await ctx.prisma.brand.delete({ where: { id } });
      return true;
    },

    // ── Model CRUD ─────────────────────────────────────────────────────────
    createModel: async (
      _: unknown,
      { name, brandId }: { name: string; brandId: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.vehicleModel.create({
        data: { name, brandId },
        include: { brand: true },
      });
    },

    updateModel: async (
      _: unknown,
      { id, name, brandId }: { id: string; name?: string | null; brandId?: string | null },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      const data: { name?: string; brandId?: string } = {};
      if (name !== undefined && name !== null) data.name = name;
      if (brandId !== undefined && brandId !== null) data.brandId = brandId;
      
      return ctx.prisma.vehicleModel.update({
        where: { id },
        data,
        include: { brand: true },
      });
    },

    deleteModel: async (
      _: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await ctx.prisma.vehicleModel.delete({ where: { id } });
      return true;
    },

    // ── FuelType CRUD ──────────────────────────────────────────────────────
    createFuelType: async (
      _: unknown,
      { name }: { name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.fuelType.create({ data: { name } });
    },

    updateFuelType: async (
      _: unknown,
      { id, name }: { id: string; name: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      return ctx.prisma.fuelType.update({ where: { id }, data: { name } });
    },

    deleteFuelType: async (
      _: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      isAdmin(ctx);
      await ctx.prisma.fuelType.delete({ where: { id } });
      return true;
    },
  },
};
