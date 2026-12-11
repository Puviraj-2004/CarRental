const assert = require('node:assert/strict');
const { test } = require('node:test');
const { requestStarted, requestFinished, renderMetrics } = require('../dist/src/core/observability/metrics');

test('M12 renders stable operational metrics after a request', () => {
  requestStarted();
  requestFinished(200, 12.5);
  requestStarted();
  requestFinished(503, 7.5);

  const metrics = renderMetrics();
  assert.match(metrics, /car_rental_http_requests_total 2/);
  assert.match(metrics, /car_rental_http_errors_total 1/);
  assert.match(metrics, /car_rental_http_active_requests 0/);
  assert.match(metrics, /car_rental_http_request_duration_ms_average 10\.00/);
  assert.match(metrics, /car_rental_process_uptime_seconds/);
});
