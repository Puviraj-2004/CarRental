const assert = require('node:assert/strict');
const { test } = require('node:test');

const { bookingBranches } = require('../dist/src/modules/branches/bookingBranches');
const { calculateRefund } = require('../dist/src/core/utils/refund');

function createTxMock({
  carBranchId = 'branch-a',
  activeCount = 1,
  existingBookings = [],
  dropRule = null,
} = {}) {
  return {
    car: {
      findUniqueOrThrow: async () => ({ id: 'car-1', branchId: carBranchId }),
    },
    branch: {
      count: async () => activeCount,
    },
    booking: {
      findMany: async () => existingBookings,
    },
    dropRule: {
      findUnique: async () => dropRule,
    },
  };
}

test('bookingBranches allows same-branch pickup and return with zero dropFee', async () => {
  const tx = createTxMock({ carBranchId: 'branch-a', activeCount: 1 });
  const res = await bookingBranches(tx, 'car-1', 'branch-a', 'branch-a');
  assert.deepEqual(res, { pickupBranchId: 'branch-a', returnBranchId: 'branch-a', dropFee: 0 });
});

test('bookingBranches rejects pickup branch mismatch', async () => {
  const tx = createTxMock({ carBranchId: 'branch-a', activeCount: 1 });
  await assert.rejects(
    () => bookingBranches(tx, 'car-1', 'branch-b', 'branch-b'),
    /not assigned to the selected pickup branch/i,
  );
});

test('bookingBranches rejects inactive branches', async () => {
  const tx = createTxMock({ carBranchId: 'branch-a', activeCount: 0 });
  await assert.rejects(
    () => bookingBranches(tx, 'car-1', 'branch-a', 'branch-a'),
    /must be active/i,
  );
});

test('bookingBranches rejects disabled cross-branch route and returns dropFee when enabled', async () => {
  const disabledTx = createTxMock({ carBranchId: 'branch-a', activeCount: 2, dropRule: null });
  await assert.rejects(
    () => bookingBranches(disabledTx, 'car-1', 'branch-a', 'branch-b'),
    /not enabled for this route/i,
  );

  const enabledTx = createTxMock({
    carBranchId: 'branch-a',
    activeCount: 2,
    dropRule: { enabled: true, fee: 35.5 },
  });
  const res = await bookingBranches(enabledTx, 'car-1', 'branch-a', 'branch-b');
  assert.deepEqual(res, { pickupBranchId: 'branch-a', returnBranchId: 'branch-b', dropFee: 35.5 });
});

test('backend calculateRefund matches 0%, 50%, 75%, 100% tiers', () => {
  const now = Date.now();
  assert.equal(calculateRefund(200, new Date(now + 12 * 3600 * 1000)).refundAmount, 0);
  assert.equal(calculateRefund(200, new Date(now + 48 * 3600 * 1000)).refundAmount, 100);
  assert.equal(calculateRefund(200, new Date(now + 120 * 3600 * 1000)).refundAmount, 150);
  assert.equal(calculateRefund(200, new Date(now + 200 * 3600 * 1000)).refundAmount, 200);
});
