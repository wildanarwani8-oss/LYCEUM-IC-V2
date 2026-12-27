# BRAND-02 — Visual Quality Assurance Report

**Repository:** wildanarwani8-oss/LYCEUM-IC-V2  
**Branch:** feature/lyceum-brand-02-visual-qa  
**Baseline:** feature/lyceum-brand-standardization  
**Status:** SOURCE AUDIT COMPLETE · RENDER QA NOT RUN  
**Scope:** Read-only visual/source audit plus this report. No master asset, Production, merge, or deployment changes.

## Executive result

BRAND-01's canonical logo path and primary palette references are consistently represented in the brand standard, runtime asset constant, HTML metadata, and presentation scene manifest. However, the application still contains legacy visual identity copy and a substitute emblem fallback that conflict with the new brand rules. BRAND-02 is therefore **PARTIALLY_VERIFIED**, not visually approved.

## Findings

### BQ-01 — Legacy academy naming remains in the Company Profile
- **Severity:** HIGH
- **Location:** `src/components/CompanyProfileView.tsx`
- **Evidence:** The hero section is labelled “Official Imperial Academy Architectural Facade”, displays “IMPERIAL ACADEMY”, and carries the “LEGIO IX HISPANA” plaque.
- **Impact:** This contradicts the current LYCEUM | IX identity and reintroduces the legacy naming that BRAND-01 says must not represent the current master identity.
- **Recommendation:** Replace the legacy-facing title and plaque with the approved LYCEUM | IX / FABER LUDENS / RENAISSANCE hierarchy. Keep AINUN CORE as the internal core identity, not as a competing public logo.

### BQ-02 — Logo load failure draws a substitute eagle/shield
- **Severity:** HIGH
- **Location:** `src/components/AquilaEmblem.tsx`
- **Evidence:** When the official image fails, the component renders a custom SVG shield/eagle mark.
- **Impact:** The substitute can be mistaken for a second official emblem and violates the MASTER / LOCKED rule against redrawing or reconstructing the master logo.
- **Recommendation:** Replace the graphic fallback with a neutral text/empty-state placeholder. Never synthesize a logo substitute.

### BQ-03 — Backdrop heading does not match the displayed set
- **Severity:** MEDIUM
- **Location:** `src/components/CompanyProfileView.tsx`
- **Evidence:** The heading says “3 Latar Resmi + 8 Aset Presentasi” while the visible preview grid renders the science lab, history gallery, and knowledge library.
- **Impact:** The label does not accurately describe the three displayed scene previews and may confuse users about what is officially approved.
- **Recommendation:** Rename the heading to describe the displayed scene previews; distinguish catalogued props from approved/production-ready artwork.

## Verified from repository source

- Canonical logo path is `/assets/lyceum-brand/official/lyceum-official-logo.jpeg`.
- `OFFICIAL_ASSETS.aquilaLogo` points to the canonical asset.
- HTML favicon, Apple touch icon, and Open Graph image point to the canonical asset.
- Brand standard defines Midnight Blue + Imperial Gold as primary, with white/charcoal support and cyan/sky-blue as a secondary accent.
- Presentation manifest declares the canonical master path and `MASTER_LOCKED` status.
- Three SVG scene background files exist: science lab, history gallery, and library of knowledge.

## Not verified

- Browser-rendered screenshots and actual visual appearance at desktop/mobile breakpoints.
- Logo crop/clear-space/contrast at all runtime placements.
- Favicon rendering in browser tabs and social preview rendering on external platforms.
- Poster and document outputs not represented in the inspected source paths.
- Build, lint, and automated tests.

## Required next actions

1. Resolve BQ-01, BQ-02, and BQ-03 on a scoped follow-up implementation branch.
2. Run the app in a non-Production preview and capture desktop + mobile screenshots.
3. Verify the official logo remains byte-identical and visually unchanged.
4. Run build/lint/tests and attach evidence before declaring BRAND-02 fully passed.

## Safety boundary

This audit did not modify the master logo or Production, and did not merge or deploy anything.
