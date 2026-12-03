# Production authentication and Google Drive isolation

## Production authentication mode

The server refuses to start in `NODE_ENV=production` unless `AUTH_MODE=proxy` is explicitly selected. Production does not support the local JSON credential store or unauthenticated mode.

Required environment:
- `NODE_ENV=production`
- `AUTH_MODE=proxy`
- `AUTH_PROXY_SHARED_SECRET`: random secret with at least 32 characters; configure the same secret only in the trusted identity proxy and LYCEUM server.
- `AUTH_PROXY_TRUSTED_IPS`: comma-separated exact IP addresses of the reverse proxy peers as observed by the Node server socket. CIDR ranges are not accepted.

For every protected API request, the trusted reverse proxy must remove any client-supplied `X-Lyceum-*` headers and inject these values after authenticating the browser/user. The `admin`/`member` role must come from a trusted server-side identity-provider/group mapping; never accept a role or user identity supplied directly by the browser. The proxy must also enforce request-size and rate limits before forwarding traffic. LYCEUM authenticates the signed identity headers before reading the request body, then streams the body through an incremental SHA-256 transform into a mode-0600 temporary file with a hard 60 MB limit. It verifies the signed body digest before JSON decoding; the full raw body is not buffered in process memory.
- `X-Lyceum-User-Id`
- `X-Lyceum-User-Email`
- `X-Lyceum-User-Name`
- `X-Lyceum-User-Role` (`admin` or `member`)
- `X-Lyceum-Auth-Timestamp` (Unix epoch milliseconds)
- `X-Lyceum-Auth-Nonce` (unique random hex nonce, at least 16 bytes; never reused)
- `X-Lyceum-Body-SHA256` (lowercase SHA-256 hex digest of the exact raw request body; use SHA-256 of empty bytes for no body)
- `X-Lyceum-Auth-Signature` (lowercase/uppercase hex HMAC-SHA256)

The signature is HMAC-SHA256 using `AUTH_PROXY_SHARED_SECRET` over the UTF-8 canonical string below, with literal newline characters between fields and no trailing newline:

```text
timestamp
nonce
body_sha256
HTTP_METHOD
original_request_url_including_query
user_id
email
name
role
```

The timestamp must be within 60 seconds of server time. The server verifies the socket peer against the exact trusted-IP allowlist and validates the signed identity headers before accepting body bytes. After streaming, it compares the body digest in constant time and consumes each nonce once using an atomic exclusive file create. Nonce replay protection is shared only by processes using the same local filesystem; run a single server instance per shared nonce directory. The reverse proxy must sign the exact raw bytes forwarded to LYCEUM, including the empty-body digest for GET requests. JSON decoding occurs only after the API authentication and body-digest checks. Bodies are limited to 60 MB, and at most 16 body streams are processed concurrently per server process; requests above that concurrency limit receive HTTP 503 with `Retry-After: 1`. The proxy must preserve the public `Host` and `Origin` semantics used by LYCEUM's same-origin checks. Do not expose the Node server directly to untrusted clients; firewall it so only the configured proxy peers can connect.

The following narrowly scoped endpoints remain outside browser identity authentication:
- `GET /api/health`
- `GET /api/ainun/voice/providers` (catalogue only)
- Voice worker heartbeat/claim/renew/complete endpoints, which require their own provisioned worker credential.

All other `/api/*` routes are protected by the default authentication middleware. The API streams request bytes to bounded temporary storage only after authentication, verifies the HMAC/body digest, then parses JSON. Unauthenticated requests are rejected from headers without consuming the request body. The legacy `/api/auth/*` local credential endpoints retain their separate 32 KB JSON parser and are disabled in production proxy mode. Project routes additionally enforce project ownership; admin routes additionally enforce the signed role.

## Google Drive per-user connection

All `/api/google-drive/*` routes are mounted after LYCEUM authentication middleware and require `req.authUser`. OAuth state is bound to the initiating LYCEUM user and persisted server-side for callback continuity. A callback with another user's identity is rejected.

Each user's Google OAuth tokens are encrypted independently with AES-256-GCM. The encryption key is derived from `GOOGLE_TOKEN_ENCRYPTION_KEY` and the LYCEUM user ID; the token filename is derived from a SHA-256 hash of that user ID. Use a high-entropy `GOOGLE_TOKEN_ENCRYPTION_KEY` of at least 32 characters. Status, picker, listing, upload, archive, download, and disconnect operations use only the current user's token.

The former shared token file at `storage/google-drive/token.enc` is intentionally not read, migrated, overwritten, or deleted. Each user must connect Google Drive again. Disconnect removes only the current user's token file.

## Verification

Run:
- `npm run test:production-proxy-auth`
- `npm run test:google-drive-user-isolation`
- `npm run test:voice-http-local-auth`
- `npm run lint`

Production deployment remains blocked until the real reverse proxy is configured with the required signed-header contract and trusted peer IPs, and an operator verifies the network boundary and callback URL.
