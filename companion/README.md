# AINUN Local Companion (Pairing MVP)

Windows-friendly, dependency-free Node.js 20+ companion. It binds only to `127.0.0.1`.

## What it does

- Generates a one-time pairing code with a five-minute expiry.
- Accepts pairing only from the exact configured LYCEUM web origin.
- Issues an in-memory access token after successful pairing.
- Supports authenticated status and unpair operations.
- Handles browser Private Network Access preflight only for the allowlisted origin.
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

Use the actual origin shown in the browser address bar. Include only scheme, host, and port—no path or trailing slash. For a deployed HTTPS app, use its exact HTTPS origin.

The terminal prints a one-time pairing code. Keep it private. It expires after five minutes. The service listens only at `http://127.0.0.1:43179`.

## Pair from LYCEUM

1. Keep the companion terminal running.
2. Open the AINUN Design & Rigging panel in the same browser.
3. Press **Periksa koneksi**. The panel does not contact the local companion automatically when it loads.
4. If the browser asks for Local Network Access, allow the request only for the LYCEUM app you trust.
5. Paste the one-time code from the terminal into the Local Design Bridge pairing field.
6. Press **Pair perangkat**. The panel verifies the companion and shows the connected state.

The access token is held in the current browser tab session. If the tab session is lost while the companion remains paired, restart the companion to clear the old in-memory pairing and generate a fresh code.

## Endpoints

- `GET /health` — local health summary.
- `POST /v1/pair` — JSON body `{"code":"..."}`; requires exact allowlisted Origin.
- `GET /v1/status` — requires `Authorization: Bearer <accessToken>`.
- `POST /v1/unpair` — requires the same bearer token and revokes pairing.

## Safety boundary

Do not expose this service through LAN, a reverse proxy, a tunnel, or public hosting. Keep it bound to loopback. This MVP has no file operations or task execution. Do not add those capabilities until threat review, visible per-task approval, output-folder sandboxing, and format-specific tests are implemented.


## Start with the Windows helper

For a guided startup, open PowerShell in this folder and run:

```powershell
.\start-windows.ps1
```

The helper asks for the exact LYCEUM browser origin, validates the origin format, checks that Node.js 20+ is available, and starts the companion. It does not install software, change execution policy, or grant file/application access. You can also pass the origin explicitly:

```powershell
.\start-windows.ps1 -AllowedOrigin "http://localhost:5173"
```
