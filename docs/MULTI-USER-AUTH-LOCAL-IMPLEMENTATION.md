# LYCEUM Local Multi-User Authentication (Draft)

## Scope

This change adds an opt-in local-development authentication mode. It is not a production identity provider and does not enable Firebase, Cloud Run, paid services, or billing changes.

## Runtime mode

- Non-production defaults to AUTH_MODE=local.
- Production defaults to AUTH_MODE=disabled. Invalid AUTH_MODE values fail startup, and AUTH_MODE=local is explicitly rejected in production. Production must not be exposed as a multi-user service until a separately reviewed production identity and persistent-storage design is approved.
- Set AUTH_MODE=local explicitly to enable the local authentication implementation.
- AUTH_ALLOW_REGISTRATION=true permits local member registration. The first account is always the local administrator; subsequent accounts are members.
- AUTH_SESSION_TTL_DAYS controls session lifetime (1–30 days, default 7).
- AUTH_STORE_PATH can point to an isolated test store. The default store is storage/auth/identity.json.

## Credentials and sessions

Passwords are salted and derived with Node.js scrypt. Raw passwords are never persisted. Sessions use random opaque bearer secrets in HttpOnly, SameSite=Strict cookies; only SHA-256 digests are stored. Session records expire and can be revoked on logout. Cookies use Secure in production mode.

The session-introspection endpoint sends Cache-Control: no-store. Unsafe API methods require a same-origin Origin header. This is a local-development CSRF baseline, not a substitute for a reviewed production CSRF and reverse-proxy configuration.

## Authorization and project isolation

All API routes except authentication, health, and the public voice-provider catalogue require a local session when local mode is enabled. Project subroutes additionally check ownership. Administrators can access all projects; members can access only projects assigned to their user ID. The ownership rule is centralized in a shared authorization helper and covered by member/admin/unauthenticated tests. The AINUN voice-provider catalogue remains intentionally public because it exposes only the free-first provider catalogue and no credentials or job data. The first administrator claims legacy projects that have no owner record. New projects are assigned to their creator.

Ownership metadata and account/session records are stored under the ignored storage directory. Project JSON formats are not modified.

## Limitations requiring review before production

- The local JSON identity store is intended for one local Node process and is not safe for multi-instance or multi-host concurrent writes.
- Local rate limiting is in-memory and resets when the process restarts.
- Local registration is not invitation-based. Keep AUTH_ALLOW_REGISTRATION unset/false after creating the required local accounts if registration should close.
- Administrator management, password reset, email verification, MFA, audit retention, account recovery, and cross-device session management are not included.
- The application media filesystem remains shared on the local host. API access is authenticated and project-scoped, but a future production migration must move media to durable object storage with explicit ownership metadata.
- Production mode remains disabled by default. Do not change this default without an independently reviewed identity provider, persistent database, CSRF strategy, proxy trust policy, rate limiting, and migration plan.

## Local validation

Run bun run test:auth and bun run lint. Then start the app in development mode and verify first-user bootstrap, member registration, logout, expiry, and cross-user project denial. These checks must be run in the target development environment before approval.
