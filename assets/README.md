# LYCEUM | IX — Visual Asset Library

This directory is the shared archive for project-specific visual assets.

## Rules

- Archive every LYCEUM | IX image generated or supplied for project work as part of the same task whenever its binary file is available.
- Keep master/original files intact; revisions get new versioned filenames.
- Work on a feature branch and use a PR for review. No direct commits to `main` without CEO approval.
- Mark assets as `draft`, `review`, or `approved`; only CEO-approved references are authoritative.
- Keep unused candidates for now. Cleanup is deferred.
- Record source, date, version, intended use, and any reference dependencies in `manifests/visual-assets.json` (create the manifest when the first binary asset is archived).

See [the full asset archiving policy](../docs/ASSET_ARCHIVE_POLICY.md).

## Suggested layout

- `generated/characters/pak-guru-aidan/`
- `generated/characters/kristoper-asnawi/`
- `generated/characters/asep-sekelekton/`
- `generated/props/`
- `generated/backgrounds/`
- `generated/thumbnails/`
- `generated/posters/`
- `generated/diagrams/`
- `generated/animation-frames/`
- `reference/approved/`
- `reference/source-notes/`
- `manifests/`

Create folders as needed; avoid empty placeholder directories.

## Important implementation note

A rendered preview is not the same as a committed repository file. The archive step is complete only after the exact binary file is present in GitHub and its path/commit has been verified. If binary bytes are not available to the assistant's GitHub workflow, report the blocker and request an upload rather than claiming success.
