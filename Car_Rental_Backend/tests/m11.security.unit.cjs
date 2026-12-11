const assert = require('node:assert/strict');
const { test } = require('node:test');

// These tests intentionally avoid Prisma/Redis so they run in every CI job.
// The integration suite remains available through test:regression.
const { validatePassword, validateBookingInput } = require('../dist/src/core/utils/validation');
const { validateFileMime, validateFileExtension } = require('../dist/src/core/utils/fileValidation');
const { r2StorageService } = require('../dist/src/modules/storage/r2.service');

test('M11 rejects weak passwords and accepts policy-compliant passwords', () => {
  assert.equal(validatePassword('password').isValid, false);
  assert.equal(validatePassword('StrongPass9').isValid, true);
});

test('M11 rejects invalid booking date boundaries', () => {
  const result = validateBookingInput({
    carId: 'car-1',
    startDate: '2035-01-02T10:00:00Z',
    endDate: '2035-01-02T09:00:00Z',
  });
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((error) => /after pickup/i.test(error)));
});

test('M11 rejects MIME spoofing and invalid extensions', () => {
  assert.throws(
    () => validateFileMime('application/pdf', 'verification_document', Buffer.from([0xff, 0xd8, 0xff, 0x00])),
    /does not match|spoofing/i,
  );
  assert.throws(
    () => validateFileExtension('identity.exe', 'verification_document'),
    /unsupported file extension/i,
  );
  assert.doesNotThrow(() => validateFileMime('application/pdf', 'verification_document', Buffer.from('%PDF-1.7')));
});

test('M11 prevents document and vehicle storage-key traversal', () => {
  assert.doesNotThrow(() => r2StorageService.assertDocumentKey('documents/user-1/booking-1/license.pdf', 'user-1', 'booking-1'));
  assert.throws(() => r2StorageService.assertDocumentKey('documents/user-2/booking-1/license.pdf', 'user-1', 'booking-1'), /Invalid document storage key/);
  assert.throws(() => r2StorageService.assertDocumentKey('documents/user-1/booking-1/../private.pdf', 'user-1', 'booking-1'), /Invalid document storage key/);
  assert.doesNotThrow(() => r2StorageService.assertVehicleKey('vehicles/car-1/front.jpg', 'car-1'));
  assert.throws(() => r2StorageService.assertVehicleKey('vehicles/car-2/front.jpg', 'car-1'), /Invalid vehicle image storage key/);
});
