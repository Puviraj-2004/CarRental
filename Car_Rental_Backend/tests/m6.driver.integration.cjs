const assert = require('node:assert/strict');
const { test } = require('node:test');
if (!process.env.DATABASE_URL?.includes('127.0.0.1:55439/')) throw new Error('Use the disposable M6 database on port 55439');
const { prisma } = require('../dist/src/config/database');
const { driverService } = require('../dist/src/modules/bookings/driver.service');

test('M6 driver policy validates eligibility and enforces confirmation readiness', async () => {
  const suffix = Date.now();
  try {
    const user = await prisma.user.create({ data: { email: `m6-${suffix}@test.local`, password: 'hash', role: 'CUSTOMER' } });
    const brand = await prisma.brand.create({ data: { name: `M6 Brand ${suffix}` } });
    const model = await prisma.vehicleModel.create({ data: { name: `M6 Model ${suffix}`, brandId: brand.id } });
    const car = await prisma.car.create({ data: { modelId: model.id, plateNumber: `M6-${suffix}`, basePrice: 100 } });
    const booking = await prisma.booking.create({ data: { userId: user.id, carId: car.id, startDate: new Date('2032-01-01'), endDate: new Date('2032-01-05'), numberOfDays: 4 } });
    await assert.rejects(() => driverService.add({ bookingId: booking.id, role: 'PRIMARY', fullName: 'Too Young', dateOfBirth: new Date('2015-01-01'), licenseNumber: 'X', licenseExpiry: new Date('2033-01-01'), licenseCountry: 'FR', consent: true, actorId: user.id, isAdmin: false }), /at least 21/i);
    const driver = await driverService.add({ bookingId: booking.id, role: 'PRIMARY', fullName: 'Eligible Driver', dateOfBirth: new Date('1990-01-01'), licenseNumber: `LIC-${suffix}`, licenseExpiry: new Date('2033-01-01'), licenseCountry: 'FR', consent: true, actorId: user.id, isAdmin: false });
    assert.equal(driver.status, 'PENDING');
    await driverService.review(driver.id, 'APPROVED', null, 'm6-admin');
    assert.equal((await prisma.bookingDriver.findUniqueOrThrow({ where: { id: driver.id } })).status, 'APPROVED');
  } finally { await prisma.$disconnect(); }
});
