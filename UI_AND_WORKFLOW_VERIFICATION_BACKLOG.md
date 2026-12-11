# UI and workflow verification backlog

Updated 11 December 2026 using application code, executed commands and browser observations. Each PASS applies to the recorded check and its stated scope. CODE indicates source inspection, PARTIAL indicates completed checks with remaining coverage, and TODO indicates pending verification.

## Verification completed in this audit

| Check | Result | Evidence / limit |
| --- | --- | --- |
| Backend `npm run build` | PASS | TypeScript compiled and GraphQL files copied (`tsc && node copy-graphql.js`). |
| Frontend `npm run typecheck` | PASS | `tsc --noEmit` exited 0. |
| Frontend `npm run build` | PASS | Latest run used `NEXT_BUILD_DIST_DIR=tmp/final-verify-build` and localhost API/auth URLs. Typecheck and all 39 static pages completed with exit code 0; obsolete `eslint` config warning removed. |
| Backend unit tests | PASS | `node --test tests/*.unit.cjs`: 10 passed, 0 failed (`m11.security.unit.cjs`, `m12.operations.unit.cjs`, `bookingBranches.unit.cjs`). |
| Docker services / database integration | PARTIAL | Local development services running; `20261211000000_add_branch_timezone` migration applied on `car_rental_dev`. Disposable PostgreSQL on port `55439` was not running (`PORT_55439_OPEN=False`), so DB integration suites were not re-run here. |
| Dated branch filter in browser | PASS | December 12–15, 2026. Jaffna showed one Hyundai, kilinochi one BMW, all branches two cars, and unassigned zero. Counts matched cards and dates persisted. No console errors captured. |
| Browser pagination and responsive coverage | TODO | Local fleet has two cars and one results page. Multiple-page navigation and explicit phone/tablet/desktop E2E checks (`C01–C14`, `A01–A03`, `N01`, `X01`) remain pending (Chrome remote debugging unavailable in this session). |
| Frontend automated test suite | PASS | `npm test` (`node --test tests/*.test.ts`): 5 passed, 0 failed (`bookingFlow.test.ts` covering `Europe/Paris` CET/CEST, duration, and refund tiers). |

The backend integration tests in `Car_Rental_Backend/tests/` require a **disposable PostgreSQL database on port 55439**. Do not point them at development or production data. Build warnings remain for an unsupported `eslint` option, deprecated middleware convention and React 18 on Next 16; they did not fail this build.

## Confirmed code-level findings and implementation tasks

### P0 — Booking correctness before visual polish

- [x] **Use one branch-local time model end to end.** Added `Branch.timezone` (`@default("Europe/Paris")`) in `prisma/schema.prisma` + migration `20261211000000_add_branch_timezone`, exposed in `branch.graphql` / `branch.resolver.ts`, and implemented DST-aware `branchLocalToUtcIso` (`Europe/Paris` CET/CEST) in `dateUtils.ts` + `BookingContainer.tsx`.
- [x] **Keep search, availability, quote and reservation on the same time interval.** Home & `/cars` use `Europe/Paris` `12:00` via `branchLocalToUtcIso`, and `/booking` requests exact pickup/return times in `Europe/Paris`.
- [x] **Filter dated results before pagination.** The catalogue sends its filters to availableCars. The database uses the same predicate for rows and count, ordered by price then vehicle ID.
- [x] **Show pickup and return time everywhere the booking is reviewed.** `formatBranchDateTime` (`Europe/Paris`) is used across `BookingView.tsx`, `BookingRecordsView.tsx`, `PaymentSuccessView.tsx`, and `admin/bookings/[id]/page.tsx`.
- [x] **Keep the trip editor usable after quote errors.** `BookingContainer.tsx` renders inline quote errors with Retry inside `BookingView` without losing form state.

### P1 — Customer web UI

- [x] **Redesign Home as a booking entry page.** Added pickup/drop-off location and pickup/return date search in `HomeView.tsx` / `HomeContainer.tsx`, real French branches, booking steps, and practical FAQs.
- [x] **Give catalogue cards decision-making information.** Redesigned `CarsView.tsx` / `CarsContainer.tsx` with horizontal trip/filter bars, `minPrice`/`maxPrice` filtering, `Sort by`, branch+fuel specs, daily rate & trip totals, multi-photo View details modal, and Book filter-first guard.
- [x] **Make vehicle detail a clear decision page.** Simplified `DetailsView.tsx` / `DetailsContainer.tsx` to a pure vehicle showcase (gallery, specs, assigned branch, pricing, booking CTA).
- [x] **Make checkout one coherent review step.** Unified `BookingView.tsx` + `BookingContainer.tsx` with `BookingStepBar`, inline trip editor, policy acceptance checkbox, and live `publishedPolicy(REFUND_RULES)` dialog.
- [x] **Make the post-booking path explicit.** Upgraded `DriverEntryView.tsx` to enforce a saved `PRIMARY` driver before continuing to documents, with clear validation and status chips.
- [x] **Unify documents, payment, success and My bookings.** Added shared `BookingFlowPrimitives`, webhook-polling vs. confirmed banner in `PaymentSuccessView.tsx`, and `getNextStepHint` in `BookingRecordsView.tsx`.
- [x] **Finish shared customer navigation and content.** Added `flow.*` EN/FR translations in `en.ts` / `fr.ts`, `NEXT_PUBLIC_COMPANY_NAME` support in `LanguageContext.tsx`, and safe `callbackUrl` post-login redirect in `LoginContainer.tsx`.

### P1 — Admin UI that supports customer bookings

- [x] Redirected standalone `/admin/cars/[id]/gallery` to `/admin/cars/[id]` after confirming all photo actions live in `EditCarView.tsx`.
- [x] Excluded unassigned and inactive-branch cars from customer/guest `cars` and `availableCars` queries in `car.resolver.ts` / `car.repository.ts`, and removed `__unassigned` from customer dropdown in `CarsView.tsx`.
- [x] Added `dropFee` alongside exact pickup/return times and branches on `admin/bookings/[id]/page.tsx`.

### P2 — Automated quality and release gates

- [x] Replaced placeholder `npm test` in `Car_Rental_Frontend/package.json` with `node --test tests/*.test.ts` (5 tests passing for `Europe/Paris` CET/CEST, duration, and refund tiers).
- [ ] Add browser E2E journeys at 390 px, 768 px and 1440 px for customer and both admin roles. Assert no horizontal overflow, visible focus, labels, touch targets, selected language, loading/error states and no hydration/console errors.
- [x] Added backend unit tests in `tests/bookingBranches.unit.cjs` (5 tests covering `bookingBranches` and `calculateRefund`; 10/10 backend unit tests passing). Disposable PostgreSQL integration suites on port `55439` remain pending until port `55439` is started.
- [x] Removed obsolete `eslint` option from `next.config.js` and replaced build-time `next/font/google` fetching with `<link>` so `npm run build` succeeds offline. (`middleware.ts` and React 18 deprecation warnings remain due to `next-auth` v4 and React 18.)
- [x] Audited cookies and third-party scripts: only essential NextAuth session cookies and `NEXT_LOCALE` are used; no non-essential trackers exist.

## End-to-end test workflow

Use disposable data: two active branches, one inactive branch, a super admin, a branch admin and customer accounts; at least three cars across branches, one legacy unassigned car, one maintenance car and one already-booked car. Use Stripe test mode and a test mail inbox. Record screenshots at mobile and desktop widths and capture network/console errors.

| ID | Scenario | Expected result | Audit status |
| --- | --- | --- | --- |
| C01 | Open Home as guest in FR and EN, mobile/tablet/desktop | Content, navigation and photos render; no overflow; primary search is clear | TODO |
| C02 | Search by branch plus exact pickup/return date and time | Catalogue preserves the values and shows only cars available for that interval | TODO; current search has no Home form |
| C03 | Search with no dates, invalid order, past date, minimum/maximum duration and daylight saving transition | Clear validation; no invalid quote or booking | TODO |
| C04 | Apply search, branch, brand, model and fuel filters with more than one results page; test price/sort after implementation | Counts, pages, cards and applied filters remain consistent | Database branch pagination PASS; dated branch browser checks PASS on two-car local fleet; browser pagination and remaining filters pending |
| C05 | Change or clear filters, use back/forward and reload | URL and visible results stay synchronized | PARTIAL — switching branches preserved dates and updated results; clear, back/forward and reload remain pending |
| C06 | Open car with and without photos; change gallery image and select dates | Gallery, facts, branch, price and availability render correctly | TODO |
| C07 | Try an already-booked, maintenance, inactive-branch and unassigned car | No reservable false positive; clear recovery route | TODO |
| C08 | Start checkout as guest, sign in/register and return | Intended car and trip survive authentication | TODO |
| C09 | Change branch, pickup/return time and return location in checkout | Quote updates; fee and exact local times visible; no stale total | TODO |
| C10 | Submit booking twice rapidly or from two sessions for the same car | Exactly one valid reservation; other request receives actionable conflict | TODO |
| C11 | Add eligible/ineligible primary and additional drivers; attempt to skip | Eligibility enforced, saved state visible and next step accurate | TODO |
| C12 | Upload valid/invalid/oversize documents, reuse approved documents, simulate OCR/review error | Clear progress, validation and recovery; no duplicate or lost upload | TODO |
| C13 | Pay in test mode; cancel Stripe checkout; replay/slow webhook | Correct status and amount, no false success, safe retry, eventual confirmation | TODO |
| C14 | View My bookings; cancel, refund, extend and revisit receipt | Status, actions, dates/times and money agree with backend | TODO |
| A01 | Super admin creates/assigns/transfers vehicle and branch admin acts within scope | Correct permissions, inventory and customer visibility | TODO |
| A02 | Staff approves/rejects documents and drivers, processes payment and handover | Customer next action and staff record remain synchronized | TODO |
| A03 | Create/edit car with multiple photos; force storage failure | No duplicate car, clear partial success, successful retry | TODO |
| N01 | Slow network, API outage, expired session, invalid route ID and browser reload at each step | Recoverable errors; no blank page or unauthorized data | TODO |
| X01 | Keyboard-only and screen-reader navigation across all steps | Labels, focus order, dialogs, status announcements and errors usable | TODO |

## Dated branch browser verification — 2026-12-11

Started the local Docker development stack and tested `/cars` in the browser with pickup 2026-12-12 and return 2026-12-15 selected through the calendar controls.

| Pickup filter | Displayed count | Displayed vehicles | Result |
| --- | --- | --- | --- |
| Jaffna | 1 | Hyundai i20, estimated total €84 | PASS |
| kilinochi | 1 | BMW 3 Series, estimated total €135 | PASS |
| Unassigned vehicles | 0 | Empty result message | PASS |
| All pickup branches | 2 | Hyundai i20 and BMW 3 Series | PASS |

Both dates persisted when switching branches. The displayed count matched the cards in each case. Browser console error capture returned no errors. The local fleet contains only two cars, so these scenarios each have one results page. Browser navigation between multiple results pages remains unverified. The earlier disposable PostgreSQL regression covers seven matching cars split across pages of six and one.

Frontend `npm run build` completed with exit code 0, including typecheck and all 39 static pages. Used `NEXT_BUILD_DIST_DIR=tmp/branch-filter-build` with localhost API and auth URLs. Backend `npm run build` also completed with exit code 0. Frontend warnings remain for the unsupported eslint configuration, React 18 deprecation, middleware convention deprecation and missing optional Stripe publishable key.


## Exit criteria

Do not mark this backlog verified until C01–C14, A01–A03, N01 and X01 have recorded results in both languages and on mobile/desktop, all P0 defects are fixed, the production build and automated suites pass, and a live test booking completes through payment and staff confirmation. Update each scenario with date, environment, evidence and defect link when run.
