# Car Rental Implementation Roadmap

## Purpose

This document is the delivery roadmap for the France-focused car-rental platform. It separates completed foundations from implementation work still required before production. Security and privacy controls are not optional configuration: they are release gates.

## Delivery rules

- Every milestone must have a reviewed scope, acceptance criteria, migration plan, automated checks, and release note.
- Production identity documents remain private in Cloudflare R2; only short-lived server-authorized URLs may be issued.
- Google Document AI EU output is advisory. A permitted staff member must make the final document decision.
- Stripe webhook processing and refunds must be idempotent.
- A feature is not complete until backend, customer/admin UX, mobile responsiveness, error states, and tests are complete.

## Current baseline

| Area | Status | Evidence / remaining gate |
|---|---|---|
| Centralized theme, fonts, errors | Implemented foundation | UI consistency review remains per feature |
| Development containers | Implemented | Docker Desktop runtime rebuild still required |
| Role base | Implemented | Branch-scoped permissions are pending |
| R2 vehicle images | Implemented | End-to-end regression check required |
| Private R2 documents | Implemented | Runtime verification and retention work pending |
| Google Document AI EU | Implemented foundation | French field extraction maturity pending |
| Cloudinary retirement | Code retirement complete | Docker runtime verification pending |
| Booking and payment flow | M2 partial | Payment idempotency, atomic lifecycle/extension transitions and runtime acceptance remain open |
| Multi-branch operations | M3 implementation added | Migration and integration tests pass in an isolated database; deployment and UX acceptance remain pending |

## Milestones

### M0 — Application foundation

Centralized error contract, theme, fonts, responsive base, Docker development environment, safe environment-variable validation, and operational documentation.

**Exit criteria:** frontend and backend type-check; development stack starts from documented commands; no secrets are committed.

### M1 — Private storage and OCR

Cloudflare R2 public vehicle media and private identity-document storage, signed uploads/downloads, deletion on rejection, Google Document AI EU processing, manual review, and audit events.

**Exit criteria:** no Cloudinary dependency/reference; unauthorized document access is rejected; image/PDF preview uses signed URLs; Docker verification passes; synthetic-document OCR test is recorded.

### M2 — Core booking and availability

**Implementation status:** Partial. Earlier build success did not establish complete payment idempotency or atomic lifecycle/extension transitions. These require further implementation and acceptance tests. M3 development proceeded at the user's request; this does not close the M2 release gates.

Customer flow: pickup and return date/time, available-car search, quote, booking, private documents, payment, and booking record.

Admin flow: booking queue, availability calendar/timeline, document review, controlled lifecycle actions, and generate/copy/send payment link.

**Technical rules:** use half-open rental intervals `[pickup, return)`; create/extend operations must lock and recheck availability; payment/document/status transitions must be atomic; expired/duplicate checkout and webhook/refund events must be idempotent.

**Exit criteria:** end-to-end test from car creation to confirmed booking; mobile and desktop UX reviewed; Stripe test-mode tests cover success, cancellation, expiry, duplicate webhook, and refund.

**Completion checklist:**

- [x] Customer booking, quote, document, checkout, and booking-record flow.
- [x] Admin booking queue, document review, controlled status changes, manual settlement, and payment-link flow.
- [x] Half-open availability checks and serialized create-time conflict recheck.
- [x] State-changing GraphQL mutations are not automatically retried by the client.
- [ ] Complete checkout/refund idempotency and atomic booking transitions. Manual settlement amount validation and refund-history preservation have been implemented.
- [ ] Record the Docker + Stripe Test Mode acceptance run for success, cancellation, expiry, duplicate webhook delivery, and refund.

### M3 — Multi-branch operations

**Implementation (3 December 2026):** Added branch creation/editing with address, phone and descriptive opening hours; initial fleet assignment; two-person transfer dispatch/receipt; movement history; explicitly enabled cross-branch return rules and fees; booking pickup/return snapshots; and transactional branch updates on rental completion. The admin navigation links to `/admin/branches`; customer checkout can select a return branch and recalculates the quote.

**Current operating limits:** Branch/transfer/rule mutations require Super Admin until M4 supplies branch-scoped permissions. Receiving a transfer requires a different Super Admin from the dispatcher. Transfers are immediate operational movements, not scheduled future movements: active bookings block transfer requests and open transfers block bookings. One-way rentals block further reservations until physical return. Drop-off fees are before tax, in the application currency; courtesy pricing remains zero. Existing cars/bookings retain nullable branch fields and must be assigned operationally. Opening hours are descriptive and are not time-slot enforcement.

**Migration and release:** Apply `20261203000100_branches_and_transfers` through `npx prisma migrate deploy`, regenerate Prisma and GraphQL types, and rebuild both applications. Migration is additive and preserves existing rows. Do not drop branch/transfer tables after operational use; roll back application deployment only with a compatible build, retaining movement history. The migration was tested from an empty isolated PostgreSQL database with the complete migration chain. The development/production database has not been migrated by this work.

**Verification:** `tests/m3.integration.cjs` uses a disposable PostgreSQL database on localhost:55439 and the compiled backend. It checks assignment authorization, duplicate concurrent transfer requests, booking/transfer conflicts, two-person receipt, branch mismatch rejection, disabled routes, fee snapshots and quote consistency, and vehicle branch/audit updates on rental completion. Run with `NODE_ENV=test`, a disposable `DATABASE_URL`, and `node --test tests/m3.integration.cjs`. Runtime mobile/desktop UX review and deployment acceptance remain open; M3 is not production-signed-off.

Branch setup, branch hours/contact details, branch-car assignment, pickup/return branch, multi-point drop rules and fees, transfer requests, confirmations, in-transit state, and movement audit log.

**Exit criteria:** a car cannot be booked or transferred into conflicting branch/time states; every movement is attributable and auditable.

### M4 — Roles, staff, and permissions

Super Admin, branch Admin, Staff, and Customer scopes; staff assignment to a branch; permission templates and explicitly granted permissions; audit trail for role/permission changes.

**Exit criteria:** backend authorization is enforced independently of UI route guards; cross-branch access tests pass.

### M5 — Vehicle operations

Fuel capacity/level, battery percentage, odometer, damage photos, handover and return checklists, maintenance blocks, and fleet availability UX.

**Exit criteria:** vehicle state changes are auditable and unavailable/maintenance vehicles cannot be reserved.

### M6 — Driver management

Primary and additional drivers, licence eligibility, age/risk rules, consent, and approved document linkage.

**Exit criteria:** booking confirmation validates the driver policy without exposing private document URLs.

### M7 — Configuration centre

Admin-managed booking hours, hold duration, cancellation/refund policy, branch policies, notification templates, and payment settings. Security controls remain code-enforced.

**Exit criteria:** configuration versioning, validation, publish workflow, and audit log exist.

### M8 — OCR maturity

French licence, CNI/passport, and address-proof extraction; confidence rules; manual-review queue; field correction audit; synthetic and redacted test corpus.

### M9 — France/GDPR compliance

Data inventory, lawful-basis/consent records, retention schedule, purge jobs, account erasure/export request handling, anonymisation, vendor/DPA register, and incident-response procedure.

### M10 — Security hardening

Authorization tests, rate-limit review, upload abuse tests, dependency/secrets scanning, Stripe webhook verification, audit-log protection, backups, and restore exercise.

### M11 — Quality engineering

Unit, integration, race-condition, API-contract, and end-to-end tests for customer and admin paths.

### M12 — Observability and operations

Structured logging, error monitoring, health checks, alerts, dashboard, job monitoring, and backup/restore runbook.

### M13 — Production release

Production environment separation, CI/CD, migrations runbook, HTTPS/domain, access review, legal pages, performance review, go-live checklist, and rollback plan.

## Recommended implementation order

1. Finish M1 runtime verification and documented regression tests.
2. Finish M2 completely, including customer/admin UX and Stripe test verification.
3. Implement M3 and M4 together because branches require branch-scoped authorization.
4. Implement M5, then M6.
5. Implement M7 configuration centre.
6. Complete M8–M13 before production release.

## Decisions requiring client approval

- Branch hierarchy and allowed staff permissions.
- Pickup/return time slots, turnover buffer, and late-return policy.
- Multi-point drop pricing and transfer approval thresholds.
- Driver eligibility/age policy and accepted document types.
- Retention periods for documents, bookings, invoices, and audit records.
- Approved communication channels for payment links and customer notifications.
