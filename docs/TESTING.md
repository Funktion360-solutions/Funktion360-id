# Test evidence and plan · 2026-12-14
Baseline SHA 1fb15ce49d0a0148b066ca253ffd460b2f9b7a10. GitHub CodeQL JavaScript/TypeScript job succeeded on [run 48973877149](https://github.com/Funktion360-solutions/Funktion360-id/actions/runs/48973877149), 12 Dec. GitHub Vercel status reported deployment complete, not independent smoke or production acceptance. No test commands were run in this review. Existing unit test files cover authorization, MFA policy, recovery and identity client. README records a local Vores Kok pilot; details need reproduction. 
Next: Node 24, pnpm 11.25.0, pnpm install --frozen-lockfile, pnpm test, pnpm typecheck, pnpm build. Add PR CI and dependency checks; record full SHA, tool versions, job links and outcomes. On isolated staging, test two users/two tenants, invalid/expired/replayed OAuth transactions, exact callbacks, enrollment/recovery, factor lifecycle, session invalidation, authorized and denied Administration contracts, local product isolation, outages, rollback and accessible UI. Include live RLS/migration tests with synthetic data; never use production users. A release requires documented approvals, deploy reference, rollback and smoke test.

## ID-B01 increment
`.github/workflows/id-ci.yml` uses Node 24, pnpm 11.25.0, frozen install, unit/regression tests, typecheck and build; independent high/critical audit. `apps/web/test/security-boundaries.test.ts` adds five tests. No production secrets or deployment. Record actual SHA, job results and failures before acceptance. Previous CodeQL PR run 49344669934 passed. Unit tests do not establish live auth, provider compatibility or tenant isolation.

## CI evidence 2026-12-14
[Run 49346558823](https://github.com/Funktion360-solutions/Funktion360-id/actions/runs/49346558823), SHA cfa8e14a9fafb7c5a9b8731eea7f07ea946306b2: job 151855890694 passed locked install, tests, typecheck and build; audit job 151855891021 failed. CodeQL PR run 49346556197 passed. Temporary dependency rehearsal uses pinned pnpm, targeted exact version, emits only generated lockfile and checksum, then runs the full checks without credentials or production access. Candidate acceptance requires matching manifest and lockfile committed, normal CI passing, review and release checks.

## Candidate verification
[Run 49347711104](https://github.com/Funktion360-solutions/Funktion360-id/actions/runs/49347711104), SHA f9613a427430999b46534d0d739a4d2571eadb58, job 151860064104: Next.js 16.4.1 resolved by pinned pnpm; frozen install, tests, typecheck, build and high/critical audit passed. Seven moderate findings remain. Generated pnpm-lock.yaml SHA256 b2ee73f6198ba09d12da99eb8cb5a8d4cc965418c997b1e008cf389a287c0249 verified from job output. Final normal CI on committed manifest/lockfile pending; no deployment or staging acceptance.

## Final ID-B01 evidence and ID-B02 tests
Final [run 49348018454](https://github.com/Funktion360-solutions/Funktion360-id/actions/runs/49348018454) on 0f3fd49fa010d0776f5b10dc0211c4b6c7786f8b passed all normal CI checks; PR CI 49348033862 and CodeQL 49348019555 passed. ID-B02 adds five tests in apps/web/test/staff-identity-access.test.ts covering bearer validation, unauthenticated user, failed/mismatched/lower assurance claims, absent verified factors, denied staff status/permission and successful gate. Tests use synthetic adapters; no claim of provider integration, endpoint E2E or session revocation verification. New CI pending. Staging must exercise real Administration lookup with AAL1/AAL2 and permissions; verify unchanged response, no privileged call on denial, stale sessions and tenant boundaries. No production data used.

## ID-B02 source verification
On source commit 75deb9383adb0c5acbdd2295895331d141e99336, GitHub ID CI runs 49348935054 and 49348953598 passed locked install, unit/regression tests, typecheck, production build and high/critical audit; CodeQL job 151864503265 in run 49348935586 passed. This evidence is for the source commit, not a later documentation-only commit. No live endpoint, provider, RLS or staging acceptance.

## Recovery increment
`apps/web/test/recovery-flow.test.ts` adds ten synthetic test groups for factor selection, primary/backup selection order, denied MFA/assurance, mismatched subject, changed factor, no enrolled factor, unsupported factor, update failure and global revocation failure/exception. CI pending. Staging: mail link GET must not consume token; confirm primary and backup recovery, wrong code requires new link, token replay denied, no auth cookies on failed or successful isolated recovery, global ID refresh-token revocation and access-token expiry, separate product sessions, partial failure notice and provider-side direct API enforcement. No live proof yet.

## Recovery CI evidence
Source SHA 971b4aa2d3697c170087af3747493ff28d8edf26: ID CI 49357191184 passed locked install, unit/regression tests, typecheck, production build and high/critical audit. Other observed runs: 49357202496 ID CI completed success; 49357191860 PR #1 in_progress pending; 49357191184 ID CI completed success. Synthetic tests only; actual provider session isolation, backup TOTP and revocation latency still require staging.

## Isolated RLS harness
`.github/workflows/id-ci.yml` adds `PostgreSQL RLS draft tests`, using PostgreSQL 17 service and disposable `id_rls_ci` database. `database/tests/bootstrap.sql` creates minimal auth roles and an auth.uid stub; `database/identity-foundation.sql` is applied unchanged; `database/tests/tenant-isolation.sql` runs eight scenario groups as non-owner roles, checks SQL errors and zero-row updates and rolls back fixtures. Coverage: anonymous denial, absent identity, own profile writes and cross-user denial, suspended membership isolation, role/membership/organization writes denied, active multi-tenant and removed membership isolation, unassigned user and own profile insert, status change removing visibility. No live DB or credentials. Structured audit output retains high/critical exit gate. CI pending. Supabase live RLS, JWT, API grants, MFA, revocation, provider configuration and integration tests remain separate.

## RLS evidence and audit reporting
Source fa7aa4257619e6b6e1ffce3b70d2f29eaa4567c6: run 49357925043 job 151896741829 passed all eight RLS scenario groups on PostgreSQL 17.12; job 151896742680 passed high/critical audit (0 high, 0 critical, 7 moderate). The high threshold JSON omits moderate advisory details, so this follow-up adds a separate moderate inventory with validated exit/report handling; it does not weaken the existing blocking gate. New CI pending.

## Moderate remediation evidence
Candidate run 49364020461 on f1ffc914e18b5114ef1e10ed9db608cc6034c33b, job 151918605863, passed locked install, unit/regression tests, typecheck, build and moderate-level audit; audit counts zero low/moderate/high/critical. Registry-generated lockfile SHA256 8270a07cff476080b651944221760174f47531ca119c4e884e68fdc1252a3552 verified. Final normal CI on committed manifest/lockfile pending. No provider/staging acceptance. B03 next: versioned response validation with negative cases, then reviewed staging integration tests.

## B03 SDK verification plan
Final framework source ffe8a7e84417944c7a93f5074e173e1e631bb3f0 passed CI 49364394729/49364408273 and CodeQL 49364393836. `packages/identity-client/test/contracts.test.ts` adds ten groups: empty/unavailable, issuer/subject/version, supported role/status, malformed rows, duplicate IDs, field allowlist, product registration compatibility, invalid product rows, duplicate request IDs and collection bounds. New CI pending. Transport/producer staging tests: real bearer validation, wrong client/audience/scope, expired/revoked token, timeouts, oversized responses, no cross-user/cache leak, confirm actual projection compatibility. No live evidence or new authorization.

## B03 SDK CI evidence
Source 6317e6a188d84c505809ea24bea4dc9d9d1a084b passed ID CI 49364967379 and 49364980232, including all ten new SDK test groups (confirmed in job 151922029670 logs), locked workspace install, TypeScript, build, isolated RLS and dependency audit. CodeQL 49364968342 in progress at observation. No live transport/producer acceptance.

## Transport test increment
Ten synthetic groups in apps/web/test/administration-transport.test.ts: endpoint/headers, origin, invalid input, network/status/redirect, abort, declared size, streamed size/cancellation, malformed JSON/UTF8, split UTF8 and subject binding, limits. No live network, tokens or provider evidence. New CI pending; prior SDK CodeQL 49364968342 passed.

## Transport source evidence
Source 6acb6ea0db1f8629f0fdb3d5555fd68fdd7078c6 passed ID CI 49383007832, including ten synthetic transport test groups, TypeScript, build, isolated RLS and dependency audit. Other PR CI and CodeQL were in progress at observation. No live network/provider acceptance.
