let requestCount = 0;
let errorCount = 0;
let activeRequests = 0;
let totalDurationMs = 0;

export function requestStarted(): void { activeRequests += 1; }

export function requestFinished(statusCode: number, durationMs: number): void {
  requestCount += 1;
  totalDurationMs += durationMs;
  activeRequests = Math.max(0, activeRequests - 1);
  if (statusCode >= 500) errorCount += 1;
}

export function renderMetrics(): string {
  const averageDuration = requestCount ? totalDurationMs / requestCount : 0;
  return [
    '# HELP car_rental_http_requests_total Total HTTP responses served.',
    '# TYPE car_rental_http_requests_total counter',
    `car_rental_http_requests_total ${requestCount}`,
    '# HELP car_rental_http_errors_total Total HTTP 5xx responses served.',
    '# TYPE car_rental_http_errors_total counter',
    `car_rental_http_errors_total ${errorCount}`,
    '# HELP car_rental_http_active_requests Current in-flight HTTP requests.',
    '# TYPE car_rental_http_active_requests gauge',
    `car_rental_http_active_requests ${activeRequests}`,
    '# HELP car_rental_http_request_duration_ms_average Average response duration in milliseconds.',
    '# TYPE car_rental_http_request_duration_ms_average gauge',
    `car_rental_http_request_duration_ms_average ${averageDuration.toFixed(2)}`,
    '# HELP car_rental_process_uptime_seconds Process uptime in seconds.',
    '# TYPE car_rental_process_uptime_seconds gauge',
    `car_rental_process_uptime_seconds ${process.uptime().toFixed(0)}`,
    '',
  ].join('\n');
}
