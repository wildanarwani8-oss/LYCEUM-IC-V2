# Phase 2 Integration QA Gate

This checklist is the validation contract for `ainun/phase-2-integration`.

## Automated checks

The integration CI workflow must pass:

- TypeScript validation (`bun run lint`)
- Character motion validation (`bun run validate:motion`)
- AINUN registry and orchestration validation
- Trio motion validation
- Speech viseme validation
- Presentation asset validation
- Production build (`bun run build`)

## Manual production gates

Do not mark Phase 2 complete until all items below are demonstrated in the deployed or reproducible production runtime:

1. Pak Guru Aidan, Kristoper Asnawi, and Asep Sekelekton render consistently in both 16:9 and 9:16.
2. Opening, Materi Utama, and Closing can each be edited and rendered independently.
3. The render queue refuses to start if any segment is missing narration audio.
4. Each segment MP4 and 3GP contains audible narration and decodes cleanly.
5. Subtitle files exist, remain within safe areas, and are synchronized to the full narration.
6. Full Video correctly joins all three segments and preserves audio/subtitle continuity.
7. QC reports every required technical check accurately; dialogue completeness remains NOT_VERIFIED until independent speech-to-text comparison confirms the spoken words.
8. Playback has been manually checked on the intended target devices and aspect ratios.

## Release boundary

- This branch and its PR target only `ainun/phase-2-integration`.
- Do not merge to `main` or deploy without separate CEO approval.
- Paid/cloud provider activation remains subject to explicit approval.
