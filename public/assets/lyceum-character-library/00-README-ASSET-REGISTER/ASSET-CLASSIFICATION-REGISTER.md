# LYCEUM Character Asset Classification Register

Status: INITIAL INVENTORY WITH CP-06 FOUNDER-APPROVED FINAL MASTER ADDENDUM

Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
Branch: `feature/lyceum-character-library-consolidation`

## Summary

- Inventory: 69 image files copied from existing repository locations.
- Unique Git blob objects: 40.
- Exact duplicate/mirror groups: 24.
- Byte identity of each central copy was checked by matching its Git blob SHA to the source.
- This classification is repository triage, not a CEO approval or a declaration of final production masters.

## Classification counts

- `CHARACTER_PORTRAIT_CANDIDATE`: 1
- `LEGACY_EMBLEM_REFERENCE`: 1
- `LOCKED_AIDAN_IDENTITY_REFERENCE`: 2
- `LOCKED_TRIO_IDENTITY_REFERENCE`: 2
- `PRESENTATION_OR_POSTER_REFERENCE`: 6
- `STUDIO_BACKGROUND`: 3
- `SUPPORTING_OR_UNCLASSIFIED`: 22
- `WORKING_OR_ANALYSIS_ASSET`: 32

## Identity reference candidates

| Asset | Classification | Decision |
|---|---|---|
| `public/assets/aistudio/Lembar_Karakter_Pak_Guru_Aidan_ea2382c9.png` | Pak Guru Aidan expressions/poses sheet | `REFERENCE_CANDIDATE_NOT_APPROVED` |
| `public/assets/aistudio/Lembar_Referensi_Karakter_Pak_Guru_Aidan_fcd91101.png` | Pak Guru Aidan full character reference sheet; artwork claims 24-layer workflow | `REFERENCE_CANDIDATE_NOT_APPROVED` — source PSD/layers not present in this repo inventory |
| `public/assets/aistudio/Lembar_Karakter_Master_Kelas_Santai_c7a1f68c.png` | Trio master-character reference sheet | `REFERENCE_CANDIDATE_NOT_APPROVED` |
| `public/assets/aistudio/Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png` | Alternate Trio character reference sheet | `REFERENCE_CANDIDATE_NOT_APPROVED`; compare against the other sheet before selecting a canonical reference |

These four sheets are retained as reference candidates only. The Trio sheets show distinct layouts/visual details, so this register deliberately does not choose one as the canonical master.

## Gaps and cautions

- Founder portrait master: `NOT_FOUND_IN_THE_45-BRANCH_SCAN_AND_REVIEWED_ARCHIVES`.
- AINUN CORE character portrait: `NOT_FOUND_IN_THE_45-BRANCH_SCAN_AND_REVIEWED_ARCHIVES`. The separate official emblem is not a portrait.
- Other Living Agent portraits: `NOT_FOUND_IN_THE_45-BRANCH_SCAN_AND_REVIEWED_ARCHIVES`.
- Trio: identity reference sheets are present, but editable layered source and a verified production export set are not established.
- Pak Guru Aidan: a separate production branch contains a provisional 24-layer PSD, 24 RGBA part PNGs, a composite preview, and provisional technical evidence. These have now been copied into `99-UNVERIFIED-AND-DRAFTS/05-AIDAN-PROVISIONAL-RIG-2026-12-02/`; they are not owner-approved final masters. The source reports a provisional technical pass, but the PSD SHA-256 conflict, native-editor round-trip, independent visual review, and owner visual approval remain open.
- `Lambang_Aquila...Legio_IX_Hispana...` is classified as a legacy emblem reference only. It is not the approved LYCEUM eagle logo and must not imply institutional/historical succession.
- Duplicate paths are preserved for now. No duplicate deletion, source deletion, or application-reference update is authorized by this classification.

## Complete file-by-file register

| Source path | Category | Status | Git blob SHA | Duplicate of |
|---|---|---|---|---|
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-alpha-qc-comparison-561583c9-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `5cf992335da66ea3b66c0eaf4f46c01d3719a135` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-body-only-headless-ee9a4654-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `f3332315f1762ad9b05882fe391558ca48cec8a5` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-classroom-frame-3c932820-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `f230e12f366d6a7d1bc9329cf1b4b4b5ebe92f43` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-overview-grid-eb37e1be-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `ded73809a8964681e286277c4e3bbffdb92e6fed` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-rgba-b5aad6ad-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `894fce5113b43920aece63943762ea2881fdc3c8` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-v1-3d9635af-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `0a5b42b948352bac36427f0edefd18561b7a2f30` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-v2-a24523d8-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `18a027b0ceb9a9bc967db385608b991cbdc82031` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-anatomy-segmentation-guide-fe82f81a-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d2688f21b2dac5f59d15bf8d54ed3a47b496e7c9` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-arms-crossed-head-reference-crop-ac3ae0e0-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `73e8412c16601dee2f46ef683414b733a181944f` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-reference-sheet-24layer-fcd91101-v1.0-draft.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `5f17fa86eb0fefd0fcd151f171df86fd3af8e34b` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-editorial-navy-gold-a22c3de6-v1.0-draft.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `4ca7b6340f9fa33251fbb55bb2c7bee34af53546` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-expressions-poses-ea2382c9-v1.0-draft.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `986af1962b61f056edaf7cf642b13ca3194428ae` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-parts-trio-corner-c0aeea6d-v1.0-draft.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `825b8a148cb47734e5e2d632228ea871d0ae3288` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-front-turnaround-cutout-rgba-d104d3a4-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d13102107cdd42d7acf07791a547aa56d1ec83b8` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-chatgpt-checkerboard-rgb-5039b267-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `ccc41758f451ed320e6449af0cb4f24aabcf681d` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-variant-a-3e0ced0b-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `fa837b42177f46953e7d8e64b246189ba8809d81` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-variant-b-17b33f46-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `c807586a59010603cd545561932d70de8ee6fc4c` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-white-bg-a5708015-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `3733157e872ddfdfa43f370454bf0b17bddfbf42` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-cutout-cleaned-rgba-9b98c20d-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `0f9336753b5c0b3938edfd0dd18923c9928d0d6a` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-black-suit-rgba-1406d0b9-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `5dfc4679c976c90a08cd26432db363b6bbb02ab5` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-executive-rgba-04950a15-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `eb683cfca8fc310282073716da91c66bd963646b` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-head-reference-crop-7113a5e3-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `7e368e3cb2abbe51eba34b1c06278d04ce0ce296` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-viewer-checkerboard-rgb-ab8bcdcd-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `611602d46abc286bcc693c342b40096b2c87dc54` | — |
| `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-presenting-open-palm-rgba-fde8a7d5-v1.0-draft.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `c1312dfba11218cb720439ef6f242a1288749e91` | — |
| `public/assets/aistudio/Gambar_ChatGPT_30_Nov_2026__16.15.42_5039b267.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `ccc41758f451ed320e6449af0cb4f24aabcf681d` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-chatgpt-checkerboard-rgb-5039b267-v1.0-draft.png` |
| `public/assets/aistudio/Gemini_Generated_Image_xgo2xvxgo2xvxgo2_97d4fcfd.jpeg` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `b88f424da991b906e05551b2f5c2c3d98cfece7e` | — |
| `public/assets/aistudio/Kelas_Santai_Bersama_Pak_Guru_Aidan_a5e89479.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `b6d3b436ca6605361edc74f96e48646fbf307299` | — |
| `public/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_1__47c1580a.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `d2f0c3eeaaa47050454609df70e74930e8c58ac6` | — |
| `public/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_2__74010632.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `e0437dc30b85886fddfb8182f05faa34aea05c79` | — |
| `public/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_6b124fc7.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `09e06d6c3cf0cdcc08c76bc22c60882f4ce346ad` | — |
| `public/assets/aistudio/Lambang_Aquila_Emas_Legio_IX_Hispana_48502a6d.png` | `LEGACY_EMBLEM_REFERENCE` | `REVIEW_REQUIRED` | `e294a6c64ecf03c840c5da629b93df87e72ae250` | — |
| `public/assets/aistudio/Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `c0ad04d3570a943811954b2cead8528e511ad820` | — |
| `public/assets/aistudio/Lembar_Karakter_Master_Kelas_Santai_c7a1f68c.png` | `LOCKED_TRIO_IDENTITY_REFERENCE` | `REFERENCE_CANDIDATE_NOT_APPROVED` | `fc0ec95b978a20d996c95601c09d52f2f7a5ba4d` | — |
| `public/assets/aistudio/Lembar_Karakter_Pak_Guru_Aidan_1__c0aeea6d.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `825b8a148cb47734e5e2d632228ea871d0ae3288` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-parts-trio-corner-c0aeea6d-v1.0-draft.png` |
| `public/assets/aistudio/Lembar_Karakter_Pak_Guru_Aidan_ea2382c9.png` | `LOCKED_AIDAN_IDENTITY_REFERENCE` | `REFERENCE_CANDIDATE_NOT_APPROVED` | `986af1962b61f056edaf7cf642b13ca3194428ae` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-expressions-poses-ea2382c9-v1.0-draft.png` |
| `public/assets/aistudio/Lembar_Karakter_Pria_Profesional_Berkacamata_a22c3de6.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `4ca7b6340f9fa33251fbb55bb2c7bee34af53546` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-sheet-editorial-navy-gold-a22c3de6-v1.0-draft.png` |
| `public/assets/aistudio/Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png` | `LOCKED_TRIO_IDENTITY_REFERENCE` | `REFERENCE_CANDIDATE_NOT_APPROVED` | `773607a61f9cca26e31d1e6efae403ad8738636d` | — |
| `public/assets/aistudio/Lembar_Referensi_Karakter_Pak_Guru_Aidan_fcd91101.png` | `LOCKED_AIDAN_IDENTITY_REFERENCE` | `REFERENCE_CANDIDATE_NOT_APPROVED` | `5f17fa86eb0fefd0fcd151f171df86fd3af8e34b` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-character-reference-sheet-24layer-fcd91101-v1.0-draft.png` |
| `public/assets/aistudio/Output_analisis_1__1__3d9635af.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `0a5b42b948352bac36427f0edefd18561b7a2f30` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-v1-3d9635af-v1.0-draft.png` |
| `public/assets/aistudio/Output_analisis_1__2__ee9a4654.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `f3332315f1762ad9b05882fe391558ca48cec8a5` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-body-only-headless-ee9a4654-v1.0-draft.png` |
| `public/assets/aistudio/Output_analisis_1__3__a24523d8.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `18a027b0ceb9a9bc967db385608b991cbdc82031` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-v2-a24523d8-v1.0-draft.png` |
| `public/assets/aistudio/Output_analisis_1_b5aad6ad.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `894fce5113b43920aece63943762ea2881fdc3c8` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-rgba-b5aad6ad-v1.0-draft.png` |
| `public/assets/aistudio/Pak-Guru-Aidan-Alpha-QC-Comparison_561583c9.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `5cf992335da66ea3b66c0eaf4f46c01d3719a135` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-alpha-qc-comparison-561583c9-v1.0-draft.png` |
| `public/assets/aistudio/Pak-Guru-Aidan-Anatomy-Segmentation-Guide_fe82f81a.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d2688f21b2dac5f59d15bf8d54ed3a47b496e7c9` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-anatomy-segmentation-guide-fe82f81a-v1.0-draft.png` |
| `public/assets/aistudio/Pak-Guru-Aidan-Arms-Crossed-Reference-Crop_ac3ae0e0.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `73e8412c16601dee2f46ef683414b733a181944f` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-arms-crossed-head-reference-crop-ac3ae0e0-v1.0-draft.png` |
| `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `0f9336753b5c0b3938edfd0dd18923c9928d0d6a` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-cutout-cleaned-rgba-9b98c20d-v1.0-draft.png` |
| `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Reference-Crop_7113a5e3.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `7e368e3cb2abbe51eba34b1c06278d04ce0ce296` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-head-reference-crop-7113a5e3-v1.0-draft.png` |
| `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `a8032288b98c7193dfcf4de54c2152ba3f779fb3` | — |
| `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` | `PRESENTATION_OR_POSTER_REFERENCE` | `SUPPORTING_ASSET` | `6511b6ab434dfcfe7422a8983a3ba47438cac123` | — |
| `public/assets/aistudio/Presenter_Profesional_Berjas_Hitam_fde8a7d5.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `c1312dfba11218cb720439ef6f242a1288749e91` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-presenting-open-palm-rgba-fde8a7d5-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Berjas_Hitam_Menunjuk_Percaya_Diri_a5708015.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `3733157e872ddfdfa43f370454bf0b17bddfbf42` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-white-bg-a5708015-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Berjas_Hitam_Menunjuk_ke_Depan_1406d0b9.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `5dfc4679c976c90a08cd26432db363b6bbb02ab5` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-black-suit-rgba-1406d0b9-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Eksekutif_Menunjuk_ke_Depan_04950a15.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `eb683cfca8fc310282073716da91c66bd963646b` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-executive-rgba-04950a15-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Eksekutif_Menunjuk_ke_Depan__1__04950a15.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `eb683cfca8fc310282073716da91c66bd963646b` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-executive-rgba-04950a15-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Eksekutif_Menunjuk_ke_Depan__2__04950a15.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `eb683cfca8fc310282073716da91c66bd963646b` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-forward-executive-rgba-04950a15-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Profesional_Menunjuk_dengan_Percaya_Diri_1__17b33f46.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `c807586a59010603cd545561932d70de8ee6fc4c` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-variant-b-17b33f46-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Profesional_Menunjuk_dengan_Percaya_Diri_3e0ced0b.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `fa837b42177f46953e7d8e64b246189ba8809d81` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-confident-variant-a-3e0ced0b-v1.0-draft.png` |
| `public/assets/aistudio/Pria_Profesional_Menunjuk_ke_Arah_Anda_ab8bcdcd.png` | `SUPPORTING_OR_UNCLASSIFIED` | `UNVERIFIED` | `611602d46abc286bcc693c342b40096b2c87dc54` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-pointing-viewer-checkerboard-rgb-ab8bcdcd-v1.0-draft.png` |
| `public/assets/aistudio/chart-1_5__a24523d8.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `18a027b0ceb9a9bc967db385608b991cbdc82031` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-standing-v2-a24523d8-v1.0-draft.png` |
| `public/assets/aistudio/chart-1_8__3c932820.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `f230e12f366d6a7d1bc9329cf1b4b4b5ebe92f43` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-classroom-frame-3c932820-v1.0-draft.png` |
| `public/assets/aistudio/chart-2_eb37e1be.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `ded73809a8964681e286277c4e3bbffdb92e6fed` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-analysis-crop-overview-grid-eb37e1be-v1.0-draft.png` |
| `public/assets/aistudio/pak-guru-aidan-front-turnaround__1__d104d3a4.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d13102107cdd42d7acf07791a547aa56d1ec83b8` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-front-turnaround-cutout-rgba-d104d3a4-v1.0-draft.png` |
| `public/assets/aistudio/pak-guru-aidan-front-turnaround__2__d104d3a4.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d13102107cdd42d7acf07791a547aa56d1ec83b8` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-front-turnaround-cutout-rgba-d104d3a4-v1.0-draft.png` |
| `public/assets/aistudio/pak-guru-aidan-front-turnaround_d104d3a4.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `d13102107cdd42d7acf07791a547aa56d1ec83b8` | `assets/generated/characters/pak-guru-aidan/kelas-santai-pak-guru-aidan-front-turnaround-cutout-rgba-d104d3a4-v1.0-draft.png` |
| `public/assets/characters/pak-guru-aidan/head-face-contour-review-v1.png` | `WORKING_OR_ANALYSIS_ASSET` | `DRAFT_OR_SUPPORTING` | `735a63919e20fce246a9699e5f1d174cafcaf2a0` | — |
| `src/assets/images/pak_guru_aidan_portrait_1795771325045.jpg` | `CHARACTER_PORTRAIT_CANDIDATE` | `REFERENCE_CANDIDATE_NOT_APPROVED` | `15a37f5c75c481109be2c98ef515cfdb69c0f05e` | — |
| `src/assets/images/studio_backdrop_light_1795771327553.jpg` | `STUDIO_BACKGROUND` | `SUPPORTING_ASSET` | `6aa236c0910c2fc4ef4c5d3845ba37fbd4917b03` | — |
| `src/assets/images/studio_backdrop_navy_1795771326947.jpg` | `STUDIO_BACKGROUND` | `SUPPORTING_ASSET` | `7f3083b36a98284184a2e1676ce6d8bef097c735` | — |
| `src/assets/images/studio_backdrop_sky_1795771325556.jpg` | `STUDIO_BACKGROUND` | `SUPPORTING_ASSET` | `961d5a852a1bf04d40f54e97295c770e2dbfbea6` | — |

## Supplemental source-branch discovery

A broader inspection of `ainun/trio-final-psd-production` found a provisional Aidan production package not present in `main`: one 24-layer PSD, 24 named part PNGs, a provisional composite, and six evidence/manifest JSON files. The 27 binary files and six evidence files were copied byte-for-byte by reusing their Git blob objects; their source branch was not modified. A README and source manifest are included beside the copy. The source checkpoint `TRIO-CHECKPOINT-2026-12-03.md` explicitly says the trio work is paused at source intake/authoring blockers and that final PSD production/CEO visual acceptance are not complete. The Aidan provisional package has a recorded provisional technical pass, but final visual acceptance and binary hash reconciliation remain pending. Kristoper and Asep have planning/reference material (including SVG prototypes) but no accepted PSD/PNG rig package in the inspected production branch.

Additional branch scan covered `main`, `ainun/trio-final-psd-production`, `ainun/trio-parallel-production-2026-12-04`, `ainun/kristoper-asset-production`, `integration/pr17-kristoper-docs`, and `feat/trio-character-animation`. No Founder or AINUN CORE character portrait, and no complete Living Agent portrait set, was found in these inspected branches. This is a scoped repository-branch finding, not a claim about every Library or external source.

## CP-04 — full branch and archive search (2026-12-27)

- Enumerated all 45 branches returned by the repository branches endpoint and inspected each branch's recursive Git tree. All 45 tree responses completed with `truncated=false`.
- The search covered image/design formats (`png`, `jpg/jpeg`, `webp`, `gif`, `svg`, `psd`, `kra`, `xcf`) and filenames/directories associated with the Founder, AINUN CORE, the 15 other Living Agents, and character/portrait/avatar assets.
- No image asset attributable to the Founder, AINUN CORE portrait, or the other 15 Living Agents was found in the inspected branch trees. The separate AINUN CORE emblem remains an emblem, not a portrait.
- Character-named assets found in branch scans remained the already-known Pak Guru Aidan files and the Kristoper/Asep SVG prototypes. No new accepted character master was found. Some branches include additional Aidan provisional rig parts and evidence; these are already represented in the supplemental provisional archive and remain unapproved.
- Root archive `LYCEUM-IX-gambar-terbaru-under-200KB.zip` was inspected at ZIP-directory level: 11 entries. Its names include a generic `Lembar Karakter Pria Profesional Berkacamata.webp`, but no Founder/AINUN/agent name. A corresponding Aidan-labeled professional character-sheet image already exists in the repository inventory; the archive entry's binary identity was not independently extracted/verified, so it is not assigned to Founder.
- Archive `PAK-GURU-AIDAN-LIBRARY-ASSETS-7PNG-2026-12-01.zip` was inspected at ZIP-directory level: 9 entries (README, manifest, and 7 PNGs), all explicitly named as Pak Guru Aidan provisional masters/previews/QC/reference crops. It contains no Founder or Living Agent portrait by its entry names. `pak-guru-aidan-visual-assets-2026-12-01.zip` is also Aidan-named, but its contents were not extracted in CP-04; it was not treated as evidence for another identity. No archive was promoted as a standalone master.
- No new target portrait was copied in CP-04 because no target identity asset met the evidence threshold. This avoids misclassifying generic/Aidan artwork as the Founder or an agent.

### CP-04 status by target

| Target | Result | Status |
|---|---|---|
| Founder — Dr. Anak Kiri Demograzy, S.Pd., M.Phil. | No attributable portrait found in 45 branch trees or reviewed archive listing | `NOT_FOUND` |
| AINUN CORE | Official emblem exists separately; no character portrait found | `PORTRAIT_NOT_FOUND` |
| ANGEL | No attributable portrait found | `NOT_FOUND` |
| ODYSSEUS | No attributable portrait found | `NOT_FOUND` |
| ROBERT | No attributable portrait found | `NOT_FOUND` |
| ACHILLES | No attributable portrait found | `NOT_FOUND` |
| PLATO | No attributable portrait found | `NOT_FOUND` |
| IBN SINA | No attributable portrait found | `NOT_FOUND` |
| IBN RUSHD | No attributable portrait found | `NOT_FOUND` |
| LUBNA OF CORDOBA | No attributable portrait found | `NOT_FOUND` |
| ANTONIO CASSANO | No attributable portrait found | `NOT_FOUND` |
| SENECA | No attributable portrait found | `NOT_FOUND` |
| SOCRATES | No attributable portrait found | `NOT_FOUND` |
| AL-FARABI | No attributable portrait found | `NOT_FOUND` |
| FATIMAH AL-FIHRI | No attributable portrait found | `NOT_FOUND` |
| ROCKY GERUNG | No attributable portrait found | `NOT_FOUND` |
| IBN KHALDUN | No attributable portrait found | `NOT_FOUND` |
| NAGITA | No attributable portrait found | `NOT_FOUND` |

Scope note: this is a verified finding within the 45 branches and the archive listings inspected in this repository, not proof that no such assets exist in external drives, unlisted repositories, GitHub Releases, or private Library stores.

## Next safe step

Keep the central library as the single intake location. The next practical action is to search the user's approved master asset store and any external collaborator delivery/archive locations for the missing Founder, AINUN CORE, and 15 Living Agent portraits. Any newly found file must be visually identified and linked to its source before copying; do not generate substitute portraits for locked identities or label a generic image as an approved master.


---

## CP-06 — Founder approval and final master lock (2026-12-27)

**Decision: FINAL MASTER / LOCKED — APPROVED BY FOUNDER & SUPREME CHAIRMAN**

The Founder has explicitly confirmed that the visual assets personally uploaded and verified in `99-UNVERIFIED-AND-DRAFTS/06-GEMINI-CHARACTER-PRODUCTION/` are final. This approval supersedes earlier provisional/draft labels and earlier statements in this register that these newly delivered portraits were awaiting owner approval.

Approved inventory in the production folder:
- Founder portrait: 1.
- AINUN CORE character portrait: 1.
- Living Agent portraits: 16 unique portraits. The AINUN CORE image duplicated inside the Living Agents folder is a mirror copy and is not an additional specialist.
- Group poster: 1.
- **Total: 19 unique approved visual assets.**

The exact uploaded files remain in their existing paths to preserve Git history and avoid unnecessary binary movement. The legacy parent directory name `99-UNVERIFIED-AND-DRAFTS` is not the approval status; the Founder approval and the production-folder README control the status of these assets.

### Binding master protection rule

1. All assets in the above approved set are `FINAL_MASTER_LOCKED`.
2. Do not edit, replace, overwrite, delete, rename, or downgrade them.
3. A revision or replacement is permitted only when the Founder explicitly requests it.
4. Any requested revision must be saved as a new version; preserve the previously approved master and its history.
5. Anabel must not request duplicate upload or repeat approval for assets already explicitly approved by the Founder.

**Approval authority:** Founder & Supreme Chairman  
**Status:** `FINAL`  
**Lock:** `LOCKED`  
**Scope:** The four folders `00-FOUNDER`, `01-AINUN-CORE`, `02-LIVING-AGENTS`, and `03-GROUP-POSTER` under `06-GEMINI-CHARACTER-PRODUCTION`.
