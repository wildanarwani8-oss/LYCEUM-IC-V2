# LYCEUM | IX — Visual Asset Archiving Policy

**Status:** Active project convention  
**Applies to:** Every image or visual asset generated specifically for LYCEUM | IX, including character artwork, props, backgrounds, thumbnails, posters, diagrams, concept art, and animation frames.

## Default rule

A project-specific visual is not considered archived or delivered until its original output file is committed to the shared GitHub repository, or an explicit blocker is recorded. The assistant should make the archive step part of the same work session as image creation whenever the output bytes are available.

## Repository and collaboration rules

1. Use the shared repository `wildanarwani8-oss/LYCEUM-IC-V2`.
2. Commit to the active feature/development branch and deliver through the existing PR workflow. Never write directly to `main` unless the CEO explicitly approves that change.
3. Preserve the original generated file. Do not silently overwrite official references or approved assets.
4. Use a new versioned filename for revisions; keep earlier versions until the CEO/team later decides what can be retired.
5. Include a short README or manifest entry for each meaningful asset batch: asset ID, title, character/project, file path, creation date, source/tool, version, intended use, status (draft/reviewed/approved), and reference dependencies.
6. Use descriptive commit messages. Keep commits small enough for the three collaborators to review.
7. Do not commit credentials, private user data, or unrelated personal images. Confirm that external/reference material is licensed or authorized for project use before treating it as production-ready.
8. If an asset is not approved, label it `draft` or `review`; do not represent it as official.

## Suggested directory layout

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

Create only the subfolders needed for actual assets. Keep the original source format where possible (PNG, PSD, Krita, etc.); do not substitute SVG for official artwork unless the CEO specifically approves it.

## Naming convention

Use lowercase kebab-case and explicit versions:

`<project>-<subject>-<asset-kind>-v<major>.<minor>-<status>.<ext>`

Example: `kelas-santai-pak-guru-aidan-character-sheet-v1.0-review.png`

Do not use ambiguous names such as `final.png`, `final2.png`, or `newest.png`.

## Archive workflow

1. Generate or receive the visual.
2. Preserve the exact output bytes; do not resize, recompress, or alter the master unless requested.
3. Assign a unique descriptive filename and asset ID.
4. Add the file under the appropriate `assets/` path and update the manifest/index.
5. Verify the committed path and inspect the GitHub commit/PR result.
6. Report the exact GitHub path and commit/PR link to the CEO.
7. If the image tool does not expose a transferable file or the GitHub integration cannot accept the binary payload, state that clearly and request the image be attached/uploaded. Never claim an asset was saved when only a preview was generated.

## Retention

Keep generated drafts and unused candidates for now. Do not perform cleanup, deduplication, or deletion until the CEO/team defines a retention policy. The goal at this stage is shared traceability, not aggressive pruning.

## Collaboration

Treat Git history as the shared audit trail for the three collaborators. Use branches and pull requests for reviewable changes, avoid force-pushes, and never overwrite another collaborator's work without inspecting the current branch state first.
