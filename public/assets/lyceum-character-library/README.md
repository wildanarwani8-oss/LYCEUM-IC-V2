# LYCEUM Character Photo Library

Status: INITIAL IMAGE COPY AND CLASSIFICATION COMPLETE — MASTER APPROVAL AND REFERENCE MIGRATION PENDING

This is the single parent directory for LYCEUM character photo masters and production references.

## Directory policy

- `00-FOUNDER/` — Founder portrait master and approved references. Locked identity; never replace without explicit approval.
- `01-AINUN-CORE/` — AINUN CORE approved portrait/emblem references.
- `02-LIVING-AGENTS/` — all Living Agent character portraits, grouped by character.
- `03-TRIO-KELAS-SANTAI/` — Pak Guru Aidan, Kristoper si Oren, and Asep si Tengkorak. Locked identities; never replace without explicit approval.
- `99-UNVERIFIED-AND-DRAFTS/` — drafts and unverified references; never treat these as approved masters.

## Important migration rule

Original files remain in place; this phase created central copies only. Do not delete or move originals or change application references until every code/document reference has been inventoried and updated. The manifest records source path, destination path, original Git blob SHA, file size, and unverified status. All 69 destination entries were checked against their original Git blob SHA; because each destination reuses the same Git blob object, file bytes are identical without recompression.

## Initial repository inventory

Existing character-related image files are currently distributed across:
- `assets/generated/characters/pak-guru-aidan/`
- `public/assets/aistudio/`
- `public/assets/characters/`
- `src/assets/images/`

Initial copy: 69 image files from the four source locations above, placed under `99-UNVERIFIED-AND-DRAFTS/` in source-grouped folders. This includes drafts, analysis crops, duplicate exports, and Studio backdrop references. They are consolidated for discovery only—not approved masters. Founder portrait and the complete 17 Living Agent portrait set remain unverified.

## Classification checkpoint

See [`00-README-ASSET-REGISTER/ASSET-CLASSIFICATION-REGISTER.md`](00-README-ASSET-REGISTER/ASSET-CLASSIFICATION-REGISTER.md) for the 69-file register. The initial `main` inventory contains 69 image files, 40 unique Git blob objects, and 24 exact duplicate/mirror groups. A later supplemental copy adds the provisional Aidan rig package (one PSD, 24 part PNGs, a composite PNG, and a contour-review PNG) plus its evidence. Four Aidan/Trio character sheets are retained as identity-reference candidates only; none is certified as the final production master. Founder, AINUN CORE portrait, and other Living Agent portraits were not found in this 69-file inventory. The AINUN emblem is a separate identity asset, not a portrait. A provisional Aidan 24-layer package from `ainun/trio-final-psd-production` is archived under `99-UNVERIFIED-AND-DRAFTS/05-AIDAN-PROVISIONAL-RIG-2026-12-02/`; see its README and source manifest. It is not owner-approved.

## Acceptance criteria

1. All approved character photo masters are discoverable under this parent directory.
2. Drafts and unverified files are clearly separated from approved masters.
3. All application references resolve after migration.
4. No locked identity is overwritten.
5. `99-UNVERIFIED-AND-DRAFTS/ASSET-MIGRATION-MANIFEST.json` records source path, destination path, Git blob SHA, size, and status. SHA-256 checksums have not been generated.
