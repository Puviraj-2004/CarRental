import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  branchLocalToUtcIso,
  FRANCE_TIMEZONE,
  formatBranchDateTime,
  getDateRangeDurationDays,
  getExactDurationDays,
  normalizeTimeInput,
} from '../src/lib/dateUtils.ts';
import { calculateRefund } from '../src/features/bookings/utils/refundCalculator.ts';

test('branchLocalToUtcIso converts Europe/Paris winter (CET) and summer (CEST) accurately', () => {
  // Winter: 2026-12-12 12:00 CET (UTC+1) -> 11:00Z
  assert.equal(branchLocalToUtcIso('2026-12-12', '12:00', FRANCE_TIMEZONE), '2026-12-12T11:00:00.000Z');
  // Summer: 2026-07-15 12:00 CEST (UTC+2) -> 10:00Z
  assert.equal(branchLocalToUtcIso('2026-07-15', '12:00', FRANCE_TIMEZONE), '2026-07-15T10:00:00.000Z');
});

test('normalizeTimeInput falls back to 12:00 for invalid or missing values', () => {
  assert.equal(normalizeTimeInput(null), '12:00');
  assert.equal(normalizeTimeInput(''), '12:00');
  assert.equal(normalizeTimeInput('09:30'), '09:30');
  assert.equal(normalizeTimeInput('invalid'), '12:00');
});

test('getExactDurationDays and getDateRangeDurationDays compute trip lengths accurately', () => {
  assert.equal(getDateRangeDurationDays('2026-12-12', '2026-12-15'), 3);
  assert.equal(
    getExactDurationDays('2026-12-12T11:00:00.000Z', '2026-12-15T11:00:00.000Z'),
    3
  );
  // 22 hours -> 0 full days
  assert.equal(
    getExactDurationDays('2026-12-12T11:00:00.000Z', '2026-12-13T09:00:00.000Z'),
    0
  );
});

test('formatBranchDateTime formats non-empty localized string with time', () => {
  const formatted = formatBranchDateTime('2026-12-12T11:00:00.000Z', FRANCE_TIMEZONE);
  assert.ok(formatted.includes('12:00'));
  assert.equal(formatBranchDateTime(null), 'N/A');
});

test('calculateRefund enforces 24h / 72h / 168h refund tiers', () => {
  const now = Date.now();
  const in10h = new Date(now + 10 * 3600 * 1000);
  const in48h = new Date(now + 48 * 3600 * 1000);
  const in100h = new Date(now + 100 * 3600 * 1000);
  const in200h = new Date(now + 200 * 3600 * 1000);

  assert.equal(calculateRefund(100, in10h).refundAmount, 0);
  assert.equal(calculateRefund(100, in48h).refundAmount, 50);
  assert.equal(calculateRefund(100, in100h).refundAmount, 75);
  assert.equal(calculateRefund(100, in200h).refundAmount, 100);
});
