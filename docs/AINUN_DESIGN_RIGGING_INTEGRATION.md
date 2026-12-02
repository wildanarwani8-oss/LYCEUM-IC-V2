# AINUN Local Design Bridge — Integration Plan

## Current state

The Local Design Bridge is **not implemented, installed, or paired**. The API reports this explicitly. The 30 design/rigging entries in the registry are candidate catalogue entries, not active integrations. No desktop application is launched and no local port or filesystem is probed.

## Target architecture

1. LYCEUM | IX web application requests a narrowly scoped design task.
2. A separately installed local companion runs on the user's own computer.
3. The user explicitly pairs the companion with the web application.
4. The companion exposes only an authenticated loopback interface (127.0.0.1 / ::1); it must not bind to a public network interface.
5. Each task displays the requested application, input files, output path, and actions. The user approves before execution.
6. The companion returns task status and output metadata. It does not silently overwrite source assets.

The browser/server application cannot directly control native desktop applications on the user's computer. A local companion is required for that capability.

## Security requirements before implementation

- Pairing must use a short-lived, high-entropy one-time token and explicit user confirmation.
- Bind only to loopback; reject non-loopback origins and requests.
- Validate Origin/Host and use an explicit allowlist for the LYCEUM application origin.
- Require per-task approval for launching applications, writing files, converting formats, or invoking scripts.
- Keep original/reference assets read-only by default; write outputs to a separate project output directory.
- No arbitrary shell command endpoint, remote command execution, automatic port scanning, credential collection, or background upload.
- Do not store application passwords, API keys, or personal credentials in the bridge.
- Log task metadata without recording private file contents.
- Provide a visible disconnect/revoke-pairing control and safe shutdown.
- Keep paid engines and paid API calls disabled unless the CEO explicitly approves them.

## File-format policy

- **PSD:** preserve layer structure only where the chosen application and test fixture demonstrate reliable round-trip support. Never promise full Photoshop compatibility based only on opening a file. A read-only PSD preflight now validates the PSD v1 header and top-level section boundaries, and enumerates layer-record metadata (count, Pascal names, bounds, blend mode, opacity, channel lengths, and compression) without decoding pixels or modifying files. It enforces the 30,000-pixel-per-side PSD dimension limit. It does **not** decode layer pixels, masks, effects, smart objects, or Unicode layer-name blocks; PSB remains unsupported.
- **CDR:** treat CorelDRAW's native format as application-specific. Do not claim Inkscape or another general vector editor can reliably round-trip CDR files.
- **AI:** prefer a tested Illustrator-native workflow when native editability is required. PDF interchange may be useful for preview/print but can lose Illustrator-specific editability.
- **PNG/JPG/WEBP:** suitable for raster previews and rendered exports; they do not preserve editable layer structures.
- **PDF:** suitable for proofing and interchange, but not a guaranteed editable source.
- **SVG:** not a default interchange target for official LYCEUM | IX reference artwork. The CEO has rejected SVG as a substitute for the official design reference; retain the supplied source format unless a specific approved workflow requires conversion.

Every format workflow must be tested against a copy of an actual project asset before it is marked supported.

## Delivery phases

1. **Contract and status API (current):** expose an honest disconnected/not-implemented state and document the security boundary. PSD v1 header, section-boundary, and read-only layer-record metadata preflight are available for fixture-backed structural inspection; they are not a native editing or round-trip adapter.
2. **Local companion MVP:** Windows-first discovery and installer plan, loopback-only service, pairing/revocation, health check; no file operations initially.
3. **Read-only application discovery:** detect explicitly approved installed applications without launching them or scanning unrelated directories.
4. **Approved task adapters:** one adapter at a time, starting with a narrowly scoped export/preview workflow.
5. **Format validation:** PSD, CDR, and AI test fixtures; verify layers, fonts, colors, dimensions, and round-trip fidelity.
6. **Production readiness:** threat review, regression tests, user-facing consent, logs, and explicit CEO approval before enabling any write-capable adapter.

## Acceptance criteria

- Status remains disconnected until a real companion is installed and explicitly paired.
- The web app never infers that an application is installed from the catalogue.
- No task runs without visible approval.
- Source files remain unchanged unless the user approves a write operation.
- No paid dependency or service is enabled by default.
- No merge to `main` without explicit CEO approval.
