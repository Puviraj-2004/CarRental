import { CarStatus } from '@prisma/client';
import { prisma } from '../../config/database';

import { AppError, ErrorCode } from '../../core/errors/AppError';
import { normalizePagination } from '../../core/utils/pagination';
import { carRepository } from './car.repository';
import type { CarWithRelations } from '../../prisma/types';
import { r2StorageService } from '../storage/r2.service';

export class CarService {

  async createImageUploadTargets(carId: string, files: Array<{ fileName: string; contentType: string; size: number }>) {
    const car = await carRepository.findById(carId);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    if (files.length === 0 || files.length > 12) throw new AppError('Between one and twelve images are required.', ErrorCode.BAD_USER_INPUT);
    return files.map((file) => {
      if (!file.fileName || file.fileName.length > 160 || file.size <= 0 || file.size > 10_000_000) throw new AppError('Vehicle image metadata is invalid.', ErrorCode.BAD_USER_INPUT);
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.contentType)) throw new AppError('Vehicle images must be JPEG, PNG, or WebP.', ErrorCode.BAD_USER_INPUT);
      const key = r2StorageService.createVehicleKey(carId, file.fileName);
      return r2StorageService.createUploadUrl(key, 'public', file.contentType);
    });
  }


  // ── CRUD Mutations Updated ─────────────────────────────────────────────────

  async addCar(input: {
    branchId: string;
    modelId:       string;
    plateNumber:   string;
    fuelTypeId?:   string;
    basePrice:     number;
    status?:       CarStatus;
    primaryImage?: { url: string; publicId: string }; 
  }): Promise<CarWithRelations> {
    const branch = await prisma.branch.findFirst({ where: { id: input.branchId, active: true } });
    if (!branch) throw new AppError('Select an active branch.', ErrorCode.BAD_USER_INPUT);
    const existing = await carRepository.findByPlate(input.plateNumber.trim().toUpperCase());
    if (existing) {
      throw new AppError('A car with this plate number already exists.', ErrorCode.ALREADY_EXISTS);
    }

    return carRepository.create({
      branchId: input.branchId,
      modelId:              input.modelId,
      plateNumber:          input.plateNumber.toUpperCase(),
      fuelTypeId:           input.fuelTypeId,
      basePrice:            input.basePrice,
      status:               input.status,
      primaryImageUrl:      input.primaryImage?.url || '',
      primaryImagePublicId: input.primaryImage?.publicId || null,
    });
  }

  async updateCar(id: string, input: {
    plateNumber?:  string;
    fuelTypeId?:   string | null;
    basePrice?:    number;
    primaryImage?: { url: string; publicId: string }; 
  }): Promise<CarWithRelations> {
    const car = await carRepository.findById(id);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);

    // If updating the primary image, remove the former R2 object first.
    if (input.primaryImage && car.primaryImagePublicId) {
      try {
        await r2StorageService.deletePublicVehicleImage(car.primaryImagePublicId);
      } catch (err) {
        void err;
      }
    }

    return carRepository.update(id, {
      ...(input.plateNumber != null && { plateNumber: input.plateNumber.toUpperCase() }),
      ...(input.fuelTypeId  !== undefined && {
        fuelType: input.fuelTypeId
          ? { connect: { id: input.fuelTypeId } }
          : { disconnect: true },
      }),
      ...(input.basePrice   != null && { basePrice: input.basePrice }),
      ...(input.primaryImage != null && { 
        primaryImageUrl:      input.primaryImage.url,
        primaryImagePublicId: input.primaryImage.publicId
      }),
    });
  }

  async deleteCar(id: string): Promise<boolean> {
    const car = await carRepository.findById(id);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);

    const publicIdsToDelete: string[] = [];

    // Gather primary image tracking ID
    if (car.primaryImagePublicId) {
      publicIdsToDelete.push(car.primaryImagePublicId);
    }

    // Gather all secondary additional image tracking IDs
    if (car.images && car.images.length > 0) {
      for (const img of car.images) {
        if (img.publicId) {
          publicIdsToDelete.push(img.publicId);
        }
      }
    }

    // Remove every stored R2 object associated with the car.
    for (const publicId of publicIdsToDelete) {
      try {
        await r2StorageService.deletePublicVehicleImage(publicId);
      } catch (err) {
        void err;
      }
    }

    await carRepository.delete(id);
    return true;
  }

  getCarById(id: string): Promise<CarWithRelations | null> {
    return carRepository.findById(id);
  }

  getCars(
    pagination?: { page?: number; pageSize?: number },
    filter?: {
      status?:     CarStatus;
      statusNot?:  CarStatus;
      brandId?:    string;
      modelId?:    string;
      fuelTypeId?: string;
      branchId?:   string;
      minPrice?:   number;
      maxPrice?:   number;
      search?:     string;
    },
  ) {
    return carRepository.findPaginated(normalizePagination(pagination), filter);
  }

  // ── Search / Filter ────────────────────────────────────────────────────────

  getAvailableCars(
    startDate:   string,
    endDate:     string,
    pagination?: { page?: number; pageSize?: number },
    branchId?: string,
  ) {
    const start = new Date(startDate);
    const end   = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new AppError('Invalid date format.', ErrorCode.BAD_USER_INPUT);
    }
    if (start >= end) {
      throw new AppError('startDate must be before endDate.', ErrorCode.BAD_USER_INPUT);
    }
    return carRepository.findAvailable(start, end, normalizePagination(pagination), branchId);
  }

  getCarsByStatus(
    status:      CarStatus,
    pagination?: { page?: number; pageSize?: number },
  ) {
    return carRepository.findByStatus(status, normalizePagination(pagination));
  }

  // ── Images Updated ─────────────────────────────────────────────────────────

  async uploadCarImages(
    carId:      string,
    images:     { url: string; publicId: string }[], 
    setPrimary: boolean,
  ): Promise<CarWithRelations> {
    const car = await carRepository.findById(carId);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);

    if (images.length === 0) {
      return car;
    }

    const updated = await carRepository.addImages(carId, images);

    if (setPrimary && images[0]) {
      // Remove the former R2 primary image to avoid orphaned objects.
      if (car.primaryImagePublicId && !car.images.some(image => image.publicId === car.primaryImagePublicId)) {
        try {
          await r2StorageService.deletePublicVehicleImage(car.primaryImagePublicId);
        } catch (err) {
          void err;
        }
      }
      return carRepository.update(carId, { 
        primaryImageUrl:      images[0].url,
        primaryImagePublicId: images[0].publicId
      });
    }
    return updated;
  }

  async deleteCarImage(imageId: string): Promise<boolean> {
    const image = await carRepository.findImageById(imageId);
    if (!image) throw new AppError('Image not found.', ErrorCode.NOT_FOUND);

    const car = await carRepository.findById(image.carId);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    if (car.primaryImagePublicId === image.publicId) {
      const next = car.images.find(other => other.id !== imageId);
      await carRepository.update(car.id, {
        primaryImageUrl: next?.url ?? '',
        primaryImagePublicId: next?.publicId ?? null,
      });
    }

    // Remove the R2 object using the tracked key.
    if (image.publicId) {
      try {
        await r2StorageService.deletePublicVehicleImage(image.publicId);
      } catch (err) {
        void err;
      }
    }

    await carRepository.deleteImage(imageId);
    return true;
  }

  async setPrimaryImage(carId: string, imageId: string): Promise<CarWithRelations> {
    const car   = await carRepository.findById(carId);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);

    const image = await carRepository.findImageById(imageId);
    if (!image || image.carId !== carId) {
      throw new AppError('Image not found for this car.', ErrorCode.NOT_FOUND);
    }

    // Safety: Clean up previous primary image ONLY if it was unique and not part of the additional image gallery.
    const isOldPrimaryShared = car.images.some(img => img.url === car.primaryImageUrl);
    if (car.primaryImagePublicId && !isOldPrimaryShared && car.primaryImagePublicId !== image.publicId) {
      try {
        await r2StorageService.deletePublicVehicleImage(car.primaryImagePublicId);
      } catch (err) {
        void err;
      }
    }

    return carRepository.update(carId, { 
      primaryImageUrl:      image.url,
      primaryImagePublicId: image.publicId
    });
  }

  // ── Status / Pricing / Maintenance ─────────────────────────────────────────

  async updateCarStatus(id: string, status: CarStatus): Promise<CarWithRelations> {
    const car = await carRepository.findById(id);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    return carRepository.update(id, { status });
  }

  async updateCarPricing(id: string, basePrice: number): Promise<CarWithRelations> {
    const car = await carRepository.findById(id);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    if (basePrice <= 0) {
      throw new AppError('Base price must be greater than 0.', ErrorCode.BAD_USER_INPUT);
    }
    return carRepository.update(id, { basePrice });
  }

  async scheduleCarMaintenance(id: string): Promise<CarWithRelations> {
    const car = await carRepository.findById(id);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);
    return carRepository.update(id, { status: CarStatus.MAINTENANCE });
  }

  // ── Availability Calendar Updated (Timezone-Agnostic String Comparison) ───

  async getAvailabilityCalendar(
    carId:  string,
    month:  number,
    year:   number,
  ): Promise<{ date: string; available: boolean; bookingId?: string | null }[]> {
    const car = await carRepository.findById(carId);
    if (!car) throw new AppError('Car not found.', ErrorCode.NOT_FOUND);

    const bookings    = await carRepository.getMonthBookings(carId, year, month);
    const daysInMonth = new Date(year, month, 0).getDate();
    const result: { date: string; available: boolean; bookingId?: string | null }[] = [];

    for (let day = 1; day <= daysInMonth; day++) {
      // 1. Build a pure date string in YYYY-MM-DD format (no local timezone shifts) [1]
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // 2. Perform an inclusive, timezone-agnostic string comparison directly on the raw DB dates [1]
      const booking = bookings.find(b => {
        const bStartStr = b.startDate.toISOString().split('T')[0];
        const bEndStr = b.endDate.toISOString().split('T')[0];
        return dateStr >= bStartStr && dateStr <= bEndStr; // Inclusive check [1]
      });

      result.push({
        date:      dateStr,
        available: !booking && car.status === CarStatus.AVAILABLE,
        bookingId: booking?.id ?? null,
      });
    }

    return result;
  }
}

export const carService = new CarService();
