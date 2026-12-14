# Status · 2026-12-14
Code baseline: [1fb15ce](https://github.com/Funktion360-solutions/Funktion360-id/commit/1fb15ce49d0a0148b066ca253ffd460b2f9b7a10). Status refers to code, not verified production behavior.
| Area | Implementation | Test / production evidence |
|---|---|---|
| Login, signup, email confirmation, profile | Code present | Hosted E2E not verified |
| Recovery, TOTP and backup factor | Code present | Unit test files present; staging acceptance pending |
| OAuth consent and shared OIDC client | Code present | README documents local pilot; hosted E2E pending |
| Product registrations and Favn360 memberships | Code present in ID and Administration | Contract and staging tests pending |
| Organization schema and roles | Partial; SQL draft, read UI | Live RLS/migration state unverified |
| Sessions | Local logout | Global revocation and device management planned |
| Passkeys, invitations, consent history, privacy workflows, audit timeline | Planned | Not accepted |
| CI | CodeQL success on baseline | Full build/test/typecheck and RLS evidence pending |
| Deployment | GitHub Vercel success status on baseline | Production environment and smoke tests not verified |
No release or runtime changes in this documentation round. See docs/TESTING.md. Internal review evidence belongs in private Governance.

## ID-B01 update
CI workflow and five additional regression tests implemented on PR branch; actual CI job results pending. Previous CodeQL run 49344669934 passed but is not full functional CI. Runtime unchanged.

## ID-B01 evidence
On cfa8e14a9fafb7c5a9b8731eea7f07ea946306b2, CI run 49346558823 passed frozen install, unit/regression tests, typecheck and build. Dependency audit failed; release acceptance remains blocked. Candidate dependency update rehearsal added; not a committed runtime upgrade or release.

## ID-B01 remediation candidate
Next.js 16.4.1 candidate passed frozen install, tests, typecheck, build and high/critical audit in rehearsal run 49347711104. Matching manifest and checksum-verified generated lockfile are committed in this increment; normal CI and review pending. Seven moderate audit findings remain. No production release.

## ID-B01 acceptance evidence and ID-B02 increment
Final normal CI on 0f3fd49fa010d0776f5b10dc0211c4b6c7786f8b passed (49348018454 and 49348033862); CodeQL 49348019555 passed. Technical B01 acceptance achieved; review/merge and production release remain separate. B02 adds stricter staff identity lookup authorization and negative unit tests. New CI, authorized staging and live provider/RLS verification pending. No production changes.

## ID-B02 verification
On source commit 75deb9383adb0c5acbdd2295895331d141e99336, GitHub ID CI runs 49348935054 and 49348953598 passed locked install, unit/regression tests, typecheck, production build and high/critical audit; CodeQL job 151864503265 in run 49348935586 passed. This evidence is for the source commit, not a later documentation-only commit. No live endpoint, provider, RLS or staging acceptance. Staff hardening is implemented and CI-tested. B02 remains open pending provider/staging evidence, recovery/session review and moderate dependency review.

## ID-B02 recovery increment
Previous documentation HEAD 229a79c8c9f5db1b32f382cf093fa558d73663e7 passed normal CI and CodeQL (49349221897, 49349245992, 49349226195). Recovery now supports explicit primary/backup TOTP selection, request-local auth, global ID refresh-token revocation after password change and separate partial-success notice. Synthetic tests added; current CI and live provider acceptance pending. No production changes.

## Recovery CI verification
Source SHA 971b4aa2d3697c170087af3747493ff28d8edf26: ID CI 49357191184 passed locked install, unit/regression tests, typecheck, production build and high/critical audit. Other observed runs: 49357202496 ID CI completed success; 49357191860 PR #1 in_progress pending; 49357191184 ID CI completed success. Synthetic tests only; actual provider session isolation, backup TOTP and revocation latency still require staging. Recovery implementation is CI-tested, not production accepted.

## ID-B02 database test increment
Recovery source 971b4aa passed CI and CodeQL; documentation HEAD 3922a3a passed both normal CI runs. Added ephemeral PostgreSQL 17 CI job testing the exact undeployed identity schema with synthetic auth roles and subjects. Eight scenario groups cover ownership, isolation, membership mutation denial and suspension. Audit JSON reporting retains the high/critical gate. New CI pending; no live schema/config verified or changed.

## RLS verification
Source fa7aa4257619e6b6e1ffce3b70d2f29eaa4567c6: run 49357925043 job 151896741829 passed all eight RLS scenario groups on PostgreSQL 17.12; job 151896742680 passed high/critical audit (0 high, 0 critical, 7 moderate). The high threshold JSON omits moderate advisory details, so this follow-up adds a separate moderate inventory with validated exit/report handling; it does not weaken the existing blocking gate. New CI pending. Live provider/staging isolation remains unverified.

Moderate inventory on da31e7f passed CI; seven findings share Next.js 16.4.5 patch. Candidate rehearsal initiated, no production or manifest change yet.

## B02 dependency remediation and B03 proposal
Candidate run 49364020461 on f1ffc914e18b5114ef1e10ed9db608cc6034c33b, job 151918605863, passed locked install, unit/regression tests, typecheck, build and moderate-level audit; audit counts zero low/moderate/high/critical. Registry-generated lockfile SHA256 8270a07cff476080b651944221760174f47531ca119c4e884e68fdc1252a3552 verified. Final normal CI on committed manifest/lockfile pending. Next.js 16.4.5 committed. B03 authority ADR proposed in private Governance; not approved/adopted. Live staging remains blocked. No release.

## B03 v1 SDK contract increment
Final Next.js 16.4.5 source ffe8a7e84417944c7a93f5074e173e1e631bb3f0 passed both CI runs 49364394729/49364408273 and CodeQL 49364393836. Added SDK display contracts and shared server transport consumed by ID account; stricter validation, no API wire-format or ownership changes. Ten synthetic test groups; new CI and staging pending.

## B03 SDK verification
Source 6317e6a188d84c505809ea24bea4dc9d9d1a084b passed ID CI 49364967379 and 49364980232, including all ten new SDK test groups (confirmed in job 151922029670 logs), locked workspace install, TypeScript, build, isolated RLS and dependency audit. CodeQL 49364968342 in progress at observation. No live transport/producer acceptance. Shared display contracts implemented and CI-tested; ownership and live integration acceptance pending.

B03: previous SDK CI and CodeQL complete. Testable transport and ten new test groups implemented; draft v2 protocol documented, not adopted. New CI and staging pending.

Source 6acb6ea0db1f8629f0fdb3d5555fd68fdd7078c6 passed ID CI 49383007832, including ten synthetic transport test groups, TypeScript, build, isolated RLS and dependency audit. Other PR CI and CodeQL were in progress at observation. No live network/provider acceptance. V2 remains a draft.
