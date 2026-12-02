# LYCEUM | IX — Visual Asset Archiving Policy

**Status:** Active project convention  
**Applies to:** Every image or visual asset generated specifically for LYCEUM | IX, including character artwork, props, backgrounds, thumbnails, posters, diagrams, concept art, and animation frames.

## Default rule

A project-specific visual is not considered archived or delivered until its original output file is committed to the shared GitHub repository, or an explicit blocker is recorded. The archive step is part of the same work session as image creation whenever the exact output bytes are available.

## Collaboration and branch rules

1. Use the shared repository `wildanarwani8-oss/LYCEUM-IC-V2`.
2. For the current Pak Guru Aidan workstream, use `ainun/phase-2-integration` unless a newer CEO-approved branch instruction supersedes it.
3. Do not write directly to `main`. Do not merge, deploy, publish, or release without explicit CEO approval.
4. Preserve originals and approved canonical references. Revisions receive new versioned filenames.
5. Use commits and pull requests as the shared review/audit trail for all three collaborators. Inspect the branch head before writing and never overwrite another collaborator's work blindly.
6. Record source, date, version, intended use, status (`draft`, `review`, or `approved`), and provenance/hash for each meaningful asset batch.
7. Do not commit credentials, private user data, or unrelated personal images. Confirm rights/licensing for third-party material before production use.

## Suggested repository layout

```text
assets/
  README.md
  generated/
    characters/
      pak-guru-aidan/
      kristoper-asnawi/
      asep-sekelekton/
    props/
    backgrounds/
    thumbnails/
    posters/
    diagrams/
    animation-frames/
  reference/
    approved/
    source-notes/
  manifests/
```

Create folders only when actual files are ready; do not add empty placeholder directories. Keep source formats where possible (PNG, PSD, Krita, etc.). SVG is not a substitute for official character artwork.

## Naming convention

`<project>-<subject>-<asset-kind>-v<major>.<minor>-<status>.<ext>`

Example: `kelas-santai-pak-guru-aidan-character-sheet-v1.0-review.png`

Avoid ambiguous names such as `final.png`, `final2.png`, or `newest.png`.

## Archive workflow

1. Generate or receive the visual.
2. Preserve exact original bytes; do not resize, recompress, or alter the master unless requested.
3. Assign a descriptive filename and asset ID.
4. Commit the binary under the appropriate `assets/` path and update `assets/manifests/visual-assets.json` (create the manifest with the first archived batch).
5. Verify the exact path, file size, and commit/PR before reporting completion.
6. If the image-generation interface or available GitHub connection does not expose transferable binary bytes, state the blocker and request an upload. A rendered preview or Library entry alone is not proof that the binary is in GitHub.

## Retention

Keep drafts and unused candidates for now. Cleanup, deduplication, and deletion are deferred until the CEO/team defines a retention policy.

## Official-reference protection

Never overwrite or silently replace approved canonical references. Keep their hashes and provenance. Mark unapproved outputs as drafts; only explicit CEO approval changes an asset to authoritative status.
