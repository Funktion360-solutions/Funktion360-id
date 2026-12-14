# Changelog
## 2026-12-14 · governance baseline (documentation only)
- Added product instructions, Master PoC, design manual, status, decisions, backlog, handover, integration and test specifications.
- Preserved all runtime code and existing documentation. No migrations or releases.
- Recorded baseline code and test evidence; full CI/staging acceptance remains pending.

## 2026-12-14 · ID-B01
- Added pinned GitHub Actions workflow for locked install, tests, typecheck, build and dependency audit; five regression tests for existing helpers. No runtime or database changes. Acceptance pending job evidence.

## 2026-12-14 · ID-B01 verification
- Recorded CI results and added a temporary, read-only dependency update rehearsal. No runtime manifest or lockfile change yet.

## 2026-12-14 · framework remediation
- Upgraded Next.js 16.3.6 to 16.4.1 with registry-generated lockfile verified against SHA256. Removed temporary rehearsal workflow. Candidate tests/build/high-critical audit passed; final CI pending. No deployment.

## 2026-12-14 · ID-B02 staff authorization
- Recorded successful B01 final CI. Added verified second-factor assurance and subject binding to staff identity lookup, preserving active staff and permission requirements. Added negative unit tests. No database or production changes; new CI and staging verification pending.

## 2026-12-14 · ID-B02 recovery
- Added backup-authenticator selection and isolated request-local recovery, same-subject MFA verification, global ID signout after password change and explicit partial-success outcome.
- Added ten synthetic test groups and updated recovery instructions. No new dependencies, migrations or releases. CI and live provider checks pending.

## 2026-12-14 · ID-B02 isolated database tests
- Added synthetic PostgreSQL 17 policy harness exercising the existing draft schema; integrated as a separate CI job.
- Enabled structured dependency audit output without weakening high/critical failure gate. No production SQL, dependencies, runtime or authorization-policy changes. CI pending.

## 2026-12-14 · moderate dependency remediation and integration proposal
- Next.js 16.4.1 → 16.4.5, checksum-verified generated lockfile; removed temporary rehearsal. Candidate audit found zero vulnerabilities at reported severities; final CI pending.
- Proposed shared ownership ADR in private Governance. No runtime contract changes or production deployment.

## 2026-12-14 · shared v1 display contracts
- Added SDK contract types, bounded parsers, field allowlisting and server-only Administration transport. Replaced duplicate account display parsing. Added ten test groups; linked existing private workspace SDK with no new external package versions. CI pending. No API producer or production changes.

## 2026-12-14 · identity transport verification
- Extracted testable server transport, added ten test groups, early invalid input rejection and stream cleanup; documented proposed v2 session protocol. No new dependencies or deployed protocol.
