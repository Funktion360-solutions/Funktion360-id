# Backlog · 2026-12-14
Owner for each task: ID product owner (formal assignment pending); integration owners must participate where relevant.
| ID | Priority | Work | Acceptance |
|---|---|---|---|
| ID-B01 | P0 | Reproducible CI baseline | Frozen pnpm install, unit tests, typecheck, build, dependency review on PR; recorded SHA and results |
| ID-B02 | P0 | Private security review and staging inventory | Approved access, provider configuration, RLS policy tests, MFA/recovery/session and privileged endpoint negative tests; no secrets in output |
| ID-B03 | P0 | Integration authority and contracts | ADR with Administration and products; versioned schema and positive/negative contract tests |
| ID-B04 | P0 | SSO pilot acceptance | Two synthetic accounts, dual proof linking, local RLS/RPC/storage preservation, revocation, rollback and staging evidence |
| ID-B05 | P1 | Account navigation and design | Approved tokens; responsive, keyboard and accessibility checks; preserve existing paths |
| ID-B06 | P1 | MFA and recovery lifecycle | Risk-tier policy, step-up, backup/recovery, factor management and audit tests |
| ID-B07 | P1 | Passkeys capability pilot | Provider-supported WebAuthn enrollment, login, removal, recovery, origin and negative tests |
| ID-B08 | P1 | Sessions and devices | List/revoke local and remote sessions, verify revocation timing and product logout |
| ID-B09 | P1 | Organizations and invitations | Single authoritative write path; expiry, replay, role/tenant isolation, last-owner safeguards |
| ID-B10 | P1 | Product registration, consent, client lifecycle | Approved contracts, scope display, grant/revocation, environment-specific clients |
| ID-B11 | P1 | Security audit and privacy workflows | Redacted event trail, retention policy, export/deletion workflow, legal and access review |
| ID-B12 | P2 | Expand product integrations | Separate product acceptance and rollout flags; no sensitive product until approved |
Dependencies: B02/B03 before B04 and risk-sensitive rollout; B01 first. All subsequent changes require review; no production deployment authorized here.

## ID-B01 progress
Workflow and regression cases implemented; pending run verification and review. Resolve any failures before closing B01. B02 follows acceptance.

ID-B01: test/typecheck/build passed, audit failed on cfa8e14 (run 49346558823). Resolve dependency finding with generated lockfile and full rerun; B02 remains next after acceptance.

ID-B01: patched candidate passed rehearsal 49347711104; matching manifest and lockfile committed, normal CI and review pending. Seven moderate findings require risk review in B02; no claim of zero vulnerabilities.

ID-B01 technical checks passed on 0f3fd49 (49348018454). Review/merge outstanding. ID-B02 in progress: staff authorization code and negative tests added; staging integration tests, identity project access, provider configuration, RLS verification, recovery/session review and moderate dependency review remain. Do not mark B02 complete until acceptance evidence exists.

ID-B02 staff gate CI passed on 75deb938. Continue B02 with recovery/session review and isolated policy tests; authorized ID staging access remains a blocker for live checks. Review and merge PR #1 only after applicable gates.

ID-B02 recovery/session increment implemented: selected backup factor, isolated recovery client, global ID signout on password change, local cleanup and partial-success notice. Verify CI, provider-backed recovery and session expiry; remaining B02 work includes isolated RLS tests, moderate audit review, authorized staging access and product session contracts. No global product logout claim.

Recovery increment passed normal CI on 971b4aa (49357191184). Next isolated RLS tests and moderate dependency review; live staging gates remain open.

ID-B02 database increment: isolated RLS CI harness added, with eight scenario groups. Verify new CI, assess moderate findings from structured audit, and obtain dedicated staging access. Draft SQL remains undeployed; no decision on authoritative membership writes or production release.

Eight draft RLS scenario groups passed on fa7aa425 (49357925043). Moderate advisory inventory added; review actual details after new CI. Live staging remains blocked.

B02: assess targeted Next.js 16.4.5 patch in read-only rehearsal; live staging gates remain. B03 draft authority ADR may proceed without runtime integration changes.

B02: 16.4.5 rehearsal passed and exact lockfile committed; verify normal CI. Remaining live provider/staging gates. B03: private ADR-ID-001 proposed; next review authority with owners, implement compatible v1 contract validation/tests and prepare v2 requirements; no migration or rollout until approval.

B03: v1 shared display parsers, SDK subpath export, server transport and ten test groups implemented. Verify CI, owner review and provider-backed positive/negative integration; v2 scopes/session contracts remain proposed. B02 live staging blocked. Preserve existing wire formats and product-local authorization.

B03 v1 SDK parsers passed ten new test groups and normal CI on 6317e6a. Next isolated transport tests and v2 contract design, with authority review and live staging still outstanding.

B03 transport tests implemented, v2 proposal documented. Verify CI, owner review and provider capability/claim mapping; then prepare Vores Kok pilot. B02 staging remains blocked.

B03 transport tests and normal CI passed on 6acb6ea (49383007832). Next provider capability and pilot inventory, v2 owner review and staging. No v2 rollout.
