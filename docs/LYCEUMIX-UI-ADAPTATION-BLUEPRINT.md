# LYCEUM | IX — LYCEUMIX UI Adaptation Blueprint
**Date:** 2026-12-04  
**Workstream:** UI-1 through UI-7  
**Status:** Approved direction; implementation in isolated branch  
**Branch:** `feat/lyceumix-ui-adaptation-2026-12-04`

## 1. Source-of-truth decisions

This work adopts the LYCEUMIX reference visual's *interface composition and interaction model*, not its brand identity, source code, or generic classroom setting.

The product remains **LYCEUM | IX — IMPERIAL ACADEMY**, with AINUN CORE and FABER LUDENS preserved. The primary architectural language is Roman Imperial. Sundanese Pajajaran palace references are a secondary cultural layer, not a 50:50 replacement of the Roman base.

### Imperial Academy environment
- Roman Imperial monumental composition is the dominant architectural base: symmetrical facade, classical columns and arches, marble, imperial proportions, gold detailing.
- Blend in Sundanese Pajajaran royal-palace references through roof silhouette, carving language, ornament, and local cultural motifs.
- Aquila is the principal crest. The small word **AINUN** belongs on the eagle's forehead.
- The facade title directly below the Aquila is **IMPERIAL ACADEMY**. Do not place a large AINUN title there.
- The founder's commemorative plaque reads **Dr. Anak Kiri Demograzy, S.Pd., M.Phil.** It is a separate plaque in the academy environment.
- A statue of Albert Einstein is a separate environmental feature, not part of the founder plaque.
- Pak Guru Aidan wears a small nameplate on the **right chest** of his jacket.
- Persib sky lettering includes **PERSIB SANG PENAKLUK**, with exactly five stars directly below it, and **PERSIB CAHAYA ASIA** as a separate line.
- Retain the previously agreed cultural motto **SILIH ASAH · SILIH ASIH · SILIH ASUH** and Roman motto **VENI · VIDI · VICI** as secondary architectural/banner details.
- Two white Siberian tiger guardians remain part of the academy environment.
- A holographic sign may read **KELAS SANTAI PAK GURU AIDAN**.
- Preserve the official identities and roles of Teteh Yoona, Pak Guru Aidan, Kristoper Asnawi, and Asep Sekelekton.

The generated cinematic composition is a visual concept/reference only. It is not yet a production-ready background asset. Text, face likenesses, plaque placement, nameplate placement, and heraldic details require human visual QC before final asset approval.

## 2. UI adaptation principles

1. Preserve the existing React/Vite application, project model, render pipeline, authentication, QC, timeline, and media APIs.
2. Recompose the user experience around three top-level workspaces: **Trailer**, **Ruang Kelas**, and **AINUN Superbrain**.
3. Reuse existing components before creating replacements.
4. Do not duplicate state or business logic in presentation-only components.
5. Keep the Dialogue Dock available in the classroom context, with a mobile collapsible mode.
6. Keep timeline, script/storyboard, expressions, QC, and export as contextual panels/workspaces rather than crowding the primary navigation.
7. Desktop and Android are first-class layouts; mobile is not merely a scaled desktop.
8. FREE-FIRST. No paid provider activation or external hosting/deployment.

## 3. Navigation hierarchy

### Primary navigation
- Trailer
- Ruang Kelas
- AINUN Superbrain

### Global controls
- Language selector (reuse existing language catalog)
- Theme: Caang / Poék / Otomatis
- XR entry point only when a real supported XR experience exists; otherwise show a clearly marked unavailable/preview state rather than a fake action.

### Trailer workspace
- Trailer Viewer / preview
- Sequence and media slots
- Segment navigation
- Export Package

### Ruang Kelas workspace
- Imperial Academy Classroom Stage
- Material Screen
- Character Stage and nameplates
- Dialogue Dock
- Expression Drawer
- Script & Storyboard
- Timeline access

### AINUN Superbrain workspace
- Command / prompt entry
- Specialist Grid
- Existing Voice, Design & Rigging, and other specialist panels
- Approval gates for consequential actions

### Contextual support panels
- Timeline & Durasi
- Quality Control
- Identitas & Profil
- Pengaturan
- Export Package

## 4. Component and repository mapping

| Target | Existing source / candidate | Adaptation |
|---|---|---|
| Global shell and top navigation | `src/App.tsx` | Recompose without replacing project state and API handlers |
| Brand emblem | `src/components/AquilaEmblem.tsx` | Preserve official Aquila |
| Classroom stage | `src/components/StudioCanvasStage.tsx` | Use as rendering base; separate interactive classroom chrome from exported video frame |
| Scene renderer | `src/animation/trio/trioSceneRenderer.ts` | Preserve render behavior; add approved backdrop only through explicit asset integration |
| Backdrop drawing | `src/animation/trio/drawBackdrop2D.ts` | Extend only after asset and crop strategy are verified |
| Dialogue and trio controls | `src/components/TrioStudioControls.tsx` | Extract/recompose as Dialogue Dock and character controls without changing dialogue model |
| Script editing | `src/components/SegmentEditor.tsx` | Reuse for Script & Storyboard context |
| Timeline | `src/components/TimelineOverview.tsx` | Reuse as timeline workspace |
| Quality control | `src/components/QualityControlPanel.tsx` | Preserve existing QC handlers |
| Voice specialists | `src/components/AinunVoicePanel.tsx`, `src/components/VoiceIntelligencePanel.tsx` | Surface in AINUN Superbrain |
| Design / rigging specialist | `src/components/AinunDesignRiggingPanel.tsx` | Surface in Specialist Grid |
| Settings | `src/components/SettingsModal.tsx` | Reuse language/theme settings |
| Profile | `src/components/CompanyProfileView.tsx` | Preserve organization and character identity |
| Styles | `src/index.css` and existing Tailwind classes | Establish Roman-navy / sky-blue / gold visual tokens while retaining light mode |

Proposed new components (create only if reuse boundaries require them):
- `src/components/shell/StudioHeader.tsx`
- `src/components/shell/WorkspaceLayout.tsx`
- `src/components/classroom/ClassroomWorkspace.tsx`
- `src/components/classroom/ClassroomStage.tsx`
- `src/components/classroom/MaterialScreen.tsx`
- `src/components/classroom/CharacterNameplate.tsx`
- `src/components/dialogue/DialogueDock.tsx`
- `src/components/dialogue/AinunPromptBar.tsx`
- `src/components/character/ExpressionDrawer.tsx`
- `src/components/trailer/TrailerWorkspace.tsx`
- `src/components/trailer/TrailerSequence.tsx`
- `src/components/ainun/SpecialistGrid.tsx`
- `src/components/export/ExportPackage.tsx`

## 5. Interaction contract

- Selecting Trailer, Ruang Kelas, or AINUN Superbrain switches the active workspace without resetting the active project or losing edits.
- Selecting a segment synchronizes the active script, dialogue, and timeline selection.
- Selecting a character changes the active character context; it must not silently rewrite dialogue turns.
- Expression controls update the existing character expression/pose model, not a separate shadow state.
- Material selection updates the presentation material layer; it must not mutate the exported background unless explicitly intended.
- Dialogue Dock sends instructions only through an existing or explicitly implemented AINUN command route. Do not fake a successful AI response.
- QC and export invoke existing verified handlers and report their real status.
- XR is disabled/preview until an actual supported XR implementation is present.
- Consequential actions retain CEO approval gates.

## 6. Responsive behavior

### Desktop
- Full top navigation.
- Wide classroom stage.
- Optional contextual side panels.
- Dialogue Dock anchored beneath the stage.
- Timeline and storyboard in dedicated workspaces/drawers.

### Android
- Compact brand header and horizontally scrollable primary navigation.
- Classroom stage receives priority viewport space.
- Dialogue Dock collapses/expands and keeps essential actions reachable.
- Expression and specialist controls open as drawers/sheets.
- Avoid tiny desktop controls and horizontal overflow.

## 7. Implementation and acceptance stages

- **UI-1 Blueprint:** this document and the approved visual decisions.
- **UI-2 Header & Shell:** top navigation, workspace shell, language/theme controls; preserve all existing project state.
- **UI-3 Classroom Stage:** academy environment, stage chrome, material screen, character nameplates; no unapproved generated background asset.
- **UI-4 Dialogue Dock:** reuse dialogue model and connect only real handlers.
- **UI-5 Expression / Script / Storyboard:** reuse character and segment models.
- **UI-6 Trailer / Specialist Grid / Export:** compose existing functions without duplicating APIs.
- **UI-7 QC:** TypeScript, production build, responsive checks, interaction regression, and evidence review.

Acceptance criteria:
- No changes to server routes, auth, project persistence schema, render pipeline semantics, or provider configuration unless separately approved.
- Existing studio workflows remain accessible.
- No dead buttons or simulated success states.
- Desktop and Android navigation work without clipping.
- Approved Imperial Academy identity and corrections are represented accurately.
- Existing QC/build checks pass, or any pre-existing failures are clearly distinguished.
- All changes remain on the isolated feature branch.

## 8. Governance

- Source branch: `main`, baseline observed at `2af3e9ddc4ace57f235d376132e5acc2223b48c9`.
- Working branch: `feat/lyceumix-ui-adaptation-2026-12-04`.
- No merge to `main`.
- No deployment.
- No paid tools, APIs, assets, or providers.
- Do not modify PR #24 (Backend) or PR #16 (Aidan).
- PR label format must always be number + one-word scope, e.g. **PR25 — UI**.
- Any production merge/deployment requires separate explicit CEO approval.
