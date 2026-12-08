const assert = require('node:assert/strict');
const { test } = require('node:test');

if (!process.env.DATABASE_URL?.includes('127.0.0.1:55439/')) {
  throw new Error('Use the disposable M2 database on port 55439');
}

const { prisma } = require('../dist/src/config/database');
const { bookingService } = require('../dist/src/modules/bookings/booking.service');

test('M2 serializes booking extension and cancellation transitions', async () => {
  const suffix = Date.now();
  try {
    const brand = await prisma.brand.create({ data: { name: `M2 Test Brand ${suffix}` } });
    const model = await prisma.vehicleModel.create({ data: { name: `M2 Test Model ${suffix}`, brandId: brand.id } });
    const car = await prisma.car.create({ data: { modelId: model.id, plateNumber: `M2-${suffix}`, basePrice: 100 } });

    const booking = await bookingService.createBooking({
      carId: car.id,
      startDate: '2035-01-01T10:00:00Z',
      endDate: '2035-01-02T10:00:00Z',
      guestName: 'M2 guest',
      guestPhone: '000',
    });

    const extensionResults = await Promise.allSettled([
      bookingService.extendBookingDates(booking.id, '', true, '2035-01-04T10:00:00Z'),
      bookingService.extendBookingDates(booking.id, '', true, '2035-01-04T10:00:00Z'),
    ]);
    assert.equal(extensionResults.filter(result => result.status === 'fulfilled').length, 1);
    assert.equal((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).endDate.toISOString(), '2035-01-04T10:00:00.000Z');

    const cancellationResults = await Promise.allSettled([
      bookingService.cancelBooking(booking.id, 'admin-one', true),
      bookingService.cancelBooking(booking.id, 'admin-two', true),
    ]);
    assert.equal(cancellationResults.filter(result => result.status === 'fulfilled').length, 1);
    assert.equal((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).status, 'CANCELLED');

    const handoverCar = await prisma.car.create({ data: { modelId: model.id, plateNumber: `M2-H-${suffix}`, basePrice: 100 } });
    const courtesy = await bookingService.createBooking({
      carId: handoverCar.id,
      startDate: '2035-02-01T10:00:00Z',
      endDate: '2035-02-02T10:00:00Z',
      guestName: 'M2 courtesy',
      guestPhone: '000',
      type: 'COURTESY',
    });
    await bookingService.adminUpdateBookingStatus(courtesy.id, 'ONGOING', 'admin-one');
    assert.equal((await prisma.car.findUniqueOrThrow({ where: { id: handoverCar.id } })).status, 'RENTED');
    await bookingService.adminUpdateBookingStatus(courtesy.id, 'COMPLETED', 'admin-one');
    assert.equal((await prisma.car.findUniqueOrThrow({ where: { id: handoverCar.id } })).status, 'AVAILABLE');
  } finally {
    await prisma.$disconnect();
  }
});
