# Decision register
| ID | Date | Status | Decision / source |
|---|---|---|---|
| ID-001 | 2026-12-14 | Approved scope | ID is the central identity platform; user brief and shared Governance |
| ID-002 | 2026-12-14 | Existing baseline | Supabase Auth and server-side OIDC client; docs/implementation.md |
| ID-003 | 2026-12-14 | Existing baseline | Preserve product-local identifiers and resource authorization; docs/implementation.md |
| ID-004 | 2026-12-14 | Proposed | Formalize membership authority with Administration; avoid duplicate write paths |
| ID-005 | 2026-12-14 | Proposed | Risk-tiered MFA/passkeys, revocation and recovery model; review with Governance before rollout |
| ID-006 | 2026-12-14 | Proposed | Align design with verified Funktion360 brand assets, retain current UI until review |
| ID-007 | 2026-12-14 | Proposed | Maintain existing provider pending evidence-based federation decision |
Owner: product owner to be confirmed through Governance. Cross-product ADRs must be approved and linked before implementation.

### ID-008 — CI implementation choice, pending review
Node 24, pinned pnpm 11.25.0 and SHA-pinned actions, read-only permissions, no production secrets or deploy steps. Independent high/critical dependency audit; no suppression of failures. CI is distinct from release acceptance.

### ID-009 — dependency remediation (review pending)
Resolve the smallest supported patched framework version in a temporary read-only CI rehearsal. Commit only the registry-generated lockfile and matching manifest after review; remove the rehearsal workflow. Keep the high/critical audit gate unchanged. No deployment until release review.

ID-009 implementation: exact Next.js 16.4.1 chosen as common patched version per observed audit. Rehearsal passed without suppressing findings; seven moderate findings remain for review. Review and final CI required.

### ID-010 — privileged staff identity lookup (implementation choice, review pending)
Enforce provider-verified AAL2 for the same authenticated staff subject, a verified enrolled factor, active staff status and explicit people.read permission before privileged lookup. Deny missing/failed checks. Preserve response contract and general personal-account MFA policy. This is not global MFA enforcement or immediate session revocation. Administration integration acceptance and review required.

### ID-011 — recovery session isolation and revocation (review pending)
Recovery uses request-local publishable-key auth without browser persistence. User explicitly selects primary or registered backup TOTP; no automatic multi-factor guessing and no MFA bypass. Global ID signout is attempted only after successful password change; partial failure is disclosed. Existing access tokens may survive until expiry; product-local sessions require separate contracts. Lost-all-factors recovery remains a reviewed support process, not automatic reset.

### ID-012 — isolated RLS test harness (implementation choice, review pending)
Use a disposable PostgreSQL 17 service in CI, minimal synthetic auth.uid and roles, and the exact existing draft SQL. Fail on denied expected access or permitted forbidden access. No real credentials or hosted data. This does not emulate Supabase Auth, Data API or live grants. No new membership write authority. Keep high/critical audit gate and emit structured audit results for review.

### ID-013 — targeted dependency remediation (review pending)
Next.js 16.4.5 selected as common patched version per observed seven moderate advisories; candidate passed. No suppression or broad upgrade.
### ID-014 — cross-product authority proposal
Private Governance ADR-ID-001 proposes ID for authentication, Administration for operational organization/membership projection, products for resource authorization. Owner review and Favn360 authority reconciliation required; no adoption or new write path yet.

### ID-015 — v1 display contract consolidation (review pending)
Reuse private identity-client workspace subpath for pure typed parsers; existing v1 paths, issuer/subject binding, role/status values and null-vs-empty semantics retained. Reject malformed/duplicate organization and request IDs, retain multiple registrations for same system, allow unknown product system names as display only. Return only allowed fields. Server transport retains trusted origin, no redirects/cache, timeout and bounded body. No entitlement or new membership write authority. Live contract compatibility requires staging review.

### ID-016 — transport testability and proposed v2 boundary (review pending)
Keep server-only wrapper and fixed trusted origin, isolate adapter for synthetic tests, bound response and timeout, reject invalid inputs before fetch. V2 is a proposal only; verified access-token audience/client/scope and session claims must be supported by provider, product authorization stays local.
