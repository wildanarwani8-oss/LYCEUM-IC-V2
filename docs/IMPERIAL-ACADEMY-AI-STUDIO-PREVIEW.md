# Imperial Academy Prototype — Google AI Studio Preview

This guide opens the unmerged Imperial Academy 3D prototype in an isolated Google AI Studio Build workspace. It does not publish or deploy the app.

## Exact source to import

- Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
- Branch: `feat/imperial-academy-r3f-xr-prototype-2026-12-04`
- Expected source commit: `1a5d1fa6162ba376311f58978fa089901a4b21ce`
- Pull request: https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/pull/32

## Safe preview procedure

1. Open https://aistudio.google.com/ and enter **Build** mode.
2. Create a separate/temporary Build workspace for this prototype. Do not replace or overwrite the existing LYCEUM-IC-V2 master workspace.
3. In the prompt box, open **Add files (+)** and choose **Import from GitHub**.
4. Authorize Google AI Studio to access the repository if prompted.
5. Select `wildanarwani8-oss/LYCEUM-IC-V2`.
6. If the import flow offers a branch selector, choose `feat/imperial-academy-r3f-xr-prototype-2026-12-04`. Verify the imported source corresponds to commit `1a5d1fa6162ba376311f58978fa089901a4b21ce`.
7. Let Build Mode initialize its preview runtime. The app preview should appear in the right-hand pane.
8. In the app, open the **Imperial Academy** tab and inspect Gate, Courtyard, and Grand Hall. Try desktop movement controls first.
9. If the import flow does not let you select the feature branch, stop. Do not import the default branch as a substitute and do not push changes from the temporary workspace to GitHub. Ask the repository owner to confirm a safe branch-specific import route.

## Important limitations

- Importing into a separate Build workspace is for preview/testing only. Do not click Share, Publish, Deploy, or Cloud Run.
- This repository uses an Express server as well as Vite; keep the full-stack runtime enabled. A static-only host is not an equivalent preview.
- CI for the exact source commit passed `bun install`, `bun run lint`, and `bun run build`: https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/47290115099
- Passing CI does not prove browser interaction or XR headset compatibility.
- WebXR headset testing must be done on a supported headset/browser with a secure top-level origin and a real immersive session. The AI Studio preview is for checking the 3D desktop scene; it is not a substitute for physical headset testing.
- Do not merge PR #32 or deploy the project without explicit CEO approval.
