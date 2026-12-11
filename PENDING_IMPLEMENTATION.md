# Pending Implementation — Code Audit

Generated from the current source tree, configuration, migrations, tests, and build scripts. Existing roadmap/documentation files were not used as evidence.

Audit date: 2026-12-07

## Evidence baseline

Verified from the repository:

- Backend TypeScript build succeeds with `npm run build`.
- Frontend typecheck succeeds with `npm run typecheck`.
- The Docker frontend production build has generated all application routes successfully.
- A single dedicated backend integration test file exists: `Car_Rental_Backend/tests/m3.integration.cjs`.
- Prisma migrations exist through `20261203000100_branches_and_transfers`.
- Branch, transfer, booking branch fields, booking times, payment, documents, R2 storage, OCR, and role code exist in source.

Build success is not treated as feature completion. Runtime, authorization, race-condition, payment, privacy, and recovery behavior still require explicit acceptance tests.

## P0 — Must complete before any production release

### 1. Payment lifecycle and idempotency

Source has Stripe checkout, webhook, expiry, settlement, and refund paths. Webhook event claiming and Stripe refund idempotency keys are now implemented; the complete acceptance suite is still pending.

Implemented in this increment:

- Persist unique Stripe event IDs in `StripeWebhookEvent`.
- Acknowledge duplicate webhook deliveries without reapplying transitions.
- Remove an event claim when processing fails so Stripe can retry.
- Supply deterministic idempotency keys for refund requests.
- Reuse an open pending checkout session on repeated checkout requests.
- Serialize booking extension conflict checks under a locked vehicle transaction.
- Use compare-and-set cancellation so duplicate cancellation calls cannot both trigger refund side effects.
- Make admin confirmation, handover, rejection, and completion database effects transactional.
- Add `tests/m2.lifecycle.integration.cjs` for concurrent extension and cancellation attempts.

Still pending:

- Add idempotency tests for duplicate checkout requests.
- Add duplicate and out-of-order Stripe webhook tests.
- Add expired checkout tests.
- Add refund replay and partial-refund tests.
- Run `npm run test:m2` against disposable PostgreSQL on `127.0.0.1:55439`.
- Prove booking/payment/document/status transitions are atomic under failure.
- Prove concurrent booking creation and extension cannot oversell a vehicle.
- Record a Stripe test-mode acceptance run against the Docker stack.

### 2. Authorization model

Staff branch assignment and branch-admin authorization are now implemented in the backend, with the admin users UI exposing branch assignment.

Pending:

- Add staff-to-branch assignment. **Implemented:** Super Admin-only assignment mutation, active-branch validation, role restrictions, and admin users branch picker.
- Define and enforce Branch Admin permissions in backend resolvers/services. **Implemented:** branch-scoped car/available-car reads, booking reads, branch lists, transfer queues, movement history, assignment, and transfer transitions.
- Restrict booking, vehicle, document, transfer, and report queries by branch scope. **Implemented:** booking/car/transfer/document/payment/dashboard/report reads and booking-scoped admin mutations now enforce the assigned branch.
- Add negative authorization tests for cross-branch reads and writes.
- Added `tests/m4.permissions.integration.cjs` covering cross-branch assignment/transfer denial and two-person receipt; run with `npm run test:m4` against PostgreSQL on `127.0.0.1:55439`.
- Audit role/permission changes. **Implemented:** role changes are persisted in `UserRoleAuditEvent`; branch assignment continues to emit security events.
- Treat frontend middleware and navigation guards as UX only, never as authorization.

### 3. Private document lifecycle

Private R2 upload/download code and document review code exist, but the repository does not contain complete retention, purge, export, erasure, or access-regression coverage.

Pending:

- Test that unauthorized users cannot obtain private document URLs.
- Test signed URL expiry and object-key ownership.
- Add retention and purge jobs.
- Add account export and erasure behavior.
- Verify rejected/replaced documents are deleted or retained according to an explicit policy.
- Add audit tests for document review and correction actions.

### 4. Production runtime controls

The application can build and run in Docker, but production operation is not fully evidenced in source tests.

Pending:

- Separate development, staging, and production environment files/secrets.
- Use a secret manager rather than Docker build arguments for secrets.
- Add CI checks for typecheck, build, migrations, tests, dependency audit, and secret scanning.
- Add health/readiness endpoints and container healthchecks for backend/frontend.
- Add structured error monitoring and alerting.
- Add encrypted database backups and perform a restore exercise.
- Document migration rollback and forward-only compatibility rules.
- Configure HTTPS, domain, secure cookies, and trusted proxy settings for deployment.

## P1 — Required for complete product behavior

### 5. Multi-branch operations

Implemented code supports branch creation, assignment, transfers, movement events, return branches, and drop rules. The following still require implementation or acceptance:

- Branch-scoped admin UI and permissions.
- Clear handling of legacy cars with `branchId = null` is now surfaced in the branch operations UI with an explicit unassigned count and assignment picker.
- The customer/admin cars UI now exposes pickup-branch filtering; branch admins are forcibly scoped to their assigned branch in backend reads.
- Runtime acceptance of assignment, dispatch, receipt, cancellation, and booking conflicts.
- The branch operations screen was cleaned up into separate branch, assignment/transfer, drop-rule, queue, and movement-history sections; mobile/desktop acceptance remains pending.
- Explicit opening-hours and pickup-slot policy; current branch hours are descriptive only.

The backend/frontend builds pass after the M3 UI cleanup. The disposable M3 integration test still requires PostgreSQL on `127.0.0.1:55439`; it has not been claimed as passed without that runtime dependency.

### 6. Vehicle operations

M5 vehicle operations are implemented across the backend and admin UI: maintenance status/records, vehicle inspections, odometer/fuel readings, inspection history, and operation audit events are persisted with branch-scoped access.

Pending:

- Fuel capacity/battery state policy.
- Damage photo upload target workflow and condition report UX.
- Booking-linked pickup/return checklist enforcement.
- Battery state capture for EV vehicles.
- Audit every operational state change.
- Prevent reservation of maintenance/unavailable vehicles in every path.

### 7. Driver policy

M6 foundation is implemented: bookings support primary/additional drivers, age and licence-expiry validation, consent capture, branch-scoped admin review, and confirmation enforcement requiring approved drivers.

Pending hardening:

- Add driver-document upload/review workflow; licence document linkage metadata is now supported on `BookingDriver`.
- Added `tests/m6.driver.integration.cjs`; run with `npm run test:m6` against the disposable PostgreSQL instance on `127.0.0.1:55439`.

### 8. Configuration and policy management

M7 is implemented: Super Admins have a policy catalogue UI with JSON draft editing, validation, version history, publish workflow, and audit events. `DRIVER_POLICY` is consumed by driver eligibility validation.

Pending hardening:

- Connect refund/notification policies to every remaining runtime decision path; booking timing and driver policy are now consumed at runtime.
- Add dedicated form editors instead of raw JSON for non-technical operators.
- Add rollback acceptance tests and policy seed defaults.

### 9. OCR maturity

M8 OCR maturity is implemented in the backend: French and English field aliases are normalized, per-field confidence is stored, OCR policy thresholds are configurable, processor versions are recorded, and manual corrections create audit events.

Pending hardening:

- Add a redacted/synthetic OCR fixture corpus and provider regression runner.
- Finish the dedicated correction form in the admin document review screen.

## P2 — Quality and compliance work

### 10. France/GDPR controls

M9 is implemented in the backend: privacy export and erasure requests, consent events, account anonymization, private-document purge, retention scheduling, and privacy audit state are now available.

Pending hardening:

- Add a dedicated admin privacy-request queue UI.
- Complete vendor/DPA register and incident-response runbook.
- Add automated legal-retention acceptance tests for financial records.

### 10. Security hardening and verification

M10 implementation is complete for the application layer. Production Helmet CSP now removes `unsafe-eval`, request bodies are capped, Stripe webhooks are rate-limited, browser responses receive anti-clickjacking/referrer/permissions headers, and refresh-token revocation runs server-side during NextAuth sign-out instead of exposing the token to browser JavaScript. Backend compilation, frontend typechecking, and the environment-backed Next.js production build pass.

Release verification still requires a dependency audit, penetration test, secret rotation, HTTPS deployment, and regression tests against a disposable PostgreSQL/Redis environment.

### 11. Automated quality coverage

M11 now has a runnable backend regression foundation: M2/M3/M4/M6 disposable-database integration tests are consolidated under `npm run test:regression`, and `npm run test:m11` runs four deterministic security/validation tests without external services. The unit suite covers password policy, booking date boundaries, MIME/magic-byte spoofing, extension abuse, and storage-key traversal.

Pending:

- Booking pricing and availability race-condition tests.
- GraphQL contract tests.
- Authorization matrix tests.
- Upload abuse and MIME/magic-byte tests.
- Customer booking E2E test.
- Admin booking/document/payment E2E test.
- Branch transfer E2E test.
- Mobile viewport smoke tests.

### 12. Operations and recoverability

M12 operational foundations are implemented: `/health/live` is a liveness probe, `/health/ready` verifies PostgreSQL and configured Redis dependencies, `/metrics` exposes protected Prometheus-compatible process/request metrics in production, rotating structured logs retain error/security history, Docker waits for a healthy backend, `npm run backup:db` creates a verified custom-format PostgreSQL dump without destructive actions, and `npm run test:m12` verifies the metrics contract.

Pending:

- Connect metrics to an external dashboard and alert routing.
- Schedule encrypted off-host backups and perform a restore drill.
- Add backup retention and disaster-recovery runbook evidence.

### 13. Release readiness and go-live controls

M13 release controls are implemented at repository level: GitHub Actions now runs backend/frontend builds, M11/M12 tests, and Compose validation; production Compose no longer starts Mailpit, production frontend secrets and URLs are mandatory, backend production preflight validates HTTPS/secret/payment configuration, and `npm run release:check` provides a secret-safe deployment gate.

Pending:

- Configure the CI workflow branch protection and deployment environment secrets.
- Add an HTTPS reverse proxy/certificate management layer for the chosen hosting platform.
- Complete legal acceptance, rollback rehearsal, and production smoke testing.

### 14. Dependency and release hygiene

Pending:

- Run and triage `npm audit` for both applications.
- Remove or upgrade vulnerable dependencies.
- Add lockfile/dependency update policy.
- Add image vulnerability scanning.
- Remove build-time secrets from Docker image history.
- Make production builds fail on type/lint errors through CI rather than relying only on local scripts.

## Code-observed security risks

These are risks visible from source/configuration, not claims copied from repository documents:

1. Branch-scoped authorization is absent; branch mutations are Super Admin-only.
2. M2 payment replay/idempotency behavior lacks a complete automated proof.
3. `NEXTAUTH_SECRET` is passed as a Docker build argument in the production frontend image; build args can be exposed through image metadata/history.
4. The Next configuration enables `typescript.ignoreBuildErrors` and `eslint.ignoreDuringBuilds`; CI must independently fail on these checks.
5. Dependency vulnerability triage and image scanning have not yet been completed.
6. External monitoring, off-site backup encryption, and restore evidence are not configured in the repository.
7. HTTPS termination and certificate rotation depend on the hosting platform and are not provided by the Compose stack.
8. Browser E2E and full disposable-database regression coverage remain release gates.

## Milestone status from code only

| Milestone | Code evidence | Status |
|---|---|---|
| M0 Foundation | Docker, env validation, theme, error handling, base auth code | Mostly implemented; release verification remains |
| M1 Storage/OCR | R2 services, signed URLs, document workflow, Document AI integration | Implemented foundation; privacy/runtime tests pending |
| M2 Booking/Payments | Booking, quote, availability, documents, Stripe paths | Partial; idempotency and acceptance gates pending |
| M3 Branches | Branch schema, assignment, transfers, drop rules, branch booking fields/UI | Implemented foundation; scoped auth and acceptance pending |
| M4 Roles/Staff | Role enum, staff branch assignment, scoped branch-admin mutations/reads, document/payment/report restrictions, role audit table, admin UI picker | Negative test requires disposable PostgreSQL on `127.0.0.1:55439` |
| M5 Vehicle operations | Maintenance records/status, inspections, odometer/fuel readings, inspection history, branch-scoped admin UI/API, operation audit events, maintenance booking exclusion | Photo upload workflow, booking-linked checklists, battery state, and final acceptance tests pending |
| M6 Drivers | BookingDriver model, configurable policy-backed validation, consent, customer entry UI, admin review UI, confirmation gate, licence document linkage metadata | Driver-document upload/review and final acceptance tests pending |
| M7 Configuration | Super Admin policy UI, draft/publish/version history, audit trail, DRIVER_POLICY runtime consumption | Runtime wiring for all policy categories, dedicated form editors, and acceptance tests pending |
| M8 OCR maturity | Multi-language field mapping, confidence routing metadata, configurable OCR policy, processor versioning, correction audit API | Fixture corpus and dedicated correction form pending |
| M9 GDPR | Privacy request/consent models, export/anonymization APIs, private-document purge job, retention policy integration | Admin request queue UI, DPA/runbook, and legal-retention acceptance tests pending |
| M10 Security | Production CSP, request/body limits, webhook throttling, upload validation, auth checks, server-side refresh-token revocation, browser security headers | Dependency audit, penetration test, and disposable-environment regression suite remain |
| M11 Quality | M2/M3/M4/M6 integration tests, M11 security/validation unit suite, `test:m11`, and consolidated `test:regression` command | Disposable PostgreSQL/Redis run remains environment-dependent; browser E2E coverage still pending |
| M12 Operations | Structured rotating logs, request IDs, liveness/readiness probes, protected metrics, Docker backend healthcheck, `npm run backup:db` | External alert routing, scheduled off-host backups, restore drill, and dashboard wiring remain |
| M13 Release | Production Compose hardening, mandatory production build secrets, release preflight, GitHub Actions CI, Compose validation | CI branch protection, HTTPS hosting, legal acceptance, rollback rehearsal, and production smoke test pending |

## Release decision

Do not call the system production-ready until P0 is closed and the M4 authorization gap is resolved. M13 repository controls are implemented, but CI branch protection, HTTPS hosting, dependency/security review, legal acceptance, rollback rehearsal, and disposable-environment regression tests remain release gates. Passing `npm run build` proves compilation and route generation only; it does not prove payment correctness, privacy, authorization, recoverability, or operational safety.
