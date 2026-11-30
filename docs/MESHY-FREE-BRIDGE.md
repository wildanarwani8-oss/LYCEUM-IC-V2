# Meshy Free Bridge — LYCEUM

Status: optional manual workflow, Free plan only.

## CEO-approved boundaries
- Budget target: Rp0. Do not upgrade, purchase credits, enable billing, or create a paid subscription.
- Meshy Free currently provides 100 credits per month. Credits reset at 00:00 UTC on the first day of each month and do not roll over.
- Free accounts have up to 10 monthly downloads for Meshy 6 Lite models. Meshy 6/7 downloads may require a paid plan.
- Meshy API is unavailable on Free. The LYCEUM bridge must not call the Meshy API, request an API key, or store credentials.
- Free-plan outputs use CC BY 4.0 and require attribution, including for commercial use.

## Implemented bridge scope
- In-app link to the Meshy web application.
- Browser-local manual tracker for remaining monthly credits and eligible downloads.
- Clear display of plan limits, API restriction, license requirement, and 3D/2D compatibility boundary.
- Tracker data is stored in this browser only and is not synchronized with Meshy.

## Explicit non-scope
- No automated API rigging or animation.
- No credit purchases, paid plan prompts, billing, or key handling.
- No automatic asset download, no upload to a Meshy endpoint, and no 3D renderer/import pipeline yet.
- No replacement of LYCEUM's approved 2D character asset contract: PSD editable master, transparent PNG exports per independently animated part, and CDR companion only for genuinely vector-native elements. SVG remains prohibited for character artwork.

## Safe usage workflow
1. Open Meshy from the LYCEUM Meshy Free tab.
2. Use a suitable textured 3D humanoid or quadruped model; standard clear A/T poses improve rigging success.
3. Confirm the account UI explicitly allows the requested action before spending credits.
4. Only download eligible Meshy 6 Lite outputs while within the free download allowance.
5. Check CC BY 4.0 attribution and inspect the result manually.
6. Do not classify a 3D Meshy result as a production LYCEUM 2D character asset.

## Official references
- Free plan: https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan
- Plan comparison: https://help.meshy.ai/en/articles/12062933-which-meshy-plan-is-right-for-you-free-vs-pro-vs-premium-vs-ultra
- Rigging API scope and restrictions: https://docs.meshy.ai/en/api/rigging
- API pricing: https://docs.meshy.ai/en/api/pricing
