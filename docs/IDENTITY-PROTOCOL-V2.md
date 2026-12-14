# Identity protocol v2 — draft, not a deployed protocol
Status: proposed; dependent on private Governance ADR-ID-001 and owner approval.

## Boundary
V1 display endpoints remain compatible. V2 must not be used until an issuer and each resource server agree supported audience, client identity, scopes and revocation semantics. Do not treat ID tokens or display projections as access tokens. Never mint custom bearer credentials to work around provider constraints.

## Proposed contract
A verified access context contains issuer, immutable subject, explicit audience for one resource server, client identity where supported, environment, scope set, token expiry and provider session reference where supported. The verifier derives these from cryptographically verified provider claims or supported introspection, not request-body values. For sensitive operations require a provider-supported active-session check and appropriate assurance. Missing required claim, wrong issuer/audience/client/environment, expired or revoked session, insufficient scope, or unavailable required validation denies access. Exact claim mapping and TTL are not yet approved.

Proposed scopes (illustrative, not registered): identity.profile.read, identity.memberships.read, identity.registrations.read. These are display read permissions only; product entitlements and resource checks stay local. V2 responses include version, issuer, subject, source, observedAt and bounded pagination; no raw tokens or unnecessary PII.

## Session federation
Each product binds a locally opaque host-only session to the verified issuer/subject and a provider session reference where supported. Central logout/recovery revokes refresh tokens; existing access tokens may survive until expiry. Proposed revocation event: schemaVersion, eventId, eventType, occurredAt, issuer, subject, environment and optional session reference. Membership events include organization reference and authoritative revision. Event delivery must be authenticated, audience-bound, replay protected, idempotent and reconciled; receivers invalidate matching local sessions or cached authorization only, never grant new rights based on an event. Do not expose events publicly. Retention and service identity/signing are pending review. Use existing Infrastructure/API event mechanisms if available, no parallel service.

## Acceptance
Owner review, provider capability inventory, exact claim mapping, approved audience/scope list, measured TTL and revocation SLA; two synthetic users and tenants, wrong audience/client/environment/scope, expired/revoked access, duplicate and out-of-order events, delivery outage/reconciliation, product-local authorization and rollback. No runtime v2 implementation in this round.
