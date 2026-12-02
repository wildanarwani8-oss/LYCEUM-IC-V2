# LYCEUM Local Multi-User Authentication

## Scope and operating boundary

This is an opt-in, local-development authentication layer. It is not a production identity provider and must not be used to expose LYCEUM as a public or multi-instance service. No paid service, billing integration, Firebase project, or deployment is part of this change.

- Development defaults to `AUTH_MODE=local` when `NODE_ENV` is not `production`.
- Production defaults to `AUTH_MODE=disabled`; the local JSON identity store explicitly refuses to start if local mode is selected with `NODE_ENV=production`.
- Invalid `AUTH_MODE` values fail startup instead of silently disabling authentication.
- Set `AUTH_ALLOW_REGISTRATION=true` only on a trusted local development instance when additional local accounts are needed. The first account becomes administrator; later accounts are members.
- Session lifetime is configurable from 1 to 30 days (default 7).
- Identity and project-owner metadata live under ignored `storage/auth/identity.json` unless `AUTH_STORE_PATH` is set.

## Authentication and session controls

- Passwords are stored as salted scrypt-derived hashes; plaintext passwords are not persisted.
- Sessions use 256-bit random opaque tokens in HttpOnly, SameSite=Strict cookies. Only SHA-256 token digests are stored.
- Sessions expire and can be revoked on logout.
- Unsafe API methods require a same-origin Origin header.
- Login and registration attempts are rate-limited in process memory.
- Authentication responses are not cached.

## Authorization and data isolation

- All API routes are protected in local mode except the auth endpoints, health endpoint, and public AINUN voice-provider catalogue.
- Project-specific API routes and AINUN voice-job creation/status enforce administrator-or-owner access.
- Global AINUN status, live benchmark, and regression endpoints are administrator-only because they expose shared job/benchmark data or trigger shared workloads.
- Members can retrieve only voice jobs belonging to projects they own; administrators can inspect all jobs.
- Members see only projects assigned to their user ID. Administrators can see all projects.
- The first administrator claims legacy projects that do not yet have owner metadata.
- New projects are assigned to their creator; deleting a project also removes its owner record.
- User-specific Pak Guru Aidan portrait assets are checked against project ownership.
- Existing project JSON files are not rewritten as part of authentication setup.

## Explicit limitations / production blockers

- JSON storage is single-process local development only. It has no transactional concurrency control and is not safe for multiple server processes, replicas, or multiple hosts.
- Rate limiting is in-memory and resets on process restart; it is not distributed.
- Registration is not invitation-based. Anyone who can reach a trusted development instance while registration is open may create an account. Do not expose this mode to an untrusted network.
- No admin user-management UI, password reset, email verification, MFA, account recovery, or audit-retention workflow is included.
- Shared media storage remains on the local host; production requires durable object storage with explicit ownership controls.
- Production authentication requires a separately reviewed identity provider, durable transactional database, invitation/registration policy, CSRF strategy, reverse-proxy trust policy, distributed rate limiting, migration plan, and security review.

## Validation

Run:

```sh
bun install
bun run lint
bun run test:auth
bun run build
```

Then verify in a local development instance:
1. First account bootstrap and administrator role.
2. Additional account registration and member role.
3. Login, session persistence, logout, and expired-session rejection.
4. Member access to their own project and denial of another member's project.
5. Administrator access to legacy projects and owner assignment.
6. Cross-origin unsafe requests are rejected.
7. Production startup rejects `AUTH_MODE=local`.

A passing unit test or CI build does not establish production readiness.
