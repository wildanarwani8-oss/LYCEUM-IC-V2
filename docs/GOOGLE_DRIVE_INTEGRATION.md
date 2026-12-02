# LYCEUM | IX — Google Drive integration

## Implementation status

This branch contains the first server-side OAuth and Drive API foundation in `server/googleDrive.ts`, mounted at `/api/google-drive`. The Settings UI includes connect/disconnect, Picker launch, search/retrieve, and a confirmation-gated manual local-file archive action. The app also has a dedicated generated-image auto-archive endpoint and client helper: generated images are uploaded without per-file confirmation into `LYCEUM | IX/Generated Images`, and a dedicated endpoint retrieves that collection. Only PNG, JPEG, WebP, and GIF files up to 15 MB are accepted. This policy applies only to generated project images sent through the app's image-generation pipeline; the generator call site still must invoke `googleDrive.archiveGeneratedImage(blob, filename)` after successful generation. The current app source has no integrated image-generation call site, so automatic archival is not yet end-to-end. Google Cloud OAuth/Picker configuration, persistent secret storage, deployment validation, real OAuth round-trip tests, and CI execution remain pending. Do not describe Drive as connected until OAuth is completed in the deployed app.

## Security model

- OAuth 2.0 authorization-code flow; exact callback URI must match Google Cloud Console.
- Requested scope is only `https://www.googleapis.com/auth/drive.file`. It is intended for files the app creates or files the user explicitly opens with the app; it does not grant broad access to the user's entire Drive.
- Client secret and token-encryption key are server-only environment secrets. Never put them in frontend code, Git, chat, logs, or screenshots.
- Refresh/access tokens are encrypted at rest with AES-256-GCM in `storage/google-drive/token.enc`; the encryption key is supplied separately through `GOOGLE_TOKEN_ENCRYPTION_KEY`.
- OAuth state is random and short-lived (10 minutes) and checked once on callback. For multi-instance deployments, replace the in-memory state map with a shared, short-lived server-side store before scaling horizontally.
- Manual user-selected file uploads still require explicit `confirmed: true`. Generated project images use a separate endpoint that does not ask per-image confirmation, as explicitly authorized by the CEO. That endpoint is limited to image MIME types, 15 MB, and the authenticated Drive session.
- Disconnect removes the local encrypted token file. Also revoke the app's access from the user's Google Account security page when full revocation is desired.
- Drive API calls are server-side. The Picker API key is public by design but must be restricted by HTTP referrer and API.

## Google Cloud setup (one-time; no paid activation required)

1. Create/select a Google Cloud project.
2. Enable **Google Drive API** and **Google Picker API**.
3. Configure OAuth consent screen and add authorized test users while the app is in testing.
4. Create OAuth client ID type **Web application**.
5. Add the exact redirect URI: `https://YOUR_APP_HOST/api/google-drive/auth/callback`.
6. Create a browser API key for Picker and restrict it to the deployed app's HTTP referrers and Google Picker API.
7. Set these variables in the hosting platform's secret manager (never commit real values):
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REDIRECT_URI`
   - `GOOGLE_TOKEN_ENCRYPTION_KEY`
   - `GOOGLE_PICKER_API_KEY`
   - `GOOGLE_CLOUD_PROJECT_NUMBER`
8. Generate the encryption key locally with a cryptographically secure random 32-byte value. Keep a backup in a password manager; losing it makes existing encrypted tokens unreadable.
9. Ensure `storage/google-drive` is on persistent, private storage with restrictive filesystem permissions. Do not use ephemeral disk for production tokens.

## Current server endpoints

- `GET /api/google-drive/status` — configuration/connection state (never returns secrets).
- `GET /api/google-drive/auth/start` — starts OAuth consent.
- `GET /api/google-drive/auth/callback` — exchanges the code and stores encrypted tokens.
- `GET /api/google-drive/picker-config` — returns Picker public config and a short-lived access token only after connection.
- `GET /api/google-drive/files?q=...` — searches visible files.
- `POST /api/google-drive/archive-folder` — finds or creates the `LYCEUM | IX` folder.
- `POST /api/google-drive/upload` — manual uploads, 15 MB limit, require `confirmed: true`.\n- `POST /api/google-drive/archive-generated` — automatic no-confirm upload for generated project images only (PNG/JPEG/WebP/GIF, max 15 MB) into `LYCEUM | IX/Generated Images`.\n- `GET /api/google-drive/generated-images` — lists the generated-image archive for direct retrieval.
- `GET /api/google-drive/download/:fileId` — downloads a file by Drive ID.
- `POST /api/google-drive/disconnect` — removes locally stored credentials.

## Remaining implementation gates

1. Build the Settings connection card and explicit connect/disconnect controls.
2. Add Google Picker using `picker-config`; selected file IDs must be sent to the server and fetched only through the app's granted `drive.file` access.
3. Add folder structure under `LYCEUM | IX` (Projects, Pak Guru Aidan, References, Audio, Video, Documents).
4. Add opt-in auto-archive rules; never upload silently. Show filename, destination, size, and confirmation before upload.
5. Add auto-retrieve search UI and a clear source link; do not copy or overwrite originals.
6. Add tests for OAuth state expiry/replay, token encryption/decryption, missing secrets, upload confirmation, filename validation, and API error handling.
7. Validate deployment redirect URI, persistent encrypted token storage, secret handling, and multi-instance state persistence.

## Free-first and change control

Google Drive API and Picker API are available without a paid subscription for this use case, subject to Google quotas and project policies. No paid plan, billing activation, deployment, or production OAuth connection is authorized by this implementation. No merge to `main` is authorized.
