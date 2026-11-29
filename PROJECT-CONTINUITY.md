# LYCEUM | IX — Project Continuity Checkpoint

> Last verified: 2026-11-30 03:51 WIB (Asia/Jakarta)
> Purpose: durable handoff for new ChatGPT sessions. Re-check repository state before acting; this document is a checkpoint, not proof that unverified work passed.

## Resume protocol

1. Read this file from the active work branch before continuing.
2. Confirm the current branch and latest commit from GitHub; do not assume the commit listed below is still HEAD.
3. Inspect the named files and current working tree/repository state. A previous session summary is context, not verification.
4. Re-run relevant validators when the required assets exist. Record command, date, result, and commit.
5. Never mark a gate passed without observable evidence. If evidence is absent, keep it **NOT VERIFIED**.
6. Continue the next action below. Do not redo completed work without checking it first.

## Project invariants

- Brand spelling: **LYCEUM | IX**.
- Character production order: **Pak Guru Aidan → Kristoper Asnawi → Asep Sekelekton**.
- Current priority: finish Pak Guru Aidan production before moving to the next character.
- Character artwork style: 2D vector cartoon / flat design, strong black outlines, bright solid colors, subtle shading or soft gradients. Avoid photorealistic or anime-heavy rendering.
- Canonical identity references govern the design; provisional cutouts are not identity authority.
- Character art must not use SVG for master, runtime, fallback, preview replacement, or delivery. Editable master is PSD; runtime is aligned transparent RGBA PNG body-part layers.
- Each exported body-part PNG must share the same canvas size and origin; occluded anatomy must be reconstructed, not guessed.
- Do not create a runtime manifest until all approved artwork, pivots, unique paths, and dependencies are verified.
- No merge to main and no deployment without explicit CEO approval.
- No paid service, subscription, upgrade, or paid API activation without explicit CEO approval.

## FREE-FIRST seven-day experiment

**Window:** 2026-11-30 through 2026-12-06 (inclusive).  
**Upgrade spend target:** Rp0. Do not purchase extra quota or activate paid services.

Operating rules:
- Prefer existing free tools, local processing, open-source software, and current repository tooling.
- Work in small verifiable milestones; save this checkpoint after meaningful progress and before ending a session.
- Record quota blocks and their actual impact. A new chat session does not reset account usage limits.
- Do not infer that Pro would improve artwork quality, code correctness, or QC. Evaluate only measured throughput, waiting time, and actual limits.
- At the end of the seven days, compare completed verified deliverables, time spent, blocked time, and any genuine free-tier constraints before making an upgrade decision.

Suggested experiment schedule (adjust only with evidence):
- Day 1 (Nov 30): audit repo, continuity checkpoint, review source references and current Aidan assets.
- Days 2–3 (Dec 1–2): produce/review high-resolution vector-style Aidan master artwork and plan true layer separation.
- Days 4–5 (Dec 3–4): PSD layer construction, occlusion reconstruction, aligned RGBA exports and measured pivots.
- Day 6 (Dec 5): runtime manifest, PNG-only rig integration, animation and speech-viseme tests if real assets are ready.
- Day 7 (Dec 6): visual and technical QC, 16:9 and 9:16 framing, record actual throughput and decide next experiment.

## Repository and branch audit

- Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
- Working branch found: `ainun/phase-2-integration`
- Branch lookup returned the exact branch name. Re-check branch HEAD at every resume.
- Latest previously identified Aidan engineering commit: `ec5054ef3e91f1473b521b75a3760f1a65937f12`
  - Message: `fix(aidan): normalize runtime asset paths safely`
  - URL: https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/commit/ec5054ef3e91f1473b521b75a3760f1a65937f12
  - Commit metadata and diff were fetched during this audit.
  - This is a verified commit, but do not assume it remains branch HEAD after this checkpoint commit.
- A GitHub branch search found `ainun/phase-2-integration`; no merge or deployment was performed.
- The branch package file was fetched and confirms the script:
  `validate:raster-rig-assets: bun run scripts/validate-raster-rig-assets.ts`
- The asset validator source was fetched and inspected. It requires a runtime manifest and all 24 unique 900×1200 8-bit RGBA PNGs.

## Pak Guru Aidan — verified production status

### Existing planning / engineering artifacts

- `public/assets/characters/pak-guru-aidan/authoring-layer-worksheet.json` exists on the working branch and was fetched successfully.
  - Git blob SHA: `313a0ed6063503499a73ceabff6842ca0362fe50`
  - It specifies 24 planned layers.
  - All 24 entries remain `pending_artwork_separation`.
  - All pivot values and alpha masks are null.
  - All seven acceptance gates are `not_started`.
  - The file explicitly states it is a planning worksheet, not a runtime manifest.
- Prior verified engineering commits in project history/context:
  - `390ee6dfed006cdc561f3523b976f8c803ec76fc` — anatomy segmentation guide JSON.
  - `4b0c9f5a6a1136544cb924d04e0e6f714f325f01` — pointing cutout QA JSON.
  - `d90346def3b3ecc3cac9047548f72bb860a841a4` — pointing pose layering brief.
  - `7d3b81f697102e1e2ed12ed30ba06ae6771aa816` — authoring layer worksheet.
  - `d06b9a9fa021639ebdba47d6b2320bbc54f5cfd6` — raster asset validator.
  - `42ebb60dc2032831c51feb714bebdf3d9ce1c710` — package script registration.
  - `ec5054ef3e91f1473b521b75a3760f1a65937f12` — path normalization fix.
  - Verify each commit and branch ancestry before relying on this historical list in future sessions.

### Artwork and rig state

- A provisional flattened pointing-pose cutout was previously created locally at `/mnt/data/Pak-Guru-Aidan-Pointing-Cutout-Cleaned.png` (900×1200 RGBA). It is a single flattened character image, not independently separated body-part artwork.
- A provisional two-layer PSD draft was previously created locally at `/mnt/data/Pak-Guru-Aidan-Pointing-Cleaned-PSD-Draft.psd`; its two layers are a reference plus flattened character, not a production master.
- A five-zone anatomy segmentation guide exists locally as a guide only; zones are not production alpha masks or independent artwork layers.
- A cutout QA JSON exists locally; it records alpha statistics and explicitly reports `rig_ready:false`.
- These local files are not claimed to be committed repository assets by this checkpoint.
- The current visual candidate has previously been assessed as too detailed / anime-like relative to the required flat 2D vector cartoon standard. It is a provisional pose direction, not an approved final character master.
- The PNG-only raster rig loader and structural validator have been added to the codebase in prior work, but the real runtime art package is incomplete.

### Missing / not verified

- `public/assets/characters/pak-guru-aidan/rig-raster-manifest.json`: fetch returned 404 during this audit; treat as absent on this branch until proven otherwise.
- No production 24-layer editable PSD has been verified.
- No 24 independently usable, non-empty aligned PNG body-part exports have been verified.
- No measured per-layer pivot metadata has been verified.
- No production runtime manifest has been verified.
- No real Aidan rig motion, blink, viseme, or animation parity tests have been verified.
- No approved visual QC against all five locked references, nor 16:9 / 9:16 framing QC, has been verified.
- Latest known commit `ec5054...` combined status returned an empty statuses array. This means **no status checks were reported**, not that CI passed.
- The real-asset validator has not been proven to pass; with the manifest/assets missing, it is expected to fail. Do not report it as passed.

## Next actions (in order)

1. Re-check the working branch HEAD and confirm no unexpected changes.
2. Inspect the five canonical Aidan references already available in project/library context; do not ask the CEO to re-upload them.
3. Create/review a high-resolution Aidan artwork candidate in the approved 2D vector cartoon style. A flattened image is only a visual source candidate, never a rig-ready deliverable.
4. Build a genuine editable PSD with meaningful named layers/groups and reconstructed hidden anatomy.
5. Export all required aligned 900×1200 transparent RGBA PNG parts; inspect each alpha mask for non-empty, independently usable artwork.
6. Measure pivots from the final art; generate the runtime manifest only after exports are verified.
7. Run the raster asset validator, PNG-only rig integration tests, animation/viseme tests, and 16:9 / 9:16 visual QC. Record actual output and logs.
8. Only after Aidan acceptance gates pass, begin Kristoper Asnawi.

## Session log

### 2026-11-30 — continuity system initialization
- Audited branch existence, Aidan authoring worksheet, package scripts, raster asset validator, latest known Aidan commit metadata, and its combined CI status.
- Confirmed the worksheet is planning-only with 24 pending layers and seven unstarted gates.
- Confirmed the runtime manifest fetch returned 404.
- Confirmed latest known commit status endpoint returned no statuses; CI is not certified passed.
- No art generation, PSD production, PNG exports, merge, deployment, or paid service activation is claimed in this checkpoint.
- Next: verify the newly committed checkpoint and continue Aidan artwork work.
