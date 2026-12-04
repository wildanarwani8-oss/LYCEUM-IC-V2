# LYCEUM | IX — Free Native PSD Editor Route Validation

Date: 2026-12-04 (Asia/Jakarta)  
Repository: `wildanarwani8-oss/LYCEUM-IC-V2`  
Branch: `ainun/trio-parallel-production-2026-12-04`  
Status: SOFTWARE CAPABILITY VERIFIED / EXECUTION ENVIRONMENT BLOCKED

## Decision

A free native-editor route is technically viable, but it is not yet executable inside the current production container.

**Primary candidate: Krita**
- Official Krita documentation states that PSD import/export supports raster layers, blending modes, layer styles, vector shapes, text layers, layer groups, and transparency masks.
- Krita's own manual warns that PSD is not a perfect interchange format and recommends retaining Krita's native `.kra` as the editable working master.
- For LYCEUM, the safe deliverable model is therefore: preserve a native `.kra` master as the source of truth, export a layered PSD interchange copy, then reopen that PSD and verify layer count, names, visibility, alpha, dimensions, and composite parity. If the downstream LYCEUM contract strictly requires PSD as the sole master, that requirement must be tested against the actual target editor before acceptance.

**Secondary candidate: GIMP**
- Official GIMP documentation lists PSD as an import/export format and records continued PSD compatibility improvements in GIMP 3.x.
- GIMP is a viable alternate for raster-layer authoring, but its PSD compatibility should be validated against the exact layer features used by the rig.

## Evidence from official documentation

- Krita PSD support: https://docs.krita.org/en/general_concepts/file_formats/file_psd.html
- Krita native save workflow: https://docs.krita.org/en/user_manual/working_with_images.html
- GIMP PSD import/export support: https://developer.gimp.org/core/standards/images/
- GIMP 3.0 PSD compatibility updates: https://www.gimp.org/release-notes/gimp-3.0.html

These documents establish software capability, not successful execution in this container.

## Runtime inspection

The active workspace is Debian GNU/Linux 13 (trixie), running as root with approximately 30 GB free disk at inspection time.

Observed executables:
- Inkscape: `/usr/bin/inkscape`
- ImageMagick: `/opt/imagemagick/bin/magick` and `convert`
- GIMP: not installed
- Krita: not installed
- Flatpak: not installed
- Snap: not installed

APT package indexes are empty and no configured package sources were found under the inspected APT source locations. Therefore, the editor cannot be installed through the configured package manager in this runtime without first adding package sources or acquiring a trusted installer. No external download or paid service has been activated.

ImageMagick's PSD coder is present, but this is not a native GUI editor and cannot satisfy the editor open-save-close-reopen acceptance test by itself.

## Required editor validation procedure

Before production PSD authoring is marked unblocked:

1. Acquire Krita or GIMP from its official distribution channel in an environment where installation is authorized and available at Rp0.
2. Record exact application version, installer/package source, and SHA-256.
3. Create a controlled test document with at least three raster layers, one nested group, transparency, and distinct visibility states.
4. Save native `.kra` (Krita) or `.xcf` (GIMP), export PSD, close the editor, and reopen the PSD in the same editor.
5. Verify layer names/order/group nesting, visibility, canvas dimensions, alpha, and composite pixel parity.
6. Reopen the PSD in the intended LYCEUM downstream consumer if available. Record any unsupported features.
7. Keep the native working master plus PSD interchange copy; do not silently discard either.
8. Only after this test passes, author character semantic layers using the approved source references.

## Production consequence

No character PSD or semantic PNG export is claimed by this validation. The current runtime is blocked on installing or accessing a native raster editor. Do not use ImageMagick PSD output, file extension renaming, or fabricated layer metadata as a substitute.

## Rp0 and governance

- No purchase, paid license, hosted GPU, subscription, or billable API was used.
- No main-branch change, merge, deployment, release, or publication was performed.
- This is an evidence and route-selection record, not CEO visual approval.
