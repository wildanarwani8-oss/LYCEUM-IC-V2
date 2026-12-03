# LYCEUM | IX — Project Continuity Checkpoint

> Last verified: 2026-11-30 (Asia/Jakarta)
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


## Continuous Production System — permanent operating standard

**Status:** Adopted by CEO on 2026-11-30. This section is a standing project rule, not a temporary suggestion.

### 1. Source of truth and continuity

- GitHub repository state on the active approved work branch is the durable source of truth for project code, specifications, decisions, and verified deliverables.
- Chat sessions are coordination workspaces, not the sole storage location for project knowledge or assets.
- At the start of every resumed session, read this checkpoint from the repository, verify the exact branch and HEAD SHA, inspect relevant files, and reconcile this document against actual repository state before making changes.
- Never assume a prior chat summary, remembered SHA, local temporary file, or generated preview is current or committed.
- If a session ends unexpectedly, resume from this checkpoint and the latest verified commit. Do not restart completed work or claim uncommitted local work survived.
- Keep canonical references and project decisions discoverable; do not ask the CEO to re-upload materials already available in the project/library context.

### 2. Image-generation quota and tool availability

- Image-generation quota exhaustion blocks only tasks that require image generation; it does not pause the entire project.
- When image generation is unavailable, continue with non-image work: repository audits, specifications, layer plans, manifests/schema design, code, validators, documentation, test preparation, reference review, and QC planning.
- Record each quota block with the date, affected task, actual impact, and next available action when known. Do not invent a reset time or promise that a new chat restores quota.
- A new chat session does **not** imply that account-level image quota or usage limits reset.
- Resume image generation only when the tool is available again. Until then, preserve the intended art brief and continue productive non-image tasks.
- Treat each generated flattened image as a visual candidate only unless the output itself demonstrably contains the required editable/layered production structure. Image generation alone does not establish a PSD, separated transparent PNG layers, measured pivots, or rig readiness.
- If an image tool or another service is unavailable, do not substitute an unapproved paid service or claim an output was created.

### 3. FREE-FIRST and spending controls

- Default operating mode is **FREE-FIRST**: prefer currently available free capabilities, local workflows, and open-source tools.
- Upgrade spend target remains **Rp0** unless the CEO explicitly changes it.
- No paid subscription, quota purchase, API usage, hosted service, or other charge may be activated without explicit prior CEO approval.
- Never pressure the CEO to upgrade based on assumptions. If a paid option is ever considered, state the concrete limitation, free alternatives, cost, and measurable expected benefit first; wait for explicit approval.
- Do not infer that a paid plan guarantees better correctness, artwork quality, or successful QC.
- Maintain the seven-day experiment window and evaluation criteria already recorded above; report observed throughput and actual blocked time rather than speculation.

### 4. Checkpoint and evidence obligations

- Update this file after every meaningful milestone, material decision, newly verified artifact, test result, blocker, or change to the next action plan.
- Before ending or handing off a substantial work session, write a concise session log entry with date, branch, commit, changed paths, verification performed, results, and remaining blockers.
- Record exact commit SHA and canonical GitHub links for committed deliverables. For tests, record the actual command and outcome.
- Distinguish clearly between **PLANNED**, **IN PROGRESS**, **LOCAL / UNCOMMITTED**, **COMMITTED**, **VERIFIED**, **NOT VERIFIED**, and **BLOCKED**.
- Never call CI passed when no checks were reported; an empty status list means no status checks were reported.
- Never describe provisional artwork, mockups, guides, flattened cutouts, or draft PSDs as production-ready or rig-ready.
- If no meaningful change has occurred, do not create a misleading progress entry or a documentation-only commit merely to simulate activity.

### 5. Approval boundaries

- Work only on the approved working branch unless the CEO explicitly authorizes a different branch.
- No merge to the default branch, no deployment, no release, and no paid activation without explicit CEO approval.
- Do not rewrite branch history or force-push as part of ordinary continuity work.
- Keep all production claims tied to retrievable repository evidence or inspected artifacts.

### 6. Session recovery command

For a fresh chat, the CEO can use:

> AINUN, lanjutkan proyek LYCEUM | IX dari repository GitHub dan PROJECT-CONTINUITY.md. Audit branch, HEAD, checkpoint, dan file terkait terlebih dahulu. Jangan mengulang pekerjaan yang sudah selesai. Lanjutkan dari milestone terakhir yang benar-benar terverifikasi. Terapkan Continuous Production System dan FREE-FIRST. Jika kuota gambar tidak tersedia, kerjakan tugas non-gambar yang paling berguna. Jangan merge, deploy, atau mengaktifkan layanan berbayar tanpa persetujuanku.

### 2026-11-30 — Continuous Production System adoption

- CEO approved this system as the permanent operating standard for LYCEUM | IX.
- Audited branch `ainun/phase-2-integration`; branch HEAD before this update was `9ddd50c8da5b7cc7f3c3a9d878e607173d627618`.
- Re-fetched `PROJECT-CONTINUITY.md` from the target branch; existing blob SHA was `1539dcb8d091e2fba8cfd78df983322704663367`.
- Fetched metadata for the audited HEAD commit. Its combined status endpoint returned an empty statuses array; CI is therefore not certified passed.
- Added durable rules for session recovery, image-quota handling, FREE-FIRST/spending controls, checkpoint/evidence duties, and approval boundaries.
- No application code, artwork, PSD, PNG layer assets, runtime manifest, merge, deployment, or paid service was changed or claimed in this checkpoint update.


### 7. One-word resume command — “Lanjut”

- The CEO may resume this project in this or a completely new ChatGPT conversation by sending only **Lanjut** (case-insensitive).
- Interpret that one-word message as an instruction to resume **LYCEUM | IX** from this repository and this checkpoint; do not ask what project or what “Lanjut” means.
- On receipt, first re-fetch this checkpoint and audit the active work branch, current HEAD, and relevant repository files. Reconcile against actual GitHub state before acting.
- Then continue the highest-priority next action recorded here, without asking the CEO to repeat decisions, references, constraints, or completed work already documented and available.
- Preserve FREE-FIRST, Rp0 target, all project invariants, and approval boundaries. Never merge, deploy, release, or activate paid services without explicit CEO approval.
- If image generation is needed, attempt it only when the task warrants it and the tool is available. Do not claim to know the account quota or reset time without direct evidence. If image generation is blocked, continue the most useful non-image task and record the blocker.
- After meaningful progress, update this checkpoint and verify the resulting commit and file state. A “Lanjut” message is a resume trigger, not permission to bypass verification or approval gates.

### 2026-11-30 — one-word resume command adopted

- CEO explicitly confirmed that the single word **“Lanjut”** must resume LYCEUM | IX even in a new conversation.
- The same convention is represented by the **Lanjutkan** continuation button in project progress reports. The button submits the resume command through the conversation.
- This rule is now part of the repository continuity checkpoint; future sessions must read and follow it.


### 2026-11-30 — PNG integrity validator audit and handoff

- Re-fetched branch `ainun/phase-2-integration`; verified current HEAD is `8e772463fd5278f142da0349fc4017481b9603e0` (`test(aidan): validate PNG integrity and visible alpha`), parent `95643a2d94fb50e23855e4901d4e1aa3ad3be061`.
- Inspected `scripts/validate-raster-rig-assets.ts` at blob `0f882c4f0e989b0fdcb7fc17c6113cc4ced5c4b7`. It now checks PNG signature, per-chunk CRC, IHDR format/dimensions, consecutive IDAT chunks, IEND/trailing bytes, zlib decompression size, PNG scanline filters 0–4, and at least one nontransparent alpha pixel per layer.
- Inspected `scripts/validate-raster-rig.ts` at blob `7ce7e14827f85302328cd466be92b8f9ad35c05d`; manifest tests include missing/invalid layers, paths, pivots, duplicate paths/orders/dependencies, self-dependency, and dependency cycles.
- Confirmed `package.json` registers `validate:raster-rig-assets` as `bun run scripts/validate-raster-rig-assets.ts`.
- Inspected the recursive Git tree at commit `8e772463...`: the Aidan directory contains planning/specification files only; no `rig-raster-manifest.json` and no runtime PNG layer files are present. Direct manifest fetch also returned 404.
- Combined commit status returned an empty `statuses` array. No CI result is reported; this is not a pass.
- No local test command was run in this audit. The asset validator cannot complete against this branch until the runtime manifest and all 24 PNG exports exist.
- Remaining validator hardening opportunity: add isolated fixture tests for valid PNGs and malformed CRC/IDAT/filter/transparent-alpha cases; the current script validates production files directly and has no dedicated PNG fixture test suite.
- No artwork, PSD, PNG exports, runtime manifest, merge, deployment, release, or paid service activation was created or claimed.
- Next: add focused PNG parser fixtures or equivalent testable validation coverage, then re-check the worksheet/runtime compositing-order discrepancy before any manifest is authored. Keep all production acceptance gates NOT VERIFIED until real assets are inspected.


### 2026-11-30 — Aidan facial compositing order correction

- Re-verified branch `ainun/phase-2-integration`; the prior checkpoint HEAD was still current before this work.
- Compared `src/animation/pakGuruAidanRasterRig.ts` with the worksheet and the pointing-pose layering brief.
- Found a concrete order discrepancy: runtime layer order placed `facial-hair` before `mouth`, while the authoring worksheet assigns mouth rank 23 and facial-hair rank 24, and the layering brief specifies mouth below moustache/facial hair where they overlap.
- Corrected the runtime order to `mouth` then `facial-hair` in commit `1b378ea8b02bdd1a8bea5f3c934a6fd19cc2da7b`.
- Added a regression assertion to `scripts/validate-raster-rig.ts` enforcing that mouth precedes facial hair in commit `9beb44c6465411cc2810a1b8ab7141ceb216a123`.
- Re-fetched both changed files from GitHub and verified the corrected sequence and assertion are present.
- GitHub Actions run `46311994272` for HEAD `9beb44c6465411cc2810a1b8ab7141ceb216a123` was queued at the time of this checkpoint update; do not claim it passed until its completed result is fetched.
- No local Bun test command was run in this session.
- Runtime manifest and all 24 approved 900x1200 RGBA PNG layers remain absent; the PNG production-asset validator is therefore not yet executable against real Aidan assets.
- No PSD master, final artwork, measured pivots, production manifest, merge, deployment, release, or paid activation is claimed.
- Next: poll the current Actions run; then harden PNG validator with isolated generated fixtures (valid PNG, bad CRC, corrupt/truncated IDAT, invalid filter, fully transparent alpha) without adding dummy production artwork. Keep the mouth/facial-hair correction unless visual QC with approved final artwork demonstrates a different overlap is required.


### 2026-11-30 — PNG validator fixture suite and CI integration

- Re-fetched the branch and checkpoint before continuing. Starting HEAD was `f84dfc4664a6512ed2937182ee906603728f3fd2`; current branch remains `ainun/phase-2-integration`.
- Extracted the production PNG integrity parser into `src/animation/pngIntegrity.ts` so the same validation logic can be exercised independently of the not-yet-created production artwork.
- Updated `scripts/validate-raster-rig-assets.ts` to import the shared parser while retaining manifest checks, path containment, unique source-path checks, and per-layer production validation.
- Added `scripts/test-png-integrity.ts` with six generated fixture scenarios: valid 900x1200 RGBA PNG, CRC mismatch, truncated IDAT/chunk data, corrupted compressed IDAT stream, unsupported scanline filter, and fully transparent alpha.
- Registered `test:png-integrity` in `package.json` and added a dedicated **PNG integrity fixture tests** step to `.github/workflows/ci.yml`.
- Intermediate refactor commits `39f7b5d`, `294edbc`, `ef6578d`, and `844a01c` failed TypeScript validation while imports/path tracking were being corrected. The final cleanup commit `13a0ba8` passed TypeScript validation. These intermediate failures are retained in history and were not reported as successes.
- GitHub Actions run `46312302821` for commit `b9b6fdda327686aa6659a17d2461c762477a3cf4` showed TypeScript validation, all six PNG fixture tests, all existing validation steps, and production build completed successfully. At checkpoint time the overall job was still finishing post-job cleanup; fetch the final run conclusion before claiming the workflow itself completed successfully.
- The fixture suite tests the parser with generated test buffers; it does not replace verification against real Aidan artwork.
- Runtime manifest and all 24 approved 900x1200 RGBA PNG layers remain absent. The production asset-integrity gate therefore remains NOT VERIFIED.
- No PSD master, final artwork, measured pivots, production manifest, merge, deployment, release, or paid activation was created or claimed.
- Next: verify the latest workflow run's final conclusion, then proceed with real art separation and 24-layer export readiness. Do not author the production manifest until approved aligned PNGs and measured pivots exist.



### 2026-11-30 — PNG parser hardening, rig-order sync, and artwork source audit

- Verified checkpoint commit `447536583951b16dffab053a824da80e05794588`: workflow run `46312350103` completed with conclusion `success`; all job steps, including TypeScript, PNG fixture tests, existing validators, and production build, passed.
- Hardened `src/animation/pngIntegrity.ts` to reject invalid chunk names, unsupported critical PNG chunks, and duplicate IHDR chunks, in addition to the existing CRC, dimensions, IDAT ordering, IEND, decompression, filter, and alpha checks.
- Corrected the fixture suite so the truncated-IDAT case truncates inside the IDAT payload (rather than merely removing IEND), added an unsupported-critical-chunk case, and fixed the CRC fixture to mutate an actual CRC byte. Seven scenarios now run: valid PNG, bad CRC, truncated IDAT payload, unsupported critical chunk, corrupt compressed IDAT, invalid scanline filter, and fully transparent alpha.
- CI run `46334680979` for intermediate commit `826ceb6` failed in the PNG fixture step because the old CRC test mutated the final IEND type byte; the new chunk-name validator correctly rejected that invalid type before CRC validation. This was a test-fixture defect, not a production parser regression. The fixture now corrupts the final CRC byte instead.
- CI run `46334716771` for commit `59dc506bac13fb0da6bf551739007251c0f063a3` completed with conclusion `success`; all validation steps and production build passed.
- Audited the four PSD files currently present in the user's Library by parsing their PSD layer records. Each contains exactly one layer record. The file named `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd` is not a two-layer file; none of the four is the final editable multi-layer master. Corrected the asset README to avoid claiming a two-layer PSD exists.
- Audited the Library's cleaned pointing cutout PNG against `pointing-cutout-qa.json`: 900×1200 RGBA; 841,831 transparent, 134,682 opaque, and 103,487 partially transparent pixels; SHA-256 matches the QA record; nontransparent bounds are (234,40)–(666,1160). It remains a flattened whole-character review image and is not a production rig layer.
- Compared `rig-spec.json` against `PAK_GURU_AIDAN_LAYER_ORDER`. The planning spec had multiple stack-order differences, including facial hair above mouth. Updated `renderStackBackToFront` to exactly match runtime order and added a regression assertion in `scripts/validate-raster-rig.ts` so future drift fails CI.
- CI run `46334783618` for commit `ef35ed754e2bcfa8a7f8bb21db9943877a12d851` completed with conclusion `success`, including the new rig-spec/runtime order assertion.
- Follow-up documentation commit `96a5aaa23c88eeed797ac2ed47b4ac9d5cc15d4e` corrects the PSD/cutout audit status in the asset README; this continuity entry was committed in `80d3179170d2e0075e813d5d6b5fb781e6ba3320`. GitHub Actions run `46334966780` for that checkpoint commit completed with conclusion `success`, including every validator and production build.
- Added further regression checks in `scripts/validate-raster-rig.ts` requiring the authoring worksheet (sorted by `proposed_stack_rank`) and pointing-pose brief to match the runtime's 24-layer order exactly. Commit `e3505a47c23ca1c96ff967c82e0e8599a7ebd7a1`; CI run `46335065805` completed with conclusion `success`, including TypeScript, PNG fixtures, all project validators, and production build.
- The provisional PNG and PSD files remain Library artifacts and are not stored in the Git repository. No 24 independent production PNGs, final editable PSD master, measured pivots, or `rig-raster-manifest.json` exist. Production asset integrity remains NOT VERIFIED.
- No SVG character artwork, merge, deployment, release, or paid activation was created or claimed.
- Next: complete the documentation checkpoint and verify its CI. Then the actual art-production gate is to build a real editable PSD with 24 meaningful body-part layers and reconstructed occlusion from the locked canonical model sheet; export aligned transparent RGBA PNGs, measure pivots, create the manifest only after QC, and then integrate the rig. Do not fabricate missing art or placeholder layer files.


### 2026-11-30 — Pak Guru Aidan source-artwork audit and PSD master gate

- Resumed from verified HEAD `5c852e6ff45e35a9ac4687b562c80613d61f1294`; the CI run for that commit was `46335100558`, completed/success.
- Re-opened the canonical Library source `Lembar Karakter Kelas Santai(2).png` (1536×1024 RGBA) and the Stage 2A Reference QC package. The canonical sheet remains the identity authority; the Stage 2A package contributes face, expression, gesture and turnaround reference crops only.
- Extracted `Pak-Guru-Aidan-Stage-2A-Reference-QC.zip` and inspected the actual PSD binary header/layer-info section. The included `Pak-Guru-Aidan-Working-Master.psd` is 1536×1024 RGB/8-bit and contains exactly **one** layer record. This contradicts the bundled `PRODUCTION-STATUS.md` description of two separate layers. The binary was treated as authoritative; it is not an editable character master.
- Recorded hashes, dimensions, binary layer count, discrepancy and remaining gates in `public/assets/characters/pak-guru-aidan/source-artwork-audit.json`; corrected the asset README to make the PSD status explicit.
- The canonical model sheet is a composite reference, not source-separated art. The available 900×1200 pointing cutout is flattened and provisional; the reference turnaround crop is too small/soft to serve as final-resolution character artwork. No 24-part separation, hidden-anatomy reconstruction, measured pivots, production PNG pack or runtime manifest can honestly be produced from these files by simple extraction.
- Existing 24-part worksheet and layering brief are internally aligned with runtime draw order; they specify the art tasks and overlap requirements but are planning documents only.
- No PSD was fabricated from flattened artwork, no guessed anatomy or pivots were inserted, and no runtime assets were replaced. The next valid production step requires creating/reconstructing the high-resolution neutral/front character artwork against the locked references, then authoring the 24 real editable layers and exporting aligned PNGs after visual QC.


### 2026-11-30 — PSD master authoring contract prepared

- Re-verified branch `ainun/phase-2-integration` and prior HEAD `05045fcadb7779d61556e94959c146a691520d0b` before changes.
- Re-read the 24-entry authoring worksheet and pointing-pose layering brief. Confirmed all 24 worksheet entries remain `pending_artwork_separation`; all pivots and alpha-mask references remain null. The character-pack manifest path queried during this pass returned 404; no such manifest is claimed present.
- Added `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`: exact 24 content-layer contract, five PSD folder groups, mutually exclusive hand variants, occlusion rules, proposed 1800×2400 PSD / 900×1200 runtime export relationship, pivot measurement rules, and evidence-based QC gates. Status is explicitly preparation-only; no artwork or PSD was generated.
- Added the authoring-spec reference and its provisional canvas qualification to the asset README.
- Commit: `affaee7166e45b35204d165929e41c207265f388` — https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/commit/affaee7166e45b35204d165929e41c207265f388
- Verified the new file by fetching it back from GitHub: 24 entries, 5 groups, 2 hand-variant visibility sets, export target 24 PNGs. Branch HEAD confirmed at this commit.
- CI run `46336780839` was observed in progress immediately after commit; do not report it as passed until a completed success conclusion is observed. Combined commit status endpoint returned an empty statuses array at that moment.
- Production status remains **NOT VERIFIED**: no approved high-resolution full-body master, editable 24-layer PSD, 24 independent PNG exports, reconstructed occlusion, measured pivots, or runtime manifest. No image generation was attempted in this session. No merge, deployment, release, or paid activation occurred.
- Next: finish the approved high-resolution master artwork when image generation is available, then build the real 24-layer PSD and verify its binary layer records before PNG export and pivot measurement.


### 2026-11-30 — PSD authoring contract automated preflight

- Rechecked latest branch HEAD and CI before continuing: HEAD `1c6c064f310da490421a4b54af12bf7181b7ea37`; CI run `46336837975` completed with conclusion `success`.
- Added `scripts/validate-aidan-psd-authoring-spec.ts`. It cross-checks all 24 PSD authoring entries against the runtime draw order, worksheet order, rig blueprint draw order, and pointing-pose brief; checks contiguous ranks, stable layer names/export filenames, five non-overlapping PSD folders, mutually exclusive hand-pose sets, canvas/export contract, and the prohibition on guessed pivots or fabricated masks.
- Registered `validate:aidan-psd-spec` in `package.json` and added it to CI. This validator checks planning consistency only; it does not inspect or certify a PSD binary or artwork.
- Corrected README: `character-pack-manifest.json` is not present in the repository directory at this checkpoint; the canonical model sheet hash/identity role is recorded in `source-artwork-audit.json`. Also clarified that numeric pivots in draft `rig-spec.json` are provisional blueprint values and must not be copied into production manifest.
- PSD technical basis checked against Adobe's Photoshop File Formats specification: PSD structure includes a Layer and Mask Information section with a layer-info count and per-layer records. A true PSD acceptance check must inspect binary layer records and named layer/group structure, not infer editability from filenames or README descriptions. Reference: https://www.adobe.com/devnet-apps/photoshop/fileformatashtml/.
- No image/artwork generation, PSD fabrication, PNG export, pivot assignment, manifest creation, merge, deployment, release, or paid activation occurred.
- Next: observe the CI result for the new validator, fix any contract drift it exposes, then prepare a binary PSD acceptance checklist/parser only when a real PSD source is available. Production remains **NOT VERIFIED** until real 24-layer artwork and exports pass QC.


### 2026-11-30 — Voice WAV parser hardening and benchmark-audio fail-closed guard

- Resumed from PR #11 head `d34b6da4c7d5f70e5a1c092a20c99e0da2db5913`; re-fetched PR metadata, the continuity checkpoint, server routes, local-auth middleware, and voice orchestrator implementation before editing.
- Confirmed workflow runs `46464810165` and `46464841997` both completed with conclusion `success`.
- Extended `isValidWavContainer` to require the RIFF-declared file size to equal the complete byte length and to reject any incomplete/trailing bytes inside the RIFF chunk sequence. Commit: `b465641a3c9c385a75939adb11b5d8045cd770fb`.
- Added malformed fixtures for missing `fmt ` chunk, missing `data` chunk, incomplete chunk header, and unexplained trailing bytes. Commit: `b65ccbb4d30b80ac24b7741247d2011118c1ef1e`. CI run `46466351448` completed successfully for this head.
- Security review: `AUTH_MODE` defaults to `disabled` in production; when disabled, `localAuthMiddleware` intentionally bypasses session checks. The orchestration status endpoint is explicitly designed to expose sanitized metadata without a session. However, benchmark audio was not safe to expose in this mode. Added a fail-closed `503` response for benchmark audio whenever local authentication is disabled; when local authentication is enabled, the existing middleware still requires a valid user session. Commit: `a568f76dda28ecc2fe747bb80f3f0e34800f7acc`.
- CI run `46466469515` for `a568f76...` completed with conclusion `success`; all steps passed, including TypeScript, local-auth tests, voice orchestration regressions, all validators, and production build. A subsequent checkpoint-only commit is being verified separately.
- Current branch: `ainun/voice-orchestrator-tests`; PR #11 remains open and Draft, base `ainun/voice-intelligence-auth-reconcile`. No merge, deployment, release, paid API, live worker, or cloud benchmark was performed.
- Remaining: verify CI run `46466469515`; add HTTP-level integration tests for session-protected audio and token-protected worker endpoints; design per-node credentials before implementation. Shared worker token remains limited to trusted local workers. JSON state remains single-process only. WAV container checks are structural and do not replace full codec/PCM validation.


### 2026-11-30 — Fail-closed guards for benchmark administration

- Re-fetched PR #11, branch head, server route definitions, local-auth middleware, package scripts, and existing auth test harness before continuing.
- Found that `requireLocalRole('admin')` intentionally becomes a no-op when `AUTH_MODE=disabled`. Because production defaults to disabled, the benchmark CSV export and benchmark-result POST routes would otherwise be reachable without an authenticated admin. This is separate from the sanitized read-only benchmark/status endpoints.
- Added explicit fail-closed `503` responses to benchmark CSV export and benchmark-result writes whenever local authentication is disabled. Existing admin-role middleware still applies when local authentication is enabled.
- Commit: `e98b12a6ee5345ea16dea11a9c1fec42831ea2d3`.
- CI run `46467126113` was in progress at checkpoint time (dependency installation); do not claim pass until fetched again.
- HTTP-level route tests remain an explicit gap. Current server startup is coupled to Vite/storage initialization and fixed port, so do not claim integration coverage; next step is to extract an app factory or route-registration module with injectable config/storage, then test disabled/local-auth behavior without launching production services.
- PR #11 remains Draft/open; no merge, deployment, release, paid service, or cloud benchmark.


### 2026-11-30 — Benchmark privacy and public status redaction

- Revalidated current PR #11 and inspected `server.ts`, `server/localAuth.ts`, `server/voiceBenchmark.ts`, and `server/voiceOrchestrator.ts`.
- Clarification: when `AUTH_MODE=local`, the global API middleware requires a valid user session for benchmark list, orchestration status, audio, and admin routes (worker routes are separately token-authenticated). When `AUTH_MODE=disabled`, those session checks are bypassed, so each sensitive route must explicitly fail closed.
- Found `GET /api/ainun/voice/benchmarks` returned benchmark sample labels, evaluator notes, scores and latency when auth was disabled. Added explicit 503 fail-closed guard, in addition to existing guards for audio, CSV export and benchmark writes. Commit: `c7f33a098c28906d32be9b18297111bb3a94e8bb`.
- Found public orchestration status projected raw worker error strings. Redacted them to the generic `Worker reported failure.` state to prevent arbitrary local runtime details from leaking. Commit: `862a2cbc7cddb099aff2afcb1ab54d0a44cfea47`.
- Added a regression assertion that public status does not expose the original worker error. Commit: `53e8c0f69d0924580de60fe4ed9d91ae888fa8d6`.
- CI runs for commits `c7f33a0...` and `862a2cb...` were in progress at checkpoint time; the test commit CI run had not yet appeared in the latest poll. Do not claim these changes passed until final CI conclusions are fetched.
- HTTP-level integration tests remain outstanding. Worker authentication still uses one shared token; any holder can assert a node ID, so per-node identity/credential binding is a required security design before exposing workers beyond a trusted local environment.
- PR #11 remains open and Draft; latest fetched mergeable state before these commits was true. Re-fetch PR state after CI. No merge, deployment, release, paid service, live worker, or cloud benchmark.


### 2026-11-30 — Express app factory and HTTP integration coverage

- Extracted the Express route construction into exported `createApp({ attachFrontend? })`. The production/development startup path still calls the factory with `attachFrontend: true`, then listens on the existing port 3000. Importing the module from tests no longer starts a server; direct CLI execution remains guarded by the entrypoint check.
- Added ephemeral-loopback HTTP tests with isolated temporary working directories:
  - `scripts/test-voice-http-disabled.ts`: confirms benchmark list/export/write/audio endpoints fail closed with HTTP 503 when local auth is disabled; worker routes return 503 without a configured token, 401 for an invalid token, and accept a valid token; checks worker queue creation and intentionally public sanitized operational status.
  - `scripts/test-voice-http-local-auth.ts`: confirms benchmark and operational status routes return 401 without a browser session; verifies login cookie, authenticated benchmark/status reads and admin CSV export; confirms worker endpoints remain separately token-gated.
- Added package scripts `test:voice-http-disabled` and `test:voice-http-local-auth`, and CI steps for both.
- Full CI run `46468063786` on commit `5447c1c23fa84cc91ac448d8914d8f8d6d44c681` completed with conclusion `success`; TypeScript, auth, audio, orchestrator, both HTTP suites, all existing validators, and production build passed.
- Early test commits `6cbfa39...` and `6920a27...` failed TypeScript due to an invalid test server type declaration; corrected in `2e62e45...`. The final CI run includes the corrected files and passed all steps.
- Security design before replacing shared worker token: admin-authenticated node provisioning should issue a high-entropy one-time credential; persist only its SHA-256 digest; derive node identity from the credential rather than accepting `nodeId` from request bodies; bind heartbeat, claim, renew, and completion to that authenticated identity; support admin revocation/rotation; never let heartbeat self-assign privileged capabilities. Keep HTTPS mandatory off loopback. Shared token must remain limited to trusted local development and be disabled for any untrusted worker deployment.
- Current PR #11 remains Draft/open and unmerged. No deployment, release, paid service, live worker, or cloud benchmark.


### 2026-11-30 — Per-node voice worker credentials implemented

- Added `server/voiceNodeAuth.ts`: admin-provisioned credentials use a random 32-byte secret (`lvn_` prefix), store only SHA-256 digests, compare digests with `timingSafeEqual`, and support listing/revocation. Raw tokens are returned only once during provisioning; list responses omit both token and digest.
- Added admin-only endpoints under local auth: `GET/POST /api/ainun/voice/nodes` and `DELETE /api/ainun/voice/nodes/:nodeId`. Node provisioning only permits FREE-FIRST local providers (`kokoro-tts`, `piper-tts`) and caps concurrency at four.
- Worker endpoints now authenticate the per-node token and derive node identity, display name, capabilities and concurrency from the provisioned credential. Request-body `nodeId`/name/capabilities can no longer spoof or elevate node identity. Claim, renew and completion ownership use the authenticated node ID.
- Updated `scripts/voice-worker.ts`: worker no longer sends self-asserted node identity or capabilities; it receives its ID/config from the authenticated heartbeat and uses token-only claim/renew/complete requests.
- Removed legacy shared `AINUN_VOICE_NODE_TOKEN` verifier helpers from the orchestrator. The worker environment variable remains the secret transport name, but its value must now be the one-time `lvn_` credential issued by the admin node-provisioning endpoint.
- HTTP integration tests now cover digest-only persistence, token not present in storage, identity spoof resistance, capability/concurrency binding, separate node lease ownership, immediate revocation, admin-only provisioning, and unauthenticated rejection.
- CI run `46469445360` on commit `b575675191d799147de46040bc3b89b219ecaa46`: **SUCCESS**. TypeScript, auth, audio, orchestrator, both HTTP suites, all existing validators and production build passed.
- Earlier intermediate commits had expected test failures while the migration and assertions were being reconciled; the final commit above is the verified head.
- Limitations remain: credential registry is a local JSON file and shares the project's single-process storage constraints; no concurrency lock or multi-instance coordination. Worker runtime has not been launched against a live inference service. Credentials can be provisioned only when local browser auth is enabled and an admin session exists; production remains fail-closed with local auth disabled.
- PR #11 remains Draft/open/unmerged. No deployment, release, paid API, cloud benchmark, or real worker execution.


### 2026-11-30 — Benchmark enqueue authorization tightened

- Follow-up review found that authenticated worker credentials still had permission to create benchmark jobs. This was unnecessary privilege: workers should only heartbeat, claim, renew and complete jobs; only an administrator should enqueue work.
- Removed the root `POST /api/ainun/voice/jobs` endpoint from the browser-auth bypass. It now requires a local admin session and explicitly fails closed with HTTP 503 when local auth is disabled.
- Worker bypass now matches only the exact worker endpoints: heartbeat, claim, per-job renew and per-job complete.
- HTTP integration coverage confirms workers cannot enqueue jobs, admins can enqueue jobs, members cannot provision nodes, and auth-disabled mode rejects job creation.
- CI run `46469795945` on commit `2311a60b3cf8dabf1d35f8f172927b3a6f96e2f1`: **SUCCESS** across TypeScript, all tests/validators and production build.
- A final exact-route anchoring adjustment followed this CI run; verify CI for the latest head before treating the branch head as fully green.


### 2026-12-01 — Revoked worker visibility and status privacy

- Re-fetched PR #11, branch HEAD, CI history, and this checkpoint before continuing. PR #11 remains Draft/open/unmerged; branch was at `2779fdbf4a18685f128503dfd925400ea80aca88`, with CI run `46469914340` completed successfully.
- Reviewed `server/voiceNodeAuth.ts`, `server/voiceOrchestrator.ts`, `server/localAuth.ts`, `server.ts`, `scripts/voice-worker.ts`, and the unit/HTTP regression suites.
- Found a visibility inconsistency: revoking a node immediately invalidated its credential, but its last heartbeat record could remain visible in orchestration status until the 90-second stale timeout. Status now filters node records against currently active provisioned credentials; revocation therefore removes the node from status immediately. Active credential IDs are read once per status response.
- Added HTTP local-auth regression coverage asserting a revoked node disappears from the operational status response immediately after revocation.
- Implementation commits: `dc4f1dae513fb8407e70e4a2efecc022be632316` (filter revoked nodes), `4879e4d98d4454ed4667b5d72719efbc35c8274e` (HTTP regression), and `e4f681e00acd9a415b353b740fae2861506066fd` (single active-ID read per response).
- CI for these commits is pending verification; do not report the change as passed until a completed successful run for the latest head is fetched.
- Remaining engineering risks: JSON credential/orchestration stores have no cross-process locking or multi-instance coordination; worker agent has not yet been run against a mock or real local inference runtime. Next safe step: build an isolated mock local TTS HTTP runtime and exercise the worker end-to-end (heartbeat, claim, renew, WAV completion, failure path, revocation, and shutdown) without downloading models or invoking paid/cloud services. Document operational setup only after the mock contract is verified.
- No live worker, model download, paid API, cloud benchmark, merge, deployment, or release was performed. FREE-FIRST and CEO approval gates remain in force.


### 2026-12-01 — Mock local voice-worker integration

- Reconfirmed PR #11 remains Draft/open/unmerged and the revoked-node status hardening CI completed successfully on HEAD `bbc6b9292e554fc1e3c68250940cb984a7454dfe` (run `46471070447`).
- Added `scripts/test-voice-worker-mock.ts`: starts the real Express coordinator with isolated local auth/storage, provisions a per-node credential, runs the real worker process under Bun, and serves a loopback-only mock TTS runtime. The test covers heartbeat, job claim, local WAV synthesis, coordinator completion and WAV persistence, worker-reported runtime failure, immediate credential revocation preventing further job claims, and process shutdown.
- Added package script `test:voice-worker-mock` and CI step to run it. No model weights or cloud endpoints are used.
- During integration-test design, found that worker polling waits were not promptly interruptible: SIGTERM could wait for the full heartbeat interval (10 seconds). Updated worker wait to check the stop flag in <=250ms slices, allowing loops to exit promptly. Commit `43cd2c154c8a56d3f6aa70624e80c835dc215085`.
- Related commits: `d3cd2970770f783778ceb640f76cbb857103a148` (mock integration fixture), `a382b24f734c5c59393027de88b9331574c396a3` (package script), `3aab7b224b0cdf911333cb127367e3ebd8209505` (CI step), `0cf1290d323eee67d0d24fae7ec22906d464ceb6` (runtime failure-path assertion).
- CI for this new end-to-end test is pending; do not report it as passing until the latest branch HEAD has a completed successful run. If it fails, inspect the exact job log and repair the test/worker contract.
- No real inference runtime, model download, paid API, cloud benchmark, merge, deployment, or release was performed. FREE-FIRST and CEO approval gates remain in force.

- CI diagnostic for the first mock-worker commits found a TypeScript strict-nullability error in the test's child-process shutdown assertion (`worker` possibly undefined). Corrected by capturing and asserting the spawned process handle before using it; commit `baae52d98f401fb9868672ecb4fdfdf511af335f`. The earlier failed run was a test compile error, not a runtime or production worker failure. A fresh CI run for the corrected head is pending.

- Mock local worker end-to-end CI is now VERIFIED SUCCESS on commit `589e9ce1e2bbf86bd2d9ed02c6878c6a0e158903`, run `46472672544`. The job log explicitly reports: “Mock voice worker integration passed: authenticated heartbeat, claim, local WAV synthesis, success/failure reporting, WAV persistence, credential revocation and graceful shutdown.” All CI steps, including TypeScript validation and production build, completed successfully. This is a mock runtime test only, not proof of compatibility with a real Kokoro/Piper installation.


### 2026-12-01 — Latest-head CI and Kokoro/Piper compatibility audit

- Re-fetched PR #11, branch HEAD, CI run history, worker source, mock integration, coordinator, provider registry and downstream audio engine.
- PR #11 remains open, Draft, unmerged; HEAD at audit start was `7b467eaf3cf2f14103b08baab8f3a30f3c104f37`.
- CI run `46472813190` for that exact HEAD completed with conclusion `success`. All workflow steps passed, including TypeScript, auth, voice orchestration, HTTP route suites, mock worker integration, PSD/PNG/pivot validators, timeline validation and production build.
- Added `docs/VOICE-WORKER-RUNTIME-COMPATIBILITY-AUDIT.md` (commit `b0bfc890fc2e57c67355591dc0fb6195c5eaf7c0`). It records the current runtime contract, gaps, and safe next implementation sequence.
- Audit findings: distributed jobs are hard-coded to Indonesian and have no input voice selection, pace or expression controls; worker uses a generic `POST /synthesize` JSON contract; mock coverage exercises only the Kokoro provider ID; no real Kokoro/Piper runtime has been run. Coordinator WAV validation is structural, while downstream audio analysis expects uncompressed integer PCM 16-bit WAV with valid block alignment.
- Next: define provider-neutral request/response types; implement and fixture-test separate Kokoro/Piper adapters; strengthen audio-profile validation and failure cases; only then consider an opt-in local smoke test with an already-installed runtime.
- No model download, live inference activation, cloud benchmark, paid API, merge, deployment or release. FREE-FIRST and CEO approval gates remain active.
- Production compatibility status: **NOT VERIFIED**; only the mock integration is verified.

### 2026-12-01 — Provider-neutral local TTS job controls

- Added bounded synthesis options to distributed benchmark jobs: language (`id`, `su`, `en`, `ar`, `ja`, `ko`, `ru`), optional provider-local `voiceId` (max 100 chars), `paceRate` (0.75–1.5), and bounded `expressionStyle` (max 160 chars; defaults to neutral).
- The coordinator validates these fields and stores them in the queued job. The worker forwards them unchanged to the configured local `POST /synthesize` runtime alongside provider ID and WAV output format.
- Updated the mock HTTP integration fixture to verify a Sundanese request, explicit local voice ID, 1.1 pace and warm educational style survive queue → worker → runtime. Added validation regression cases for unsupported language, out-of-range pace and oversized voice ID.
- Implementation commit: `fd9c999636d4a046d9ce3096fbc87fa30e888893`.
- This is a provider-neutral bridge contract, **not** a claim that Kokoro and Piper share native APIs or that a real voice ID is available. Runtime adapters still need to translate these fields to each engine's actual installed API and verify supported languages/voices.
- CI for this code commit is pending; do not report success until a completed successful workflow run for the new HEAD is fetched.
- No model download, real runtime activation, cloud service, paid API, merge, deployment or release. FREE-FIRST and CEO approval gates remain active.
### 2026-12-01 — Local synthesis option forwarding verified in mock CI

- Distributed benchmark job schema now supports bounded language (`id`, `su`, `en`, `ar`, `ja`, `ko`, `ru`), optional `voiceId` (≤100 chars), pace rate (0.75–1.5), and expression style (≤160 chars). Defaults are Indonesian, no selected voice, pace 1.0, neutral style.
- The worker forwards those fields to the configured local `/synthesize` bridge. The mock integration now asserts the queued job values, authenticated worker claim values, and the actual runtime request values, including Sundanese, voice ID, pace 1.1 and `warm educational` style.
- Early CI attempts caught test-fixture problems (runtime handler assertions caused an unhandled request and a claim probe ran before the node was registered) plus a strict TypeScript narrowing issue in the captured request. The fixture was corrected to register before direct claim, capture the request safely, and assert values after synthesis.
- Final verification: CI run `46475434250` on commit `051b195da60abb50dcc3332743e22e271992d362` completed **SUCCESS**. TypeScript, voice orchestrator tests, HTTP tests, mock worker integration, AINUN orchestration validation, all subsequent asset/timeline checks and production build passed.
- The mock proves option forwarding through the coordinator and worker; it does not establish actual Kokoro/Piper native API compatibility, installed voices, pronunciation quality, or real synthesis performance. Provider-specific runtime adapters and real local smoke tests remain outstanding.
- No real runtime was activated, no model was downloaded, no cloud or paid API was used, and no merge/deployment/release occurred. PR #11 remains Draft/open/unmerged; FREE-FIRST and CEO approval gates remain active.
### 2026-12-01 — Native Kokoro/Piper protocol research

- Added `docs/NATIVE-LOCAL-TTS-ADAPTER-SPEC.md` (commit `cb5c02f85df1edb1f42c932cd44796d77fccb849`) based on upstream protocol documentation.
- KokoroTTS documents OpenAI-compatible `POST /v1/audio/speech` with `model`, `input`, `voice`, `speed`, `response_format`; its response is raw audio bytes. Its documented catalogue lists 173 voices across English, Japanese, Mandarin, Spanish, French, Hindi, Italian, Portuguese, German and Vietnamese; Indonesian/Sundanese are not listed.
- Piper's documented HTTP API uses `POST /` with `text` and optional `voice`, `speaker`, `speaker_id`, `length_scale`, `noise_scale`, `noise_w_scale`; response is raw WAV bytes, with `GET /voices` for inventory.
- The provider APIs are materially different from the project's mock `/synthesize` JSON/base64 bridge. The adapter spec prohibits treating the mock contract as native protocol, inventing voice defaults, silently dropping unsupported expression styles, or assuming language coverage.
- No native adapter code, model download, dependency installation, runtime activation, or live synthesis was performed. Native protocol implementation remains next after approval-free fixture design; any model/runtime installation still requires CEO approval.

### 2026-12-01 — Native Kokoro and Piper adapters implemented

- Revalidated PR #11 and active branch before implementation. PR #11 remains Draft/open/unmerged; active branch is `ainun/voice-orchestrator-tests`.
- Added `scripts/native-local-tts-adapters.ts` with separate provider-native HTTP adapters:
  - Kokoro: GET `/tts/voices`, then POST `/v1/audio/speech` with `model`, `input`, explicit `voice`, `speed`, and WAV response format.
  - Piper: GET `/voices`, then POST `/synthesize` with `text`, explicit `voice`, and `length_scale = 1 / paceRate`.
- Adapters fail closed for missing/unknown voice, language mismatch or missing language metadata, unsupported non-neutral expression styles, insecure non-loopback URLs, provider errors, wrong content type, oversized/empty audio, and malformed or non-PCM16 WAV. Response parsing checks RIFF/chunk boundaries, PCM16 profile, alignment and derives sample rate/channels/duration.
- Updated `scripts/voice-worker.ts` to route Kokoro and Piper to separately configured `AINUN_KOKORO_URL` / `AINUN_PIPER_URL`; optional Kokoro API key is isolated from coordinator worker credentials. The project-owned JSON mock bridge is retained only behind explicit `AINUN_LOCAL_TTS_PROTOCOL=project-json-v1`.
- Added `scripts/test-native-local-tts-adapters.ts` and `test:native-local-tts` CI step. Fixtures cover provider routes/payloads, raw WAV, speed/length mapping, voice/language checks, unsupported style, malformed WAV, HTTP/content-type/size failures and aborted request handling. Existing end-to-end mock worker test explicitly opts into the legacy project bridge.
- CI run `46476749241` on commit `5e56a977404dc09ddb22a5f4ae01dfef5dbc66b1` completed **SUCCESS**. TypeScript, all existing auth/orchestration/HTTP tests, mock worker integration, new native adapter fixtures, existing validators, timeline checks and production build passed.
- Important verification boundary: tests use deterministic mocked HTTP fixtures only. No live Kokoro/Piper server, installed voice catalogue, Indonesian/Sundanese voice, pronunciation, inference latency or hardware performance has been verified. Native runtime compatibility remains **NOT VERIFIED** until a local runtime is explicitly available and approved.
- No model download, dependency/runtime installation, inference service launch, live synthesis, paid API, cloud benchmark, merge, deployment or release was performed. FREE-FIRST and CEO approval gates remain active.
- Next: reconcile actual voice catalogue response schemas from a local runtime only when CEO authorizes a pre-existing local smoke test; if Indonesian/Sundanese voices are absent, research compatible local alternatives without downloading or activating anything. PR #11 remains Draft/open/unmerged.


### 2026-12-01 — Native adapter hardening and final fixture CI

- Follow-up security review tightened native runtime URL parsing: only HTTPS is accepted off-loopback; plain HTTP is accepted only for loopback hosts; unsupported schemes such as FTP are rejected. Added regression fixtures for remote HTTP and loopback FTP rejection.
- Latest code/test commit: `b6e531002570fb8aa8884a67f59b33b7b52234b6`.
- Latest full CI run `46476998795` on that exact commit completed **SUCCESS**. TypeScript, auth/orchestration/HTTP tests, mock worker integration, native Kokoro/Piper fixture suite, all existing validators, timeline checks and production build passed.
- Documentation/checkpoint commits are also green: CI run `46476904668` on `e9a8f06e6603259bca52c6a82d33890ed635ccfc` completed **SUCCESS**.
- PR #11 is still Draft/open/unmerged. No merge, deployment, release, paid API, model download, dependency installation for an inference runtime, runtime launch, or live synthesis.
- Real installed-runtime compatibility and Indonesian/Sundanese voice availability remain **NOT VERIFIED**. Do not provision or launch a runtime until CEO approval.



### 2026-12-01 — Native Kokoro/Piper readiness audit and protocol correction

- Re-fetched the active branch and relevant adapter, worker, fixture, specification, package and CI files before editing.
- Upstream source audit found a material protocol mismatch in the first Piper adapter implementation:
  - Current `hawkhai/piper-tts` HTTP server source exposes `GET /voices` and synthesis `POST /`; the adapter had been posting to `/synthesize`.
  - Corrected the Piper adapter to use the native root route `/`.
  - The upstream Flask handler returns raw WAV bytes directly. Flask may default the response MIME to `text/html`; the adapter now tolerates this MIME for Piper only, and still requires bounded, structurally valid PCM16 RIFF/WAVE bytes before accepting audio.
- Added deterministic fixture coverage:
  - Piper installed voice inventory entry using `language.code = id_ID`.
  - Indonesian job (`id`) maps to the advertised `id_ID` voice and uses the correct root route and reciprocal `length_scale`.
  - Sundanese (`su`) is rejected against the fixture inventory when only Indonesian and English voices are present.
  - Kokoro rejects both Indonesian (`id`) and Sundanese (`su`) against the documented English-only test voice.
  - Piper raw WAV bytes are accepted even when the Flask response MIME is `text/html; charset=utf-8`; the WAV parser remains the content integrity gate.
- Upstream catalogue findings:
  - KokoroTTS currently documents 173 voices across English, Japanese, Mandarin, Spanish, French, Hindi, Italian, Brazilian Portuguese, German and Vietnamese. Indonesian and Sundanese are not listed.
  - Piper's published voice catalogue includes Indonesian (`id_ID`) but does not list Sundanese. The runtime `GET /voices` endpoint reports models/configs actually present in that installation; published catalogue entries are not proof that a model is installed locally.
  - Language support remains voice/model-dependent; do not assume arbitrary text will be pronounced correctly merely because the HTTP request succeeds.
- Changed files:
  - `scripts/native-local-tts-adapters.ts`
  - `scripts/test-native-local-tts-adapters.ts`
  - `docs/NATIVE-LOCAL-TTS-ADAPTER-SPEC.md`
- Commits:
  - Adapter correction: `f5f564f32d8e416b320007087ef4a9830c4497be`
  - Fixture expansion: `74317fa41a411c14002a013cb91b3d1589cbfd2d`
  - Protocol specification: `558efb1a23eb1b87cc84ba09b9660687703df8f6`
- Verification state: code and fixture changes are committed to `ainun/voice-orchestrator-tests`; CI for the new HEAD is pending at the time of this checkpoint update. Do not call the new fixtures passed until the matching CI run completes successfully.
- Runtime readiness remains **NOT VERIFIED**. No live catalogue was queried, no runtime/model/dependency was downloaded or installed, no service was launched, and no real synthesis, pronunciation, latency or hardware test was run.
- No merge, deployment, release, cloud benchmark or paid service activation occurred. PR #11 remains subject to the existing Draft and CEO approval gates.
- Next: inspect the matching CI run; if green, continue a static audit of voice inventory schema/version drift and prepare a future smoke-test checklist that can run only against an already-installed runtime after explicit CEO approval.


### 2026-12-01 — Native adapter correction CI verification

- Matching full CI run `46478354290` for checkpoint HEAD `25a96eb7d0d2fe909b9a78ec18e9c691aa6bd142` completed **SUCCESS**.
- The run's single validation job completed successfully, including TypeScript validation, all existing auth/orchestration/HTTP tests, mock worker integration, `bun run test:native-local-tts`, existing asset/timeline validators, and production build.
- The earlier run `46478309278` on the adapter-only intermediate commit failed because its fixture still expected the old Piper `/synthesize` path; the subsequent fixture update and final HEAD run are green. This intermediate failure is retained as audit history, not treated as a failure of the final HEAD.
- Re-fetched branch after CI: HEAD remains `25a96eb7d0d2fe909b9a78ec18e9c691aa6bd142`; PR #11 remains open, Draft, and unmerged.
- CI proves the deterministic fixture suite and build pass. It does not prove compatibility with an actual installed Piper/Kokoro server, actual installed Indonesian voices, speech quality, or Sundanese availability.
- No model download, package installation for inference, runtime/service activation, live synthesis, merge, deployment, release, or paid API activation occurred.


### 2026-12-01 — FREE-FIRST local TTS alternatives audit (Indonesian + Sundanese)

- Completed public documentation/model-card audit only. No model weights fetched, dependencies installed, runtime started, or audio generated.
- Added `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md` with candidate comparison, license gates, protocol/API notes, voice catalogue evidence, hardware benchmarks and a staged no-activation plan.
- Indonesian findings:
  - Piper catalogue lists two Indonesian voices (official rhasspy News TTS and community psilab Indo Goreng); no Sundanese voice listed. Each Piper voice requires its own MODEL_CARD/license review; a catalogue listing is not proof of installation or commercial rights.
  - Laras + Pocket TTS Indonesian is the strongest CPU-first evaluation candidate found: local HTTP `POST /tts`, WAV 24 kHz mono PCM16, Rust/Python/ONNX stack, about 2.5 GB RAM documented with optional Whisper scoring. Published Xeon benchmark: 4 vCPU/8 GB, peak 2.1 GB, RTF 0.26; 2 vCPU/3.7 GB, peak 1.6 GB, RTF 0.60–1.09. Code MIT OR Apache-2.0; Pocket TTS and Indonesian weights CC-BY-4.0, requiring attribution, license link and change notice. It is Indonesian-only in the current documented profile, not a Sunda solution.
- Sundanese findings:
  - `facebook/mms-tts-sun` exists as a dedicated Sunda VITS checkpoint, but its CC-BY-NC-4.0 license blocks intended monetized LYCEUM use. MMS Indonesian checkpoint is similarly CC-BY-NC-4.0.
  - `alkhrzmy/qwen3-tts-0.6b-sundanese` is a community fine-tune explicitly for Sunda, female voice only; model card lists Apache-2.0 and Qwen3-TTS 0.6B base. It reports 0.9B params/BF16 and provides Python `qwen_tts` usage, but no published human MOS, WER, real-time benchmark or minimum hardware. Model card example appears to reference an Indonesian model ID; verify documentation and OpenSLR SLR44/data derivative terms before any integration/commercial use.
  - `souba67/voxcpm-sunda-lora-full` is another Sunda LoRA (Apache-2.0 on adapter card) over VoxCPM1.5; reports ASR-judge WER 47.86% on a small evaluation, no human MOS. Official VoxCPM1.5 guidance lists around 6 GB VRAM; base card warns against production/commercial use without rigorous evaluation. Research-only for now.
  - Legacy TTS-Indonesia-Gratis offers Asep/Sunda samples, but README explicitly says its model must not be used commercially. App code license does not override model-weight restriction; exclude from monetized production.
- Corrected stale Piper `/synthesize` wording in `docs/NATIVE-LOCAL-TTS-ADAPTER-SPEC.md`; current native protocol is `GET /voices`, `POST /`.
- Commits:
  - Alternatives audit: `62dff5d39067f08c2eec270bda7f26646f1a6960`
  - Native adapter spec route reconciliation: `926334437caf810d563842a8a20a5f5c608fd429`
- User hardware facts are absent from project records (no CPU/RAM/GPU/VRAM/OS/storage). Do not make a device compatibility claim until specs are provided and a benchmark is explicitly approved.
- Recommendation: Laras is the leading Indonesian CPU-first candidate for later approved evaluation; Qwen3-TTS Sundanese is the most promising current license-positive Sunda lead but remains quality/hardware/legal-unverified. Keep Piper Indonesian as a parallel candidate subject to voice-specific license review. Do not integrate a new provider or enable any runtime as part of this audit.
- No download, inference dependency installation, runtime/service activation, live synthesis, paid API, merge, deployment or release. PR #11 remains Draft/open/unmerged.
- Next: verify docs/checkpoint CI; optionally perform additional static license/dataset provenance review. Runtime smoke tests require separate explicit CEO approval and only pre-existing local assets.


### 2026-12-01 — License-chain audit and provider adapter contract design (documentation only)

- Re-checked the active branch before editing: branch `ainun/voice-orchestrator-tests`, HEAD `ddccdec1f57c4f0a6dfdc3bb7b759305febcca68`; PR #11 remained Draft/open/unmerged.
- Added `docs/LOCAL-TTS-PROVIDER-ADAPTER-CONTRACTS.md` defining a shared typed provider interface, Laras HTTP contract, proposed Qwen Sundanese local companion boundary, normalized errors, a model/voice license manifest, and mocked fixture acceptance cases.
- Updated `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md` with voice-specific rights findings:
  - Piper official `id_ID-news_tts-medium`: its model card points to `s-sakti/data_indsp_news_tts`, whose dataset repository declares **CC-BY-NC-SA 4.0**. This blocks monetized LYCEUM output under current evidence, regardless of the Piper voices repository's MIT code/collection metadata. Commercial use would require separate written rights clearance.
  - Piper community `Indo Goreng`: PiperHub says license is **not specified** and no dataset is associated. Status is UNKNOWN / NOT APPROVED; missing license is not permission.
  - Qwen Sunda fine-tune: model card declares Apache-2.0 and names Qwen3-TTS base (also Apache-2.0), but explicitly says it trains on OpenSLR SLR44 female data. OpenSLR lists SLR44 as CC-BY-SA 4.0. This creates a material ShareAlike/provenance question for redistributed fine-tuned weights; no legal conclusion is made. Require qualified legal review or rights-holder clarification before monetized production.
  - Qwen model card sample references an Indonesian repository suffix and `language="auto"` despite this being a Sunda fine-tune. Treat as documentation inconsistency; verify pinned source/API before implementation. Official Qwen base language list excludes Sunda, so Sunda support is solely the community fine-tune claim.
  - Laras uses `POST /tts`, returns 24 kHz mono PCM16 WAV, accepts optional server-side reference voice path and `takes` 1–5. AINUN must map approved voice IDs to configured paths; never accept arbitrary caller file paths. Pace control is undocumented; reject non-default pace. Defer chunked streaming.
- Updated `docs/NATIVE-LOCAL-TTS-ADAPTER-SPEC.md` to link the new provider contracts and hard license gate.
- Commits:
  - Adapter contract design: `48436d56e0d4a28b66c0f0fbd40c8a915abf1c31`
  - License/provenance audit update: `a4d3a17c51f58186bee762938871cf64507fa12f`
  - Native adapter spec update: `e736b50e09449619b2cdf04bfc68e50ad5cf1e7a`
- This task changed documentation only. No source adapter implementation, fixture executable code, model weights, packages, runtime, local service, external inference request or audio synthesis. No model download, dependency install, merge, deployment or release.
- CI status must be checked against the final docs checkpoint commit before claiming validation. PR #11 must remain Draft/open/unmerged.
- Current decision: Laras is a conditional Indonesian candidate; both Indonesian Piper voices are blocked/unknown for monetization; Qwen Sunda is not approved until SLR44 ShareAlike/data provenance is legally clarified. Runtime and human audio-quality tests remain deferred to a separately approved phase.


### 2026-12-01 — AINUN TTS License Gate and Provider Registry (offline-only)

- Added `docs/AINUN-TTS-LICENSE-GATE.md` describing fail-closed ALLOW / DENY / REVIEW_REQUIRED policy, governance, provider eligibility and CI scope.
- Added JSON Schema `docs/ainun-tts-license-manifest.schema.json` for per-model/per-voice code, weights, tokenizer, reference voice, dataset, provenance, attribution, revision pins, legal review and evidence.
- Added `config/ainun-tts-license-manifests.json` with explicit per-candidate records:
  - Laras Indonesian remains UNKNOWN / REVIEW_REQUIRED until exact revisions, selected reference voice rights, provenance and attribution evidence are pinned.
  - Qwen3-TTS Sunda remains UNKNOWN / REVIEW_REQUIRED pending SLR44 CC-BY-SA-4.0 derivative/share-alike and data-provenance resolution.
  - Piper official News TTS is BLOCKED for monetized output due linked CC-BY-NC-SA-4.0 dataset.
  - Piper Indo Goreng remains UNKNOWN / REVIEW_REQUIRED because voice license and dataset provenance are unspecified.
- Added `config/ainun-tts-provider-registry.json` describing transport, language, voice selection, audio profile, controls and runtime/monetization flags. Laras and Qwen3-Sunda remain runtime-disabled and monetization-disabled.
- Added pure evaluator `scripts/ainun-tts-license-gate.mjs`, static validator `scripts/validate-ainun-tts-license-gate.mjs`, and synthetic policy suite `scripts/test-ainun-tts-license-gate.mjs`. The test suite includes a synthetic positive-only fixture and negative/review cases; it does not certify any real provider.
- Added `.github/workflows/ainun-tts-license-gate.yml` using Node 22 built-ins only; no package installation step. Added package scripts `validate:ainun-tts-license-gate` and `test:ainun-tts-license-gate`.
- CI execution is pending verification against the final commit; do not claim pass until GitHub Actions reports success.
- No runtime adapters, local companion, model download, dependency installation, model load, network request, audio generation, service activation, paid service, merge, deployment or release. PR #11 remains Draft/open/unmerged.
- Next: inspect the committed files, verify CI and PR head, fix any policy/test findings without relaxing fail-closed decisions. Any license promotion to approved requires new evidence and qualified review.


- CI audit: initial run `46480871254` failed at static validation because the four candidate records lacked their own required `schemaVersion` field (the catalogue had only a top-level version). Added `schemaVersion: 1` to each record in commit `7ddaae38a60ca7377e505be5466193ca294874a2`. This is a schema/data correction; no policy gate was relaxed. A new run must be checked before reporting success.


- CI verification: GitHub Actions run `46481013544` for checkpoint `f6cb26752049b2a802489696b0144d6a6bf640cd` completed successfully. Both `Validate manifest and provider registry` and `Run synthetic policy fixtures` steps report `success`; final job conclusion is `success`. Run `46480976518` for manifest correction commit `7ddaae38a60ca7377e505be5466193ca294874a2` also completed successfully. This is offline schema/fixture validation only, not legal approval, live-provider compatibility, or audio-quality verification.


- Hardening follow-up: evaluator now requires attribution declaration and complete nested revisions/licenses/dataset/review records; fixture tests cover missing attribution and missing reference-voice license. Manifest JSON Schema also makes attribution mandatory. Documentation fixture matrix now matches the implemented cases.
- Final code/test CI verification: run `46481294581` for evaluator/test commit `11982bf6acd714d905bc3b3aed7458c7a5812558` completed with final job conclusion `success`; static registry validation and synthetic policy fixture steps both succeeded. Subsequent changes were schema/documentation-only (`d6397a0b...`, `0bcfac30...`); no evaluator/test code changed after the successful run.
- Latest intended working branch remains `ainun/voice-orchestrator-tests`; keep PR #11 Draft/open and do not merge. Runtime and monetized provider eligibility remain disabled.


### 2026-12-01 — License Gate wired into AINUN TTS provider selection and task routing

- Added `src/ai/ainunTtsProviderSelection.ts` as the TTS task entry point. It calls the canonical `evaluateTtsLicense()` for every exact manifest/provider capability pair, attaches the decision and reason codes, checks runtime readiness separately, and delegates eligible candidates to the generic task router.
- Updated `src/ai/ainunOrchestration.ts` with `AinunRoutingContext.monetizedJob` and per-candidate `ttsLicenseDecision`. For monetized `speech-generation`, the router requires the explicit decision `ALLOW`; `licenseVerified: true` alone cannot bypass this filter.
- Runtime readiness is independent from license approval: the TTS selector only marks a candidate ready if its capability record has both `status: approved` and `runtimeEnabled: true`. Current Laras and Qwen registry entries remain runtime-disabled.
- No automatic browser/provider fallback is added. If every candidate is blocked, the route returns an empty selection plus per-provider decision/reason codes.
- Added `scripts/test-ainun-tts-provider-selection.ts` integration fixtures: synthetic fully-approved provider selected in mock; Laras and Qwen real manifests excluded as REVIEW_REQUIRED; Piper News TTS denied; missing/REVIEW_REQUIRED/DENY decisions and boolean-only license flags cannot pass; runtime-disabled candidates cannot pass; no silent fallback.
- Added `docs/AINUN-TTS-ROUTING-INTEGRATION.md`, package script `test:ainun-tts-provider-selection`, and expanded `.github/workflows/ainun-tts-license-gate.yml` to run the integration test with Node 22 built-in TypeScript stripping. No package installation step.
- GitHub Actions run `46482247277` completed successfully. Static manifest/registry validation, policy fixtures, and the new provider-selection/task-router integration fixture all passed.
- No provider invocation, audio synthesis, model download, dependency installation, runtime/service activation, paid API, merge, deployment or release. Branch remains `ainun/voice-orchestrator-tests`; PR #11 remains open/Draft and unmerged.
- Current production posture: Laras/Qwen remain non-routable (license review + runtime disabled); Piper News TTS remains denied for monetized output. Only the synthetic mock fixture demonstrates the ALLOW path.


- Fail-closed default hardening after the first integration CI: generic `rankAinunProviders()` / `selectAinunProviders()` now require `ttsLicenseDecision === 'ALLOW'` for `speech-generation` even when the caller omits routing context. Only an explicit `monetizedJob: false` opts out of the monetized default. Added assertions for omitted context and direct selection calls.
- Updated `docs/AINUN-TTS-ROUTING-INTEGRATION.md` to document this stricter default. GitHub Actions run `46482521349` for integration test commit `47e2f635c485a164609fb2efc236b6e6f42bb120` completed successfully; manifest validation, policy fixtures and provider-selection/task-router integration steps all succeeded. The final subsequent change was documentation-only.


### 2026-12-01 — Full TTS entry-point, queue and worker dispatch License Gate audit

- Audit found two concrete bypass paths: video-segment narration called `getTtsProviderAdapter('gemini').synthesize()` directly, and distributed benchmark jobs could be enqueued/claimed without an exact per-voice license decision. Worker dispatch then called Kokoro/Piper/bridge adapters based only on the claimed job.
- Added `server/ainunTtsDispatch.ts` as the shared server-side dispatch guard. It requires an exact provider + language + voice manifest and matching provider capability record, invokes `routeAinunTtsTask()`, and independently requires an approved, runtime-enabled provider.
- Gated `POST /api/projects/:id/segments/:segId/tts` before Gemini adapter invocation. Gemini currently has no exact manifest/capability record, so generated narration returns a License Gate denial until the model/voice rights and provider registry are reviewed and approved.
- Gated distributed benchmark job creation before persistence; explicit voice ID is now mandatory. Kokoro currently has no manifest/provider record; Piper has manifest entries but no matching provider capability record. Both queue candidates therefore fail closed.
- Re-evaluate exact manifest and provider capability at worker claim. Legacy queued items lacking a currently approved route are marked failed and never assigned. Approved claims carry `licenseGateDecision: ALLOW`.
- Worker `scripts/voice-worker.ts` now refuses to invoke any TTS adapter unless the coordinator response carries `licenseGateDecision: ALLOW`. Queue CLI now requires explicit voice ID and language and only calls the guarded queue endpoint.
- Closed a second-order router bypass: generic `rankAinunProviders()` and `selectAinunProviders()` hard-return no TTS candidates, even if a caller forges `licenseVerified: true` and `ttsLicenseDecision: ALLOW`. The private candidate-ranking function is invoked for speech generation only inside `routeAinunTtsTask()`, after the canonical manifest evaluator. `src/ai/ainunTtsProviderSelection.ts` is now a public re-export of that single gated route.
- Added `scripts/test-ainun-tts-dispatch-audit.ts` with synthetic approved positive control, Laras/Qwen/Gemini/Kokoro/Piper fail-closed fixtures, generic-router forged-ALLOW checks, source-order checks for narration/enqueue/claim/worker, and CLI metadata checks.
- Reworked existing `scripts/test-voice-orchestrator.ts` and `scripts/test-voice-worker-mock.ts` so their queue/worker expectations match the new gate and the worker test is offline-only (no HTTP server, spawned worker, provider call or synthesis).
- Added package script `test:ainun-tts-dispatch-audit`; expanded `.github/workflows/ainun-tts-license-gate.yml` with the full dispatch audit. Updated routing and dispatch audit docs.
- Operational impact is intentionally restrictive: generated Gemini narration and distributed Kokoro/Piper worker jobs remain blocked until exact manifest, legal approval, provider capability and runtime readiness are all present. Manual upload/recorded narration is not changed.
- CI for the final code and audit tests is pending verification; do not claim success until GitHub Actions reports it.
- No model downloads, inference, audio synthesis, worker process, service, runtime activation, dependency installation by this task, paid API, deployment or merge. PR #11 remains Draft/open/unmerged.
- Repository handling note: one audit test file was briefly created on the default branch because the create-file call omitted its branch argument; it was immediately deleted in a follow-up commit. The final default-branch tree does not contain that file, but the add/delete commits remain in main history. No PR merge occurred. All intended implementation files are on `ainun/voice-orchestrator-tests`.


- Final dispatch-audit CI correction: run `46485476269` first exposed a literal newline syntax error in the audit fixture; run `46485592710` then exposed an expectation mismatch because explicit `monetizedEligible: false` correctly returns `DENY` for monetized jobs. Fixed the fixture expectations without changing policy behavior.
- GitHub Actions run `46485710999` for code/test commit `fd7e0d8eeed75f3b14b17f6ce2a313ec9fe54d7a` completed `success`. All four steps passed: manifest/provider registry validation, 13 policy fixtures, provider-selection/task-router integration fixtures, and the complete TTS dispatch-path audit.
- The dispatch audit now verifies a synthetic approved positive control, denies current Laras/Qwen/Gemini/Kokoro/Piper paths, rejects forged ALLOW flags in generic router APIs, checks gate-before-adapter/enqueue/claim/worker source ordering, and confirms queue CLI requires explicit voice and language.
- PR #11 head is `fd7e0d8eeed75f3b14b17f6ce2a313ec9fe54d7a`, still Draft/open/unmerged. No merge action was performed. The transient test file created on main was removed; a fetch of that path on main returns NOT_FOUND, though the add/delete commits remain in its history.


### 2026-12-01 — Gemini, Kokoro and Piper rights/provenance audit

- Re-verified repo wildanarwani8-oss/LYCEUM-IC-V2, branch ainun/voice-orchestrator-tests; PR #11 remains Draft/open/unmerged. All changes in this checkpoint are on the feature branch only.
- Added docs/GEMINI-KOKORO-PIPER-LICENSE-AUDIT.md with model/voice-specific evidence, hosted service terms, dataset provenance, attribution requirements, evidence checklist and explicit no-activation scope.
- Gemini current documented TTS models: gemini-3.8-flash-tts, gemini-3.8-flash-lite-tts. Indonesian is in the supported language table; Sundanese is not listed. No exact Google voice ID was selected, so manifests use a deliberately non-routable pending placeholder.
- Material Google policy finding: Gemini API Additional Terms effective 2026-03-23 require API users to be 18+ and prohibit use as part of applications directed to or likely accessed by under-18s. LYCEUM's education product includes children, so Gemini is blocked for embedding in LYCEUM pending written Google clarification or a genuine adult-only product boundary. Unpaid services may use prompts/responses to improve Google services and human reviewers may read/process them; do not submit sensitive, confidential or personal information. Google does not claim ownership of generated content, but customer remains responsible and applicable law may require attribution. Voice replication needs consent audio; custom voice TTLs are documented.
- Kokoro official hexgrad/Kokoro-82M model card declares Apache-2.0 weights; inference code MIT; espeak-ng dependency GPL-3.0. Official voice list covers English US/UK, Japanese, Mandarin, Spanish, French, Hindi, Italian and Brazilian Portuguese; Indonesian/Sundanese are absent. Training data description is broad, with named Koniwa CC-BY-3.0 and SIWIS CC-BY-4.0 sources, but no complete per-voice dataset manifest. No id/su manifest is created.
- Piper News TTS lineage correction: current id_ID-news_tts-medium MODEL_CARD links to Kaggle Indic TTS Malayalam Speech Corpus and says fine-tuned from U.S. English Lessac. Its Indonesian model lineage and dataset rights are unexplained. Previous note tying it to s-sakti/data_indsp_news_tts CC-BY-NC-SA-4.0 was unsupported by the current card and is withdrawn. The separate INDspeech dataset does declare NC-SA, but that license is not attributed to this Piper voice absent lineage evidence. News TTS is now UNKNOWN / REVIEW_REQUIRED, not DENY on the earlier basis.
- Piper Indo Goreng: PiperHub lists one speaker (voice-0), 22,050 Hz, no related dataset and license unspecified. Engine MIT does not grant rights to the voice ONNX model. Keep UNKNOWN / REVIEW_REQUIRED.
- Updated config/ainun-tts-license-manifests.json with two Gemini model placeholders and corrected Piper News TTS source/provenance. Updated config/ainun-tts-provider-registry.json with Gemini, Kokoro and Piper capabilities, policy restrictions, unsupported languages, data handling and explicit runtimeEnabled=false / monetizedEligible=false.
- Added scripts/test-ainun-tts-provider-catalog-audit.mjs, package script test:ainun-tts-provider-catalog-audit, and CI workflow step. Tests check model IDs, language exclusions, child/data restrictions, corrected Piper lineage, unknown voice rights and disabled runtime/monetization.
- Updated docs/AINUN-TTS-LICENSE-GATE.md and docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md to reflect current decisions and withdraw stale Piper News TTS license attribution.
- CI for the updated catalog and tests must be checked against the final branch commit before claiming success. Static tests cannot provide legal clearance or prove live voice quality.
- No API call, model download, dependency installation, model load, runtime/service activation, worker execution, audio synthesis, billing activation, merge, deployment or release occurred. PR #11 remains Draft/open/unmerged.
- Next: verify CI; if all static fixtures pass, retain Gemini/Kokoro/Piper as blocked or review-required until written rights evidence and product-policy clearance arrive. Do not enable any provider from metadata alone.


- Final repository verification for this audit: PR #11 head is 4d651605f044c137eb5e06dcdf32ed63f3674164 on ainun/voice-orchestrator-tests; PR remains open/Draft/unmerged. Re-fetched manifests, registry, catalog fixture, package script, workflow, audit docs and continuity checkpoint from that head.
- CI is configured with the new provider catalog audit step, but the GitHub workflow-run lookup returned no PR-triggered runs for this exact final head and the combined commit status returned an empty status list. Therefore CI for this audit is **PENDING / NOT VERIFIED**; do not claim the new fixtures passed. Earlier CI successes apply to earlier code, not this new catalog commit.
- Latest changes after the first metadata audit commit pin Kokoro v1.0 full published SHA-256 and VOICES.md commit, Piper News metadata commit plus ONNX MD5 (identification only), and correct Indo Goreng repository identity.



### 2026-12-01 — CI verification and Indonesian/Sundanese TTS candidate audit

- Re-fetched PR #11 and branch state. PR remains open, Draft, unmerged; current HEAD at verification was `2ff13b47f77456b573d5b4a0734b503e8760b11e`, base `ainun/voice-intelligence-auth-reconcile`.
- GitHub Actions run `46488363479` for this exact HEAD completed with conclusion `success`. All eight steps passed: manifest/provider registry validation, synthetic license fixtures, Gemini/Kokoro/Piper catalogue/provenance audit, provider-selection/task-router integration, and full TTS enqueue/narration/worker dispatch audit. An earlier run `46487536344` failed in provider-selection on a prior checkpoint; the current HEAD run is the final verified result. No code/policy correction was needed at this verification step.
- Added `docs/INDONESIAN-SUNDANESE-TTS-CANDIDATE-AUDIT.md` (commit `124dda190de40f3fecac0e484da6b1ff116fb8bd`) with evidence and decisions for Laras/Pocket TTS Indonesian, LEMAS-TTS, Jalak/OpenSLR SLR44, Qwen3-TTS Sundanese fine-tune, TTS-Indonesia-Gratis and CSM-1B Indonesian fine-tune.
- Candidate finding: Laras + Pocket TTS Indonesian is the strongest Indonesian-only option found. Upstream declares Laras code MIT OR Apache-2.0 and Pocket TTS Indonesian weights CC-BY-4.0; its model card attributes 502 hours/298,652 utterances to LEMAS and states CC-BY-4.0, with Common Voice 22.0 CC0 example prompts. Commercial use is allowed subject to attribution, link and change notices. It is Indonesian-only, and model quality has documented limitations. Keep AINUN manifest REVIEW_REQUIRED until exact immutable revisions/hashes, selected voice prompt rights, dependency notices and qualified review are recorded.
- Sunda finding: Jalak/OpenSLR SLR44 has 4,213 Sundanese clips / 41 speakers under CC-BY-SA-4.0. This license permits commercial use but imposes attribution and ShareAlike on distributed adaptations. The matching `maiaid/jalak-model` page is MIT-labelled but has an empty model card and invalid config warning; exact checkpoint/data lineage and how ShareAlike applies to distributed weights are not resolved. Qwen3 community Sundanese fine-tune similarly declares Apache-2.0 while using SLR44 CC-BY-SA-4.0; keep REVIEW_REQUIRED pending legal/provenance review.
- Excluded: TTS-Indonesia-Gratis README explicitly says “DO NOT USE FOR COMMERCIAL PURPOSES”; MIT applies to application code, not an override for model/data restrictions. CSM-1B Indonesian fine-tune declares Apache-2.0 but its linked Octava dataset page has no verifiable license, so voice/data rights remain unknown. LEMAS-TTS supports Indonesian, not Sundanese, under CC-BY-4.0.
- Final candidate conclusion: no fully evidenced, production-approved bilingual Indonesian + Sundanese TTS provider has been identified. No provider was added/promoted in the registry and no policy gate was relaxed. All providers remain `runtimeEnabled: false` and `monetizedEligible: false`.
- No model download, dependency installation, model load, runtime/service start, inference, audio generation, paid activation, merge, deployment or release occurred. PR #11 remains Draft/open/unmerged.
- Next: retain fail-closed policy. If continuing research, seek written rights/lineage for a specific Sundanese checkpoint or design a clean training path using rights-cleared audio, then require native-speaker quality tests and immutable artifact pins before any registry change.


### 2026-12-01 — Deep Jalak / OpenSLR SLR44 / Qwen3-TTS Sundanese rights audit

- Added detailed evidence section to `docs/INDONESIAN-SUNDANESE-TTS-CANDIDATE-AUDIT.md`, commit `caf852989d453b3ff6e6536966f455e59ea7d588`. Documentation only; no manifests, registry, runtime flags or license-gate policy changed.
- New Jalak checkpoint identified: `anak10thn/jalak-vits-multispeaker-slr44`, model card revision initially added at `cc4d61247ef946aa39bc59f369500f863d13c3a3`, later repo tree shows commit `080d8cb`. Card says fine-tune from 83-speaker `jalak-model` + 41 SLR44 Sundanese speakers, 124 total, and explicitly labels the result CC-BY-SA-4.0 while noting base model/original dataset licenses still apply. Reported recipe: ~12.6k original clips + ~4.2k SLR44 clips, one epoch. New 41 speakers have only weak sanity-check evidence, not rigorous perceptual evaluation.
- Critical base lineage: `maleo-ai/jalak` dataset card documents that two base speakers (Ardi/Gadis) are ~2,000 synthetic Azure TTS samples each, not redistributed in the dataset due to Azure restrictions, but their embeddings remain in the pretrained `jalak-model`. Historical dataset card revision `fb0626337973f4bb816b9f116d474114785dfbe0` described `maiaid/jalak-model` as a byte-identical re-upload of Wikidepia/indonesian-tts v1.2. Wikidepia README explicitly says “DO NOT USE FOR COMMERCIAL PURPOSES” and v1.2 training includes audiobook, Azure TTS and Javanese/Sundanese data. The current `maiaid/jalak-model` HF label MIT plus empty README/invalid config does not resolve upstream rights. Do not monetize or distribute this Jalak lineage until the upstream non-commercial restriction, Azure-derived embeddings/data and audiobook rights are resolved in writing. Isolating speaker IDs alone may not remove influence from shared weights.
- SLR44 official OpenSLR page confirms Sundanese TTS dataset, collected by Google with Universitas Pendidikan Indonesia, CC BY-SA 4.0, paper citation SLTU 2018. CC BY-SA permits commercial use but requires attribution and, for shared Adapted Material, BY-SA-compatible licensing and no additional downstream restrictions/DRM. License does not itself grant publicity/privacy/personality rights. Mozilla Common Voice docs currently describe Common Voice recordings/sentences as CC0 and contributor assurances, but SLR44 is explicitly distributed as CC BY-SA 4.0; preserve the SLR44 license in AINUN provenance and do not assume CC0 replaces it. Public pages do not provide individual speaker release records or explicit commercial voice-cloning consent; request written confirmation from dataset custodian or new speaker consents.
- Qwen3 Sundanese fine-tune `alkhrzmy/qwen3-tts-0.6b-sundanese`: card declares Apache-2.0, base `Qwen/Qwen3-TTS-12Hz-0.6B-Base` (Apache-2.0), female-only SLR44, one speaker label, four epochs. Apache on the base does not resolve the SLR44 data terms. Whether model weights are Adapted Material under CC BY-SA is fact-specific/legal question; the uploader's Apache label cannot automatically waive upstream obligations. Missing immutable dataset/model/tokenizer hashes, training-code commit, clip split/lineage and speaker consent; card example has inconsistent model ID/language auto. Keep REVIEW_REQUIRED and no distribution/monetization pending counsel and evidence.
- Recommended lawful path: build a new Sunda model from a clean commercially licensed base and rights-cleared SLR44 after written clarification of training/voice-synthesis rights; if the model is adapted material, accept CC BY-SA-compatible distribution and no incompatible DRM/closed-weight terms. Cleaner long-term option is directly recorded Sunda speech with explicit written consent for TTS training, voice likeness/synthesis, commercial use and distribution. Native-speaker quality testing is required (orthography, IPA/G2P, loma/lemes, dialect, numbers, names, code-switching, prosody).
- All findings are documentary; no model downloads, dependencies, runtime/services, inference or audio generation. No provider status/policy changes, no merge, deployment or release.
- PR #11 remains open/Draft/unmerged; re-fetch current head before next action.

### 2026-11-30 — PSD binary parser fixture expansion and CI verification

- Resumed by re-fetching this checkpoint, branch ainun/phase-2-integration, current HEAD, recursive tree, and relevant Aidan authoring/export validators.
- Confirmed prior HEAD bb28700b8e98bf6a54f9053b0f2766b5c0194f5e; latest prior CI run #379 (46440523206) completed with conclusion success.
- Audited the PSD binary acceptance parser, PSD visual-QC contract, PNG export acceptance contract, and Head & Face nine-layer export validation contract. These are structural/acceptance gates only; they do not represent real artwork or completed visual QC.
- Expanded scripts/test-aidan-psd-binary.ts with in-memory rejection fixtures for wrong bit depth, non-RGB color mode, invalid document channel count, missing/unexpected content layer names, and missing/unexpected PSD folder names. No PSD artwork or placeholder files were created.
- First test commit 6ef13a8174373bf5ba3fe9d1aff32b116b1f1f12 triggered CI run #402 (46449762232), which failed only at the new PSD binary parser fixture step. The cause was incorrect test expectations: the validator correctly classified differences as unexpected/missing entries in the opposite direction from two assertions.
- Corrected the fixture expectations in commit 3c44fa30d93c5a05fee3b938224ab21d7f8e66d3. CI run #403 (46449849219) completed with conclusion success; TypeScript, PNG integrity tests, existing project validators, PSD authoring contract, expanded PSD binary fixtures, PSD visual-QC contract, PNG-pack fixtures, pivot contract/fixtures, render integrity, timeline validation, and production build all passed.
- Re-fetched the branch after the correction; HEAD is 3c44fa30d93c5a05fee3b938224ab21d7f8e66d3. No merge, deployment, release, or paid service activation occurred.
- Image-generation attempt for the next high-resolution Aidan artwork candidate was blocked by the tool's package quota. No image was generated. Continue FREE-FIRST non-image work until image generation is available; do not claim a reset beyond the tool's stated availability.
- Production artwork gate remains NOT VERIFIED: the two co-equal canonical poster PNGs are identity authority, but their binary bytes remain unavailable through the GitHub connector for native-pixel contour tracing in this workflow. No final editable 24-layer PSD, 24 independent RGBA PNG exports, measured pivots, or production rig-raster-manifest.json exists.
- Next: when image generation is available, create a high-resolution neutral/front Pak Guru Aidan artwork candidate against the two approved canonical posters, then review before authoring the real 24-layer PSD. In parallel, preserve the binary/PNG/QC validators and do not fabricate contours, masks, pivots, or production exports.
