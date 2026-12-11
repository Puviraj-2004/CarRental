const assert = require('node:assert/strict');
const { test } = require('node:test');
if (!process.env.DATABASE_URL?.includes('127.0.0.1:55439/')) throw new Error('Use the disposable M4 database on port 55439');
const { prisma } = require('../dist/src/config/database');
const { branchResolvers } = require('../dist/src/modules/branches/branch.resolver');
const { userResolvers } = require('../dist/src/modules/users/user.resolver');
const { documentResolvers } = require('../dist/src/modules/documents/document.resolver');
const { paymentResolvers } = require('../dist/src/modules/payments/payment.resolver');

test('M4 branch administrators are scoped to their branch', async () => {
  const mutations = branchResolvers.Mutation;
  const suffix = Date.now();
  const superAdmin = { userId: `m4-super-${suffix}`, role: 'SUPER_ADMIN' };
  try {
    const a = await mutations.saveBranch(null, { input: { name: `M4 A ${suffix}`, address: 'A', phone: '0', hours: '09:00-18:00' } }, superAdmin);
    const b = await mutations.saveBranch(null, { input: { name: `M4 B ${suffix}`, address: 'B', phone: '0', hours: '09:00-18:00' } }, superAdmin);
    const admin = await prisma.user.create({ data: { email: `m4-admin-${suffix}@test.local`, password: 'hash', role: 'ADMIN', branchId: a.id } });
    const branchAdmin = { userId: admin.id, role: 'ADMIN', branchId: a.id };
    const brand = await prisma.brand.create({ data: { name: `M4 Brand ${suffix}` } });
    const model = await prisma.vehicleModel.create({ data: { name: `M4 Model ${suffix}`, brandId: brand.id } });
    const car = await prisma.car.create({ data: { modelId: model.id, plateNumber: `M4-${suffix}`, basePrice: 100 } });

    await mutations.assignCarBranch(null, { carId: car.id, branchId: a.id }, branchAdmin);
    await assert.rejects(() => mutations.assignCarBranch(null, { carId: car.id, branchId: b.id }, branchAdmin), /outside|transfer|assigned branch/i);
    await assert.rejects(() => mutations.requestVehicleTransfer(null, { carId: car.id, toBranchId: b.id }, { userId: `m4-other-${suffix}`, role: 'ADMIN', branchId: b.id }), /outside|assigned branch/i);

    const transfer = await mutations.requestVehicleTransfer(null, { carId: car.id, toBranchId: b.id }, branchAdmin);
    await assert.rejects(() => mutations.transitionVehicleTransfer(null, { id: transfer.id, action: 'DISPATCH' }, { userId: `m4-other-${suffix}`, role: 'ADMIN', branchId: b.id }), /outside|assigned branch/i);
    await mutations.transitionVehicleTransfer(null, { id: transfer.id, action: 'DISPATCH' }, branchAdmin);
    await assert.rejects(() => mutations.transitionVehicleTransfer(null, { id: transfer.id, action: 'RECEIVE' }, branchAdmin), /outside|assigned branch/i);
    await mutations.transitionVehicleTransfer(null, { id: transfer.id, action: 'RECEIVE' }, { userId: `m4-receiver-${suffix}`, role: 'ADMIN', branchId: b.id });

    await assert.rejects(() => userResolvers.Mutation.assignUserBranch(null, { userId: admin.id, branchId: b.id }, branchAdmin), /Super Admin/i);

    const foreignBooking = await prisma.booking.create({ data: { carId: car.id, startDate: new Date('2031-01-01'), endDate: new Date('2031-01-02'), numberOfDays: 1, pickupBranchId: b.id, returnBranchId: b.id, userId: admin.id } });
    const branchContext = { ...branchAdmin, prisma };
    await assert.rejects(() => documentResolvers.Query.bookingDocuments(null, { bookingId: foreignBooking.id }, branchContext), /outside your assigned branch/i);
    await assert.rejects(() => paymentResolvers.Query.paymentByBooking(null, { bookingId: foreignBooking.id }, branchContext), /outside your assigned branch/i);
  } finally {
    await prisma.$disconnect();
  }
});
