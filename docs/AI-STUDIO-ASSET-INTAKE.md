# Google AI Studio — LYCEUM IX Asset Intake Bridge

**Purpose:** make the existing Google AI Studio project and its official reference assets inspectable from the LYCEUM repository workflow without re-uploading each image individually.

## Verified checkpoint (2026-11-30)

- Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
- Working branch: `ainun/phase-2-integration`
- Verified branch head: `75594c11bf462d6d6d633c04ce01bf9ab113bae7`
- Latest recorded workflow: `46343110777` — completed successfully.
- The repository tree contains one image under `public/assets`: `public/assets/aistudio/Lambang_Aquila_Emas_Legio_IX_Hispana_48502a6d.png`. This is the approved project emblem, not Pak Guru Aidan character artwork.
- No Pak Guru Aidan PSD, Stage 2A ZIP, or per-part PNG exports were found in the verified repository tree.
- The shared AI Studio editor URL could not be inspected from this session. Treat its contents as **unverified**, not absent.

## Preferred transfer path: AI Studio ↔ GitHub

Google AI Studio Build supports linking an existing GitHub repository and two-way synchronization.

1. Open the LYCEUM app in Google AI Studio.
2. Open **Settings → GitHub**.
3. Link the existing repository `wildanarwani8-oss/LYCEUM-IC-V2` using the GitHub account that has repository access.
4. Check the selected branch before syncing. Prefer a dedicated review branch if the app offers branch selection; do not push directly to a protected/default release branch.
5. Review the proposed file changes and ensure the official Pak Guru Aidan reference assets are included in the project files or repository paths.
6. Push/sync only the intended project source and reference assets. Do not include API keys, access tokens, or local `.env` secrets.
7. Once synced, verify the resulting commit and inspect the actual files before changing any production status.

Official guide: https://ai.google.dev/gemini-api/docs/aistudio-build-mode

## Alternative transfer path: one project ZIP

If GitHub linking is unavailable, use AI Studio's project download/export option to obtain one ZIP of the project. Upload that ZIP once; do not upload each reference image separately. Inspect its file list and hashes before accepting any source asset.

Do not deploy to Cloud Run or enable paid services as part of asset intake.

## Pak Guru Aidan production gates remain unchanged

The following are still required before production rig acceptance:

- Canonical character identity source is verified from actual source bytes.
- Editable PSD has exactly 24 real content layers in five groups.
- Hidden/occluded anatomy is reconstructed.
- Exactly 24 aligned, non-empty 900×1200 RGBA PNG exports are present.
- PSD binary validation, PNG-pack validation, and human visual QC pass.
- Eight pivots have two independent evidence-backed measurements each.
- Only then may the production pivot report and runtime manifest be accepted.

The 1800×2400 PSD master canvas remains **proposed**, not an approved final dimension. Do not infer pivots, substitute flattened artwork, create placeholder production files, or mark any production gate passed from CI fixtures alone.

## Operating constraints

- Preserve approved CEO decisions and Pak Guru Aidan's identity.
- Do not redo completed raster-rig foundation work.
- Do not merge, deploy, publish, release, or incur paid costs without explicit CEO approval.
- Do not request or expose credentials. Use authorized GitHub account access.
