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

## CP-04 branch and archive search

On 2026-12-27, all 45 repository branches were enumerated and their recursive Git trees inspected (all responses complete, not truncated). No attributable Founder portrait, AINUN CORE portrait, or portrait for the other 15 Living Agents was identified. Existing Aidan references/provisional rig and Kristoper/Asep SVG prototypes remain the only character-specific visual material found in this scope.

The root archive `LYCEUM-IX-gambar-terbaru-under-200KB.zip` contains 11 entries. A generic male-professional-with-glasses sheet appears by filename, but it is not evidence of Founder identity; a corresponding Aidan-labeled sheet already exists in the repository, and the archive entry was not independently extracted for binary comparison. Aidan-named ZIP archives were not promoted to character masters.

No new target portraits were copied during CP-04 because none met the identity-evidence threshold. Full branch/archive scope and per-agent results are recorded in the [classification register](00-README-ASSET-REGISTER/ASSET-CLASSIFICATION-REGISTER.md). This finding is limited to the inspected repository branches and archive listings.

## Acceptance criteria

1. All approved character photo masters are discoverable under this parent directory.
2. Drafts and unverified files are clearly separated from approved masters.
3. All application references resolve after migration.
4. No locked identity is overwritten.
5. `99-UNVERIFIED-AND-DRAFTS/ASSET-MIGRATION-MANIFEST.json` records source path, destination path, Git blob SHA, size, and status. SHA-256 checksums have not been generated.
