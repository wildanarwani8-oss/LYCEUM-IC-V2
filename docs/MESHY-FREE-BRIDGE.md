# Meshy Free Bridge — LYCEUM

Status: optional manual workflow, Free plan only.

## CEO-approved boundaries
- Budget target: Rp0. Do not upgrade, purchase credits, enable billing, or create a paid subscription.
- Meshy Free currently provides 100 credits per month. Credits reset at 00:00 UTC on the first day of each month and do not roll over.
- Free accounts have up to 10 monthly downloads only for **untextured Meshy 6 Lite** models.
- Textured Meshy 6 Lite models (including models after texturing), Meshy 6/7, T2.5, and 3D Agent outputs are not eligible for Free downloads.
- Web App rigging is available on Free and does not require textures. Do not add a texturing step when preserving Free download eligibility.
- Free does not provide an API key or external integration access for LYCEUM. The Developer Platform Playground's limited Image-to-3D trial with a built-in key is not production API access. The bridge must not call the Meshy API, request an API key, or store credentials.
- Free-plan outputs use CC BY 4.0 and require attribution, including for commercial use.

## Implemented bridge scope
- In-app link to the Meshy web application.
- Browser-local manual tracker for remaining monthly credits and eligible untextured Meshy 6 Lite downloads.
- Clear display of plan limits, Free API-key/external-integration restriction, license requirement, and 3D/2D compatibility boundary.
- Tracker data is stored in this browser only and is not synchronized with Meshy; values are manually maintained and never decrement automatically.
- Storage failures are handled without breaking the tracker; UTC month rollover refreshes the displayed limits and is also checked when the page regains focus/visibility.

## Explicit non-scope
- No automated API rigging or animation.
- No credit purchases, paid plan prompts, billing, or key handling.
- No automatic asset download, no upload to a Meshy endpoint, and no 3D renderer/import pipeline yet.
- No replacement of LYCEUM's approved 2D character asset contract: PSD editable master, transparent PNG exports per independently animated part, and CDR companion only for genuinely vector-native elements. SVG remains prohibited for character artwork.

## Safe usage workflow
1. Open Meshy from the LYCEUM Meshy Free tab.
2. Use a suitable 3D humanoid or quadruped model in a clear A/T pose. Textures are not required for Web App rigging.
3. Preserve Free download eligibility by keeping the Meshy 6 Lite model untextured; textured models (including after texturing), Meshy 6/7, T2.5, and 3D Agent outputs are not Free-download eligible.
4. Confirm the account UI explicitly allows the requested action. Stop if it asks for upgrade, payment, or a paid plan.
5. Only download eligible untextured Meshy 6 Lite outputs while within the 10-download monthly allowance.
6. Check CC BY 4.0 attribution and inspect the result manually.
7. Do not classify a 3D Meshy result as a production LYCEUM 2D character asset.

## Official references
- Free plan: https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan
- Plan comparison: https://help.meshy.ai/en/articles/12062933-which-meshy-plan-is-right-for-you-free-vs-pro-vs-premium-vs-ultra
- Rigging API scope and restrictions: https://docs.meshy.ai/en/api/rigging
- API pricing: https://docs.meshy.ai/en/api/pricing
