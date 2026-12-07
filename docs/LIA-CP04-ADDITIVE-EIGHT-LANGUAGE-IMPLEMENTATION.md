# LIA-CP04 — Additive Eight-Language Implementation
Date: 2026-12-07
Decision: CEO approved additive eight-language coverage. Existing locales must not be removed.

## Canonical language set
`id` Indonesian · `su` Sundanese · `en` English · `ar` Arabic · `zh` Chinese · `ja` Japanese · `ko` Korean · `ru` Russian.

## Implementation branches and pull requests
| Repository | Branch | Draft PR |
|---|---|---|
| `wildanarwani8-oss/LYCEUM-IC-V2` | `lia/cp03-multilingual-audit-2026-12-07` | https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/pull/33 |
| `wildanarwani8-oss/lyceumix` | `lia/cp03-additive-eight-languages` | https://github.com/wildanarwani8-oss/lyceumix/pull/1 |
| `wildanarwani8-oss/Remix-LYCEUM-IX-Ainun-Superbrain` | `lia/cp03-additive-eight-languages` | https://github.com/wildanarwani8-oss/Remix-LYCEUM-IX-Ainun-Superbrain/pull/1 |

All pull requests remain draft and unmerged. No deployment was performed.

## Changes
### LYCEUM-IC-V2
- Added `zh` to `LanguageCode`, `LANGUAGE_META`, `MASTER_BLUEPRINTS`, and `TRANSLATIONS`.
- Added Chinese Mandarin speech guidance and language name in `server/audioEngine.ts`.
- Preserved Arabic and its RTL metadata.
- Chinese UI bundle inherits the complete English key set and overrides the most visible/common settings and navigation strings with reviewed Chinese copy.

### lyceumix and Remix-LYCEUM-IX-Ainun-Superbrain
- Added `ar` to `LanguageCode` and `SUPPORTED_LANGUAGES`.
- Added a complete Arabic UI key bundle based on the English bundle, with selected navigation, classroom, studio, and control labels translated.
- Added Arabic fallback coverage for character visuals, dialogue, specialists, studio presets, generated episode copy, and seed question.
- Sets document `dir=rtl` only when Arabic is selected; other locales remain LTR.
- Added locale coverage regression tests and CI workflows for typecheck, tests, and production build.
- Added `tsx` to Remix dev dependencies so its test script is executable.

## Validation results
- `lyceumix`: LIA multilingual validation workflow passed (TypeScript, locale regression tests, production build). Run ID: `47875918451`.
- `Remix-LYCEUM-IX-Ainun-Superbrain`: LIA multilingual validation workflow passed (TypeScript, locale regression tests, production build). Run ID: `47876094871`.
- `LYCEUM-IC-V2`: focused LIA eight-language validation passed (locale registry, complete translation-key parity, master blueprint coverage, Arabic RTL metadata, production build). Run ID: `47876396117`.

## Existing CI blocker outside LIA scope
The repository-wide LYCEUM-IC-V2 CI TypeScript step still reports pre-existing errors in `scripts/test-voice-http-disabled.ts` and `scripts/test-voice-http-local-auth.ts`: both expect `server.createApp`, which is not exported by `server.ts`, and then treat the returned server as possibly undefined. The same missing export is present on the base `main` branch. No unrelated server/auth refactor was made under LIA.

## Translation completeness caveat
Eight-language structural coverage is implemented and tested. Some long-form Arabic and Chinese copy intentionally uses English fallback pending full human translation review. Do not describe all content as fully localized yet.

## Guardrails
- Existing UI layout, LYCEUM brand identity, logos, and features were not redesigned or removed.
- No MIA/AINUN CORE architecture changes.
- XRBlocks and Magic Hour remain reserved for the final LIA stage.
- CEO merge/deployment approval remains required.

## Checkpoint status
- CP03 source audit: complete.
- CP04 additive locale implementation: complete on isolated branches.
- Targeted CI: passed in all three repositories.
- Repository-wide ICV2 CI: blocked by the pre-existing server test harness errors above.
- PR review/merge/deployment: pending CEO authorization.
