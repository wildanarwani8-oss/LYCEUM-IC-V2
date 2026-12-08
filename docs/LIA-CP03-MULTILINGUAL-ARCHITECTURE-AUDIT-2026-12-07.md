# LIA-CP03 — Multilingual Architecture Audit
Date: 2026-12-07
Scope: Read-only audit of the three LYCEUM repositories. This document does not authorize merge, deployment, UI redesign, or deletion of existing language support.

## Repositories and inspected references
- `wildanarwani8-oss/LYCEUM-IC-V2` — inspected `src/types/studio.ts`, `src/i18n/translations.ts`, `src/components/SettingsModal.tsx`, and `package.json` at b0df323ec3a2e95978491a0f7cd2df33fcd5b42f.
- `wildanarwani8-oss/lyceumix` — inspected `src/types.ts`, `src/core/state.ts`, `src/data/translations.ts`, `src/ui/AppShell.ts`, and `package.json` at `main` (branch head observed during audit: `1f88bbf729596580d9ea58d542cd9d8b73d4f8bb`).
- `wildanarwani8-oss/Remix-LYCEUM-IX-Ainun-Superbrain` — inspected matching language/type/translation/AppShell/package files at `main` (branch head observed during audit: `8a98c5c2de343fd240cdd590377371f38d87e4db`).

## Findings

### 1. LYCEUM-IC-V2
- `LanguageCode` is a seven-value union: `id | su | en | ar | ja | ko | ru`.
- `LANGUAGE_META` registers Indonesian, Sundanese, English, Arabic, Japanese, Korean, and Russian; Arabic is correctly marked RTL.
- `TRANSLATIONS` is typed as `Record<LanguageCode, TranslationBundle>` and exports all seven locale bundles.
- `SettingsModal.tsx` renders the language selector from `Object.values(LANGUAGE_META)`; UI language is explicitly independent of project narration and subtitle languages.
- The existing UI language selector and translation architecture are present. Do not rebuild or redesign them.

### 2. lyceumix and Remix-LYCEUM-IX-Ainun-Superbrain
- Both use the same seven language codes: `id | su | en | ru | zh | ja | ko`.
- `SUPPORTED_LANGUAGES` lists Indonesian, Sundanese, English, Russian, Chinese, Japanese, and Korean.
- `UI_TRANSLATIONS` is typed as `Record<LanguageCode, UITextBundle>` and contains all seven locale keys.
- The two repositories' inspected `src/data/translations.ts` files have the same blob SHA, indicating identical translation source at the inspected refs.
- The inspected AppShell updates document language, selected UI strings, generated episode content, seed prompts, and character-expression maps when language changes.

### 3. Cross-repository discrepancy
- ICV2 includes Arabic (`ar`) but not Chinese (`zh`).
- lyceumix and Remix include Chinese (`zh`) but not Arabic (`ar`).
- All three include `id`, `su`, `en`, `ja`, `ko`, and `ru`.
- Therefore, "seven languages in each repository" does not mean a consistent seven-language ecosystem. The additive union is eight locales: `id`, `su`, `en`, `ar`, `zh`, `ja`, `ko`, `ru`.

## Recommended implementation sequence
1. Preserve every existing locale and all current UI/brand/feature behavior.
2. Confirm the ecosystem language policy as the additive eight-locale union; do not silently replace Arabic with Chinese or vice versa.
3. Add only the missing locale to each affected repository: add `zh` to ICV2 and add `ar` to lyceumix and Remix, using shared reviewed translations rather than machine-filled placeholders.
4. Verify complete key coverage for UI strings, character specs/captions, dialogue, specialist data, studio presets, and generated content.
5. Verify Arabic RTL behavior at document/container level without changing the established visual design; verify language switching and persistence.
6. Run typecheck, build, and relevant tests independently in each repository; capture results before proposing a PR.

## Guardrails
- No UI redesign, feature removal, logo/brand changes, or changes to the existing LYCEUM-IC-V2 interface structure.
- No changes to AINUN CORE/MIA architecture under this LIA task.
- No XRBlocks or Magic Hour work in this checkpoint; both remain reserved for the final stage.
- No merge or deployment is performed by this audit.
- GitHub source inspection only; no local build/test was run during this read-only audit.

## Checkpoint result
- CP03 audit: COMPLETE (source-level findings documented).
- Implementation: NOT STARTED.
- Merge/deployment: NOT PERFORMED.
- Next action: prepare a minimal, isolated language-coverage implementation branch after the CEO confirms the additive eight-locale policy, then validate each repository independently.
