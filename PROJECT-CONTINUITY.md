

### 2026-12-04 — Contract draft validator and Aidan visual-review boundary

- Added `scripts/validate-raster-contract-drafts.ts` plus `validate:raster-contract-drafts` package script. It validates Kristoper/Asep draft JSON structure, 18-layer/5-folder contracts, 900x1200 runtime and 1800x2400 RGB 8-bit PSD constraints, unique contiguous order, folder/pivot bindings, dependency order and DFS acyclicity, SVG prohibition, and explicit draft boundary. Kristoper pivot draft is also checked for 10 unique joints, null coordinates, two measurement passes, and <=1 px tolerance.
- Validator result via `npx tsx scripts/validate-raster-contract-drafts.ts`: **46 pass, 0 warn, 0 fail; ok=true**. This proves contract consistency only; it does not approve artwork or create production PSD/PNG assets.
- Updated reusable skill `/home/ubuntu/skills/raster-character-rig-production/SKILL.md` and bundled `scripts/validate_raster_contract_drafts.ts`; `quick_validate.py` remains **Skill is valid**.
- Aidan visual-review audit found no separate AINUN/owner approval or signed revision list. The recorded blockers remain: likeness/face and glasses comparison, hair/facial-hair fidelity, costume/lapel/watch-side confirmation, pointing-arm anatomy, alpha fringe/halo and seam review, hidden-anatomy/occlusion evidence, native-editor round-trip, 35-check visual evidence bundle, and explicit human visual/motion sign-off. Technical pass therefore remains separate from owner approval.
