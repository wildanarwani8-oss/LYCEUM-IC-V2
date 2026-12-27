# LYCEUM Character Photo Library

Status: CONSOLIDATION IN PROGRESS

This is the single parent directory for LYCEUM character photo masters and production references.

## Directory policy

- `00-FOUNDER/` — Founder portrait master and approved references. Locked identity; never replace without explicit approval.
- `01-AINUN-CORE/` — AINUN CORE approved portrait/emblem references.
- `02-LIVING-AGENTS/` — all Living Agent character portraits, grouped by character.
- `03-TRIO-KELAS-SANTAI/` — Pak Guru Aidan, Kristoper si Oren, and Asep si Tengkorak. Locked identities; never replace without explicit approval.
- `99-UNVERIFIED-AND-DRAFTS/` — drafts and unverified references; never treat these as approved masters.

## Important migration rule

Do not delete or move existing assets until every code/document reference has been inventoried and updated. Preserve existing files and hashes. During migration, keep a source-to-destination manifest and verify every copied file byte-for-byte.

## Initial repository inventory

Existing character-related image files are currently distributed across:
- `assets/generated/characters/pak-guru-aidan/`
- `public/assets/aistudio/`
- `public/assets/characters/`
- `src/assets/images/`

The existing Aidan/trio files include drafts and analysis crops. Their presence does not certify them as final approved master assets. The Founder portrait and complete 17 Living Agent portrait set are not yet verified in this repository inventory.

## Acceptance criteria

1. All approved character photo masters are discoverable under this parent directory.
2. Drafts and unverified files are clearly separated from approved masters.
3. All application references resolve after migration.
4. No locked identity is overwritten.
5. Source-to-destination manifest records original path, new path, SHA-256, status, and verification.
