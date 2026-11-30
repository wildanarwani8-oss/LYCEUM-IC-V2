# AINUN Local Companion (Pairing MVP)

This is a Windows-friendly, dependency-free Node.js 20+ companion skeleton. It binds only to `127.0.0.1`.

## What it does

- Generates a one-time pairing code that expires after five minutes.
- Accepts pairing only from one exact, configured LYCEUM web origin.
- Issues an in-memory access token after successful pairing.
- Supports authenticated status and unpair operations.
- Exposes health state without exposing credentials.

## What it deliberately does NOT do

- Does not read, write, upload, or modify user files.
- Does not inspect installed applications.
- Does not launch Photoshop, CorelDRAW, Illustrator, Blender, or other programs.
- Does not execute shell commands or design tasks.
- Pairing is lost when the process stops; this MVP does not persist secrets.

## Run on Windows

Install Node.js 20 or newer. Open PowerShell in this folder and set the exact origin of the LYCEUM web app:

```powershell
$env:AINUN_ALLOWED_ORIGIN = "http://localhost:5173"
node .\server.mjs
```

Use the actual origin shown in the browser address bar. Do not include a path or trailing slash. For a deployed HTTPS app, use its exact HTTPS origin.

The terminal prints a one-time pairing code. Keep it private. It expires after five minutes. The service listens only at `http://127.0.0.1:43179`.

## Endpoints

- `GET /health` — local health summary.
- `POST /v1/pair` — JSON body `{"code":"..."}`; requires exact allowed Origin.
- `GET /v1/status` — requires `Authorization: Bearer <accessToken>`.
- `POST /v1/unpair` — requires the same bearer token and revokes pairing.

The browser integration is not enabled by this commit. Pairing the companion manually does not connect it to LYCEUM until the web UI's explicit pairing flow is implemented and reviewed.

## Safety boundary

Do not expose this service through LAN, a reverse proxy, a tunnel, or public hosting. Keep it bound to loopback. Do not add file operations or task execution until threat review, user approval UI, output-folder sandboxing, and format-specific tests are implemented.
