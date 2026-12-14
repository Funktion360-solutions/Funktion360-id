# Funktion360 ID · Master PoC v0.1
Date: 2026-12-14. Runtime baseline: 1fb15ce49d0a0148b066ca253ffd460b2f9b7a10. This is a specification and existing-code inventory, not a new working implementation or production acceptance.

## Purpose
One personal identity across approved products, with verified organization affiliations, account self-service and OAuth/OIDC. Organization accounts are represented by personal users with scoped memberships, not shared passwords. Administration owns operational customer/product workflows; products own resource authorization. API owns API access contracts; Infrastructure owns runtime and secret management; Governance owns standards and cross-product decisions.

## Existing demonstration
On isolated staging with synthetic users: signup, verify email, login, enroll TOTP and backup factor, logout/login, edit profile, password recovery, consent for a registered test client, view product registrations and Favn360 membership, link a Vores Kok legacy account with dual proof. Distinguish unavailable integrations from empty results. Existing README records a local pilot, not hosted acceptance.

## Target modules
Personal profile; authentication and step-up; passkeys; recovery; organization context and invitation; roles and scoped claims; product registration display; consent and connected apps; device/session controls; account privacy, export and deletion requests; security activity; client lifecycle; SDK and versioned contracts. No custom identity provider or parallel product registry without ADR. Existing Supabase Auth remains baseline pending capability assessment.

## Acceptance and release
See BACKLOG.md and docs/TESTING.md. Validate issuer, audience, signature, expiry, state, nonce and PKCE; exact callbacks, isolated client/session stores, revocation and tenant isolation. Verify migrations on staging, protect existing IDs, test rollback. Test a registered synthetic client before expanding rollout. No data migration or production changes in this round. OAuth security reference: https://www.rfc-editor.org/rfc/rfc9700.html. Product integration depends on approved federation or reviewed authorization bridge, never on a mapping alone.

## Verification increment ID-B01
Secret-free CI and additional regression cases for authorization, MFA and recovery boundaries. Acceptance requires observed successful jobs; staging demonstration and live RLS checks remain separate.

ID-B01 verification: baseline functional CI passed; dependency gate remains blocked pending patched framework acceptance. No staging acceptance or rollout.

Framework remediation candidate passed rehearsal 49347711104; normal CI on final manifest/lockfile and release review remain required. No functional scope change.

## ID-B02 security increment
Staff identity lookup requires verified AAL2, subject binding, enrolled verified factor, active staff and explicit permission. Automated negative tests exercise the authorization gate. Provider-backed staging tests and tenant isolation remain acceptance requirements. Existing personal-account MFA behavior unchanged.

ID-B02 recovery increment: explicit backup TOTP, isolated request-local recovery, global ID refresh-token signout after successful reset and explicit partial-success handling. Provider-backed staging verification, revocation latency and product logout remain open.

ID-B02 database increment: disposable PostgreSQL CI exercises draft profile ownership, membership/organization isolation, mutation restrictions and membership suspension. This is not a deployed schema or a proof of provider-backed isolation.

B02 dependency remediation candidate 16.4.5 passed; final CI pending. B03 proposes separate identity, operational membership and product authorization ownership, v1 compatibility and reviewed v2 contracts, session revocation boundaries, pilot acceptance. No runtime contract adoption.

B03 v1 shared SDK parsers and server-only Administration transport are implemented in ID; strict wire validation and display projections, no entitlement semantics. Existing producer unchanged. Synthetic CI pending and staging/owner review remain.

B03 transport increment: isolated network adapter tests and draft v2 identity/session specification. Existing v1 contract and authorization boundaries preserved. Runtime v2 not implemented.
