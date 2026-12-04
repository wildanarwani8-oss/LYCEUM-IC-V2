# Imperial Academy 3D / WebXR Prototype

**Status:** Draft vertical slice; not production-ready.  
**Implementation baseline:** React 19 + Three.js + React Three Fiber 9 + React Three XR 6.  
**Branch:** `feat/imperial-academy-r3f-xr-prototype-2026-12-04`

## Scope delivered in this prototype

- Adds an `Imperial Academy 3D` workspace tab without replacing the existing 2D Classroom production workspace.
- Creates a procedural first scene: Imperial Gate → Courtyard → Grand Hall.
- Mixes Roman colonnade elements with a broad, layered Pajajaran-inspired roof profile and timber veranda.
- Adds desktop WASD / arrow movement, mouse-look, and touch directional controls.
- Adds WebXR immersive-VR capability detection and a user-gesture entry action through `@react-three/xr`.
- Keeps the existing target application identity, production canvas, and project state separate from the new 3D world.

## XR requirements

The XR entry point requires all of the following:
1. A browser with WebXR immersive-VR support.
2. A compatible headset/runtime (for example, a supported Meta Quest browser/runtime).
3. The application served from HTTPS (or localhost during local development).
4. The user to activate the XR button directly, then accept the browser/headset permission prompt.

A desktop browser without a headset can still display and navigate the 3D scene, but cannot validate a real immersive session. XR support detection is not proof that a session successfully starts.

## Validation still required

- Regenerate and verify the Bun lockfile with the new package graph in a network-enabled development environment.
- Run `bun install`, `bun run lint`, and `bun run build`.
- Test desktop Chromium and mobile Chromium touch controls.
- Test XR entry, exit, headset tracking, frame pacing, and controller input on a physical supported headset.
- Verify the AI Studio Build Preview is serving this exact branch/commit before asking the CEO to test it.
- Perform accessibility and performance checks on low-end mobile devices.

## Known prototype limitations

- The first world is procedural geometry; it does not yet load approved production-grade GLB assets.
- The three location buttons reposition the view between the three initial zones; there is not yet a full collision system, teleport locomotion, or room-scale boundary handling.
- No XR hardware session has been tested by this change.
- The visual reconstruction is a design interpretation, not an archaeological reconstruction claim.
- The prototype does not change or merge existing open UI, backend, or 3D foundation pull requests.

## Approval gates

This branch and its pull request are for review only. Do not merge to `main`, deploy, or enable XR in the production application until dependency lock, CI, browser, mobile, and headset validation have passed and the CEO approves the integration.
