# LIA-CP06 — Browser Visual QA Progress

Date: 2026-12-08
Status: IN PROGRESS — source and targeted CI verification complete; live browser interaction and screenshot evidence remain pending.

## Scope
Continue CP05 with source-level inspection of the Arabic direction handling in:
- `wildanarwani8-oss/lyceumix`, PR #1, branch `lia/cp03-additive-eight-languages`
- `wildanarwani8-oss/Remix-LYCEUM-IX-Ainun-Superbrain`, PR #1, branch `lia/cp03-additive-eight-languages`
- `wildanarwani8-oss/LYCEUM-IC-V2`, PR #33, branch `lia/cp03-multilingual-audit-2026-12-07`

## Source-level findings
1. In both lyceumix and Remix, `AppShell.applyThemeToDocument()` sets the document root `lang` attribute and applies `dir="rtl"` when the active language is Arabic; all other supported languages set `dir="ltr"`.
2. The language switch handler calls `applyThemeToDocument()` before rerendering, so the root direction is updated on language change in the inspected code path.
3. The direction is applied to the entire `document.documentElement`, not a scoped content container. This is a visual regression risk for navigation, flex/grid alignment, form controls, mixed Arabic/Latin text, and the 3D classroom experience. This is a risk requiring browser verification, not a confirmed defect.
4. In ICV2, the reviewed Settings language selector remains a three-column responsive grid at desktop widths and one column on narrow screens. The CP03 SettingsModal change is a comment-only language count update; it does not change layout or introduce Arabic RTL behavior.
5. No live browser, emulator, hosted preview, or screenshot capture was available during this verification. No desktop/mobile visual acceptance is claimed.

## Targeted CI re-verification
The three targeted LIA workflow jobs were fetched directly from GitHub and their individual steps were checked:
| Repository | Workflow run | TypeScript | Locale/regression | Production build | Result |
|---|---:|---|---|---|---|
| LYCEUM-IC-V2 | 47876602761 | Included in validation | PASS | PASS | PASS |
| lyceumix | 47875932478 | PASS | PASS | PASS | PASS |
| Remix-LYCEUM-IX-Ainun-Superbrain | 47876106627 | PASS | PASS | PASS | PASS |

The latest ICV2 repository-wide run checked here, 47876602596, fails at TypeScript validation before downstream tests/build. Its reported errors remain the pre-existing `server.createApp` export mismatch and possibly-undefined `server` in:
- `scripts/test-voice-http-disabled.ts`
- `scripts/test-voice-http-local-auth.ts`

This failure is outside the LIA locale changes and remains separately tracked. No server/auth refactor was made in CP06.

## Required browser QA matrix
| Test | Expected result | Status |
|---|---|---|
| Switch Indonesian to Arabic | Language and direction update without losing state | Pending |
| Arabic layout on desktop | No clipped, overlapping, or reversed controls | Pending |
| Arabic layout on mobile | No overflow, clipping, or inaccessible controls | Pending |
| Arabic mixed RTL/LTR strings | Punctuation, numbers, Latin brand names remain readable | Pending |
| Switch Arabic to Indonesian | Direction returns to LTR | Pending |
| Switch through su/en/zh/ja/ko/ru | All remain LTR and content remains available | Pending |
| ICV2 language selector at mobile/tablet/desktop | Existing responsive grid remains usable | Pending |
| Compare screenshots to baseline | No unintended brand or layout changes | Pending |

## Decision and guardrails
- Source-level direction-path inspection: COMPLETE.
- Targeted LIA automated validation: PASS in 3/3 repositories.
- ICV2 repository-wide CI: BLOCKED by pre-existing TypeScript test-harness errors.
- Live browser visual QA: BLOCKED / PENDING browser preview and screenshot evidence.
- Translation completeness: NOT COMPLETE; key parity is not proof of genuine translation. Arabic/Chinese long-form and domain-specific copy require completion and language review.
- No visual acceptance or screenshot evidence is fabricated.
- No CSS/layout changes are made based solely on source inspection.
- Existing eight-language policy and all prior locales remain unchanged.
- No MIA/AINUN CORE architecture changes.
- XRBlocks and Magic Hour remain reserved for the final LIA stage.
- No merge or deployment without CEO approval.

## Next action
Obtain usable browser previews for each PR branch, execute the matrix above at desktop and mobile viewports, and complete Arabic/Chinese translation review. If a visual RTL regression is observed, make a minimal scoped fix in a separate commit and rerun targeted CI before requesting CEO review.
