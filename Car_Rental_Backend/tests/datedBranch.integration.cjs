const { test } = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/src/config/database');
const { carRepository } = require('../dist/src/modules/cars/car.repository');

test('dated branch availability counts the filtered fleet before taking each page', async () => {
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(url.host, '127.0.0.1:55439');
  assert.equal(url.pathname, '/filter_qa');
  const prefix = String(Date.now());
  const start = new Date('2035-01-01T12:00Z');
  const end = new Date('2035-01-02T12:00Z');
  try {
    const branch = await prisma.branch.create({ data: { name: prefix, address: 'Test', phone: '0', hours: '9-5' } });
    const brand = await prisma.brand.create({ data: { name: prefix } });
    const model = await prisma.vehicleModel.create({ data: { name: prefix, brandId: brand.id } });
    const cars = Array.from({ length: 16 }, (_, i) => ({
      id: prefix + '-' + String(i).padStart(2, '0'),
      plateNumber: prefix + '-' + i, modelId: model.id, basePrice: 50,
      branchId: i % 2 ? branch.id : null,
    }));
    await prisma.car.createMany({ data: cars });
    await prisma.booking.create({ data: { carId: cars[1].id, startDate: start, endDate: end, numberOfDays: 1 } });
    const page = (n, branchId, search) => carRepository.findAvailable(start, end,
      { page: n, pageSize: 6, skip: (n - 1) * 6, take: 6 }, undefined, { modelId: model.id, branchId, search });
    const first = await page(1, branch.id);
    const second = await page(2, branch.id);
    assert.deepEqual([first.items.length, second.items.length], [6, 1]);
    for (const result of [first, second]) {
      assert.equal(result.pageInfo.totalCount, 7);
      assert.equal(result.pageInfo.totalPages, 2);
    }
    assert.deepEqual([...first.items, ...second.items].map(car => car.id),
      cars.filter((car, i) => i > 1 && car.branchId === branch.id).map(car => car.id));
    assert.equal((await page(1)).pageInfo.totalCount, 15);
    assert.equal((await page(1, '__unassigned')).pageInfo.totalCount, 8);
    assert.equal((await page(1, branch.id, 'absent')).pageInfo.totalCount, 0);
  } finally {
    await prisma.$disconnect();
  }
});
