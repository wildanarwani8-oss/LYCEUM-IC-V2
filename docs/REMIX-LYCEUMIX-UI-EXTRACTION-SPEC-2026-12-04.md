# Remix LYCEUM|IX — UI Extraction Specification
Date: 2026-12-04
Source HEAD: `8a98c5c2de343fd240cdd590377371f38d87e4db`
Target branch: `feat/remix-lyceumix-adoption-2026-12-04`

This document extracts the source UI's information hierarchy and interaction contract. It is a porting specification, not permission to copy the source application's brand identity or replace target production logic.

## 1. Visual system extracted
- Brand header: compact LYCEUM|IX wordmark, a context badge, primary workspace tabs, language selector, three-state theme control, and XR entry.
- Primary palette: deep navy `#0F2B5B`, electric blue `#1864D9`, gold `#D99B16`, cool bluish-white `#F0F6FC`, orange `#F97316`.
- Text hierarchy: Bricolage Grotesque for display/strong labels; Plus Jakarta Sans for body and controls.
- Surfaces: cool-ice/light surfaces with navy borders and blue/gold accents; dark surfaces use deep navy backgrounds.
- Motion: procedural trailer canvas, transition classes (cut/crossfade/slide/zoom), subtle 3D character movement and expression/nameplate cues.
- Target adaptation: use LYCEUM-IC-V2's existing brand, typography, theme tokens, component library, and responsive conventions where they differ. Treat the source palette and fonts as visual reference only.

## 2. Global shell / navigation
### Structure
1. Brand block: LYCEUM|IX wordmark + compact course/context badge.
2. Primary navigation: Trailer, Ruang Kelas, Ainun Superbrain.
3. Global controls: language, light/dark/auto theme, XR entry.
4. Main region changes by active workspace without conceptually resetting the current session.

### Interactions
- Workspace tab changes the active workspace.
- Language selection changes all labels, dialog, and specialist content using the seven-language catalog.
- Theme control supports explicit light, dark, and system-auto.
- XR control must report actual support/availability; target implementation must not fake success.
- Preserve target app's project/session state across workspace switches.

## 3. Trailer workspace
### Information hierarchy
- Page heading and subtitle.
- Large 16:9 viewer / stage.
- Active slot caption: sequence position, title, duration, transition, caption/quote.
- Playback controls: previous, play/pause, next.
- Shortcut to enter classroom.
- Production note with shortcut to Studio and Export.
- Studio sequence editor: five source slots, optional image/video upload, slot reorder, duration, transition, reset.
- Export panel: selected output format/resolution, progress, cancel, and download affordance.

### Interaction contract
- Slot selection updates active viewer.
- Uploaded video duration defaults to the media's natural duration; no silent clipping.
- Clear media returns a slot to procedural rendering.
- Transitions affect only presentation/preview unless the target render pipeline explicitly supports the same transition.
- Playback must stop/release media and animation frames when leaving the workspace.
- Export must call target's existing verified render/download service; do not port the source's browser exporter as a replacement without a compatibility review.

## 4. Ruang Kelas workspace
### Stage composition
- Full classroom stage as the dominant visual.
- 3D library/classroom environment with shelves, material board, ambient/key/fill lighting, shadows, camera/orbit controls.
- Character standees arranged around the central stage.
- Per-character name badge with speaking/role state.
- Brief formal nameplate toast when a dialogue beat requests it.

### Dialogue Dock
- Dock metadata row: speaker portrait, speaker name, specialist code/name/role, topic tag, beat counter.
- Main dialogue line.
- Optional choice buttons and selected reply.
- Optional latest Ainun consultation response.
- Prompt field and Ask Ainun action.
- Previous, jump-to-closing, and next/restart controls.
- Dock can collapse to preserve stage area.

### Expression Drawer
- Toggle button opens/closes the expression controls.
- Expression order in source: santai, satir, serius, kaget, waspada.
- Expression selection should update the target's canonical character/segment state; do not add a second local state store.

### Adaptation rules
- Keep the target's current classroom stage and exported-video frame boundaries separate: interactive UI chrome must not leak into rendered media.
- Use target's canonical character IDs, assets, segment model, audio, and animation callbacks.
- Character selection must not silently rewrite the script or active project.
- Mobile layout should collapse the dock and expose expression controls as a drawer/sheet; preserve touch target size and legibility.

## 5. Ainun Superbrain workspace
### Main tabs
- Matrix: specialist directory and consultation.
- Studio: topic-to-episode / storyboard authoring.

### Specialist matrix
- Lead cards for Ainun and Teteh Yoona.
- Consultation input and result panel.
- Division filters: all, orchestrator, finance, civic, media, tech, field.
- Search input filters by name, code, assigned character, role, and specialty summary.
- Specialist card includes avatar/placeholder, name, code, role, assigned character, summary, and optional custom avatar upload/reset.

### Important truthfulness gate
The source consultation path is local deterministic matching and fixed text synthesis. The source's “30 specialists” directory is real data in the code, but live multi-agent execution is not demonstrated. Target UI must show only the capabilities its connected AINUN services actually provide. If a live AI route is not available, label the action as a local demo/prototype or keep it disabled.

### Studio tab
- Visual benchmark and palette swatches.
- Topic input and suggested topic presets.
- Tone choices: satir_santai, kritis_data, komedi_waspada.
- Scene-count choices: 5, 6, 7.
- Generate and Play-in-Classroom actions.
- Output split into dialogue/script list and storyboard cards.
- Each storyboard card includes speaker avatar, scene number, shot framing, prompt copy action, and visual prompt.
- Separated downloads: rendered video and JSON/TXT production package.

### Adaptation rules
- Preserve target AINUN service contracts and permission/approval gates.
- Generated scripts/storyboards must be stored against the target's project model if persisted; do not create a disconnected second project state.
- Copy-prompt actions should use target's approved clipboard utility and provide truthful feedback.
- Avatar upload/reset must use target's asset storage/persistence policy, not transient object URLs as if they were permanent.

## 6. Responsive behavior extracted
Source CSS defines breakpoints at 900px and 640px.
- At tablet widths, navigation and workspace columns compress/reflow.
- At mobile widths, header controls and workspace content stack; dialogue dock changes to a compact presentation.
- Target acceptance must explicitly test desktop, tablet, and narrow mobile widths. The source CSS alone is not evidence of successful responsive behavior.

## 7. Target implementation mapping
| Extracted source UI | Preferred target reuse | New code allowed only when |
|---|---|---|
| Header + workspace tabs | Existing target app shell / navigation | Current shell cannot express the required hierarchy without duplicating project state |
| Trailer viewer / sequence | Existing trailer workspace, timeline, segment preview | A missing source-only interaction is identified and mapped to the target model |
| Classroom 3D stage | Existing StudioCanvasStage / ClassroomWorkspace / renderer | A small isolated visual layer is proven compatible |
| Dialogue Dock | Existing dialogue and trio controls | A presentation wrapper can call the existing handlers directly |
| Expression Drawer | Existing character/segment expression controls | A mobile-accessible wrapper is needed |
| Specialist grid | Existing AINUN specialist panels/services | The target lacks a presentation component and the service contract is known |
| Studio / storyboard | Existing segment editor, storyboard and export package model | A new authoring flow is approved and persisted through target APIs |
| Video export | Existing render pipeline and download helpers | Never as a parallel renderer without separate approval |

## 8. Extraction acceptance checklist
- [ ] Every visible source workspace and subpanel is mapped to an existing target component or a justified new component.
- [ ] All buttons have a real target handler or are explicitly disabled/unavailable.
- [ ] No duplicate state for project, segment, character, timeline, or render status.
- [ ] No source browser-only API keys or secrets are introduced.
- [ ] No local demo response is represented as live AI.
- [ ] Original source artwork remains unchanged; derivative assets have provenance and rights recorded.
- [ ] Desktop/tablet/mobile layout and keyboard/focus states are tested.
- [ ] TypeScript, focused tests, regression suite, production build, and actual media/export checks are evidenced.
- [ ] XR is enabled only after real device/browser validation.

## 9. Explicit non-goals for this extraction
- Do not replace LYCEUM-IC-V2 brand identity with the source's generic LYCEUM|IX / Kelas Santai branding.
- Do not copy the entire source `AppShell.ts` or CSS into the React target.
- Do not replace authentication, persistence, render pipeline, audio, QC, or server routes.
- Do not promise 30 live AI agents, video encoding support, or XR functionality based solely on labels, dependencies, or UI controls.
- Do not merge to `main` or deploy.
