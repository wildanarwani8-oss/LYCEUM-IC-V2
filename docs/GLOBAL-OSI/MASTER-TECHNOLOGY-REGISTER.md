# GLOBAL-OSI — Master Technology Register

**Document ID:** GLOBAL-OSI-MTR-001  
**Version:** 0.1.0  
**Prepared:** 2026-12-28 (Asia/Jakarta)  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Path:** `docs/GLOBAL-OSI/MASTER-TECHNOLOGY-REGISTER.md`  
**Status:** Research inventory / living document; not an implementation approval.

> Purpose: consolidate technology, engineering, and architecture research relevant to IX V2 and the Android-first MVP 30-day initiative. This register distinguishes documented research, repository evidence, candidates, and items still requiring a proof of concept. Inclusion does not mean a technology is installed, integrated, production-ready, legally cleared, or selected.

## 1. Evidence and status rules

| Status | Meaning |
|---|---|
| **REPO-EVIDENCED** | A relevant source file, audit, contract, or implementation was found in the current repository. The exact scope and limitations are stated. |
| **RESEARCHED** | It appears in the prior research inventory or project research record. A fresh technical validation may still be needed. |
| **CANDIDATE** | Worth evaluating for a defined MVP role; not selected. |
| **NEEDS-POC** | Requires a reproducible runtime, quality, compatibility, or performance test. |
| **LICENSE-REVIEW** | Code, model weights, datasets, voice/persona rights, or attribution need separate review. |
| **NOT-VERIFIED** | No sufficient evidence of working integration or production readiness is recorded. |
| **BLOCKED** | A known dependency, permission, legal, quota, or technical blocker prevents progression. |

A repository's code license does not automatically license its model weights, datasets, voices, images, or outputs. Pin exact versions/revisions and preserve source evidence before making a selection.

## 2. AI character and video-generation engines

| Technology | Research purpose | Current register status | Primary source |
|---|---|---|---|
| SadTalker | Animate a single portrait using audio/expression inputs; first synthetic-image POC candidate | CANDIDATE; NEEDS-POC; no successful MVP POC claimed | https://github.com/OpenTalker/SadTalker |
| LivePortrait | Portrait animation and motion transfer; comparison candidate | CANDIDATE; NEEDS-POC | https://github.com/KwaiVGI/LivePortrait |
| MuseTalk | Audio-driven lip-sync | CANDIDATE; NEEDS-POC | https://github.com/TMElyralab/MuseTalk |
| EchoMimic V2 | Audio-driven portrait / upper-body animation | CANDIDATE; NEEDS-POC | https://github.com/antgroup/echomimic_v2 |

**MVP direction recorded:** Single Image to Living Character. The first proof video is “Kelas Santai Pak Guru Aidan”. The first POC must use synthetic imagery; the approved Pak Guru Aidan master portrait is held back until the pipeline, license, and quality gates pass. Do not claim any engine is selected or production-ready based only on this inventory.

## 3. Speech, TTS, voice, and audio engineering

The repository already contains dedicated TTS license, provider, and runtime audits. Their findings are more specific than a generic technology shortlist.

| Technology / candidate | Research finding recorded in repository | Status / caution | Evidence |
|---|---|---|---|
| Laras + Pocket TTS Indonesian | CPU-first local Indonesian TTS candidate; published interface and hardware observations recorded | CANDIDATE; LICENSE-REVIEW for weights, attribution, dataset and reference voice; not yet integrated/tested by LYCEUM | `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md` |
| Piper TTS | Indonesian official/community voice candidates identified; voice model cards must be checked individually | CANDIDATE; LICENSE-REVIEW; actual runtime compatibility not verified | `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md`, `docs/VOICE-WORKER-RUNTIME-COMPATIBILITY-AUDIT.md` |
| Kokoro TTS | Present in worker/provider contract scope | Mock worker path was tested; real runtime/model loading and audio quality NOT VERIFIED | `docs/VOICE-WORKER-RUNTIME-COMPATIBILITY-AUDIT.md` |
| Qwen3-TTS Sundanese community fine-tune | Sundanese candidate based on OpenSLR SLR44 identified | CANDIDATE; LICENSE-REVIEW for dataset lineage/derivative terms; quality and hardware NEEDS-POC | `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md`, `docs/AINUN-TTS-LICENSE-GATE.md` |
| VoxCPM1.5 + Sundanese LoRA | Secondary Sundanese candidate; reported evaluation limitations recorded | CANDIDATE; NEEDS-POC and LICENSE-REVIEW | `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md` |
| Meta MMS TTS (Indonesian/Sundanese) | Checkpoints identified; CC-BY-NC-4.0 restriction recorded | Excluded from monetized production under the recorded license review unless rights change | `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md` |
| Gemini hosted TTS | Existing repository path and policy review recorded | Hosted provider; under-18 product restriction and model/voice provenance concerns recorded; do not silently replace current production path | `docs/AINUN-TTS-LICENSE-GATE.md`, `docs/AINUN-SUPERBRAIN-ARCHITECTURE.md` |

Related engineering: provider-neutral adapter contracts, job queue, worker heartbeat/claim/completion, WAV persistence, WAV structural validation, language/voice selection, PCM profile validation, retry/failure handling, and license gate. The existing worker audit explicitly distinguishes mock integration from a real installed Kokoro/Piper runtime.

**Key repository evidence:**
- `docs/AINUN-TTS-LICENSE-GATE.md`
- `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md`
- `docs/VOICE-WORKER-RUNTIME-COMPATIBILITY-AUDIT.md`
- `docs/AINUN-TTS-DISPATCH-GATE-AUDIT.md`
- `docs/AINUN-TTS-ROUTING-INTEGRATION.md`
- `docs/ainun-tts-license-manifest.schema.json`

## 4. Character identity, computer vision, and quality evaluation

These technologies were identified for a future Character Identity Evaluation Engine and media QC matrix. Their inclusion is a research shortlist, not evidence of a completed benchmark on Pak Guru Aidan.

| Technology | Intended role | Status | Primary source |
|---|---|---|---|
| DINOv2 | General visual representation and image similarity features | CANDIDATE; NEEDS-POC | https://github.com/facebookresearch/dinov2 |
| SigLIP 2 / Big Vision | Image-text and visual representation comparison | CANDIDATE; pin exact model/card before testing | https://github.com/google-research/big_vision |
| MediaPipe | Face/body landmarks and tracking primitives | CANDIDATE | https://github.com/google-ai-edge/mediapipe |
| OpenCV | Image/video preprocessing and computer-vision utilities | CANDIDATE | https://github.com/opencv/opencv |
| LPIPS | Perceptual image similarity metric | CANDIDATE; define reference/crop protocol | https://github.com/richzhang/PerceptualSimilarity |
| MMPose | Human pose/keypoint estimation | CANDIDATE | https://github.com/open-mmlab/mmpose |
| SAM 2 | Image/video segmentation | CANDIDATE | https://github.com/facebookresearch/sam2 |
| VMAF | Video quality metric | CANDIDATE; not a character-identity metric | https://github.com/Netflix/vmaf |
| SFace | Face representation/verification | CANDIDATE; privacy and suitability review required | https://github.com/opencv/opencv_zoo |
| InsightFace | Face analysis/recognition toolkit | CANDIDATE; model/dataset licensing review required | https://github.com/deepinsight/insightface |
| AdaFace | Face recognition representation | CANDIDATE; model/dataset licensing review required | https://github.com/mk-minchul/AdaFace |

Evaluation dimensions to define before benchmarking: face/identity stability, hair/glasses/facial-hair preservation, expression consistency, pose deviation, frame-to-frame flicker, lip-sync alignment, segmentation edge quality, and output video quality. Do not use a single similarity score as proof of identity preservation.

## 5. Android application engineering

Android-first is the product platform requirement. The following are mapped technologies and candidates; this list does not assert that every item is currently implemented in the IX V2 repository.

| Technology | Intended responsibility | Status | Primary documentation |
|---|---|---|---|
| Kotlin | Native Android application language | CANDIDATE / platform foundation | https://kotlinlang.org/docs/home.html |
| Jetpack Compose | Native declarative UI | CANDIDATE | https://developer.android.com/compose |
| Android Architecture guidance | UI/data/domain separation and lifecycle practices | RESEARCHED | https://developer.android.com/topic/architecture |
| Room | Structured local project database | CANDIDATE | https://developer.android.com/training/data-storage/room |
| SQLite | Embedded relational persistence | CANDIDATE | https://www.sqlite.org/docs.html |
| DataStore | Small settings/preferences persistence | CANDIDATE | https://developer.android.com/topic/libraries/architecture/datastore |
| WorkManager | Deferrable/reliable background work | CANDIDATE | https://developer.android.com/topic/libraries/architecture/workmanager |
| CameraX | Camera capture/input | CANDIDATE; only if MVP needs capture | https://developer.android.com/training/camerax |
| Media3 | Playback and media application components | CANDIDATE | https://developer.android.com/media/media3 |
| MediaCodec | Platform codec encode/decode | CANDIDATE; device capability tests required | https://developer.android.com/reference/android/media/MediaCodec |
| FFmpeg | Media conversion/filtering and command-line media operations | CANDIDATE; Android packaging and license configuration required | https://ffmpeg.org/ |
| ONNX Runtime Mobile | On-device ONNX inference | CANDIDATE; model/device benchmark required | https://onnxruntime.ai/docs/get-started/with-mobile.html |
| LiteRT | On-device model inference | CANDIDATE; model conversion/delegate benchmark required | https://ai.google.dev/edge/litert |
| Retrofit / OkHttp | HTTP API client/network transport | CANDIDATE | https://square.github.io/retrofit/ ; https://square.github.io/okhttp/ |
| Ktor | Kotlin server/client networking | CANDIDATE; choose only if it simplifies the selected boundary | https://ktor.io/ |

MVP rule: select the smallest Android stack that supports the first end-to-end video. Avoid adding duplicate networking, database, or media frameworks without a measured requirement.

## 6. Backend, database, storage, and communication

| Technology | Intended role | Status / open question | Primary source |
|---|---|---|---|
| PostgreSQL | Server-side relational data | CANDIDATE; schema and hosting fit to be confirmed | https://www.postgresql.org/ |
| Drizzle ORM | TypeScript database access layer | REPO-EVIDENCED as a RENAISSANCE/IX ecosystem technology; verify exact branch before reuse | https://orm.drizzle.team/ |
| tus / tusd | Resumable uploads | CANDIDATE; verify Android client and server operations | https://github.com/tus/tusd |
| Garage | S3-compatible object storage | CANDIDATE; license, maturity, operations and backup review required | https://github.com/deuxfleurs-org/garage |
| SeaweedFS | Distributed object/file storage | CANDIDATE; operational complexity and license review required | https://github.com/seaweedfs/seaweedfs |
| RustFS | S3-compatible object storage | CANDIDATE; maturity, license and operational evidence required | https://github.com/rustfs/rustfs |
| Keycloak | Identity and access management | CANDIDATE; may be excessive for a single-user MVP | https://www.keycloak.org/ |
| WebSocket | Bidirectional live status/events | CANDIDATE; only if polling/SSE is insufficient | https://developer.mozilla.org/en-US/docs/Web/API/WebSocket |
| Server-Sent Events (SSE) | Server-to-client progress updates | CANDIDATE; simpler one-way status option | https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events |
| Job queue / worker | Dispatch and track AI processing | RESEARCHED as a required system pattern; concrete queue implementation not selected | — |

Storage decision remains open. Garage, SeaweedFS, and RustFS must be compared on license, maturity, S3 compatibility, durability, backup/restore, resource use, and actual free operating cost. Do not infer that “open source” means zero infrastructure cost.

## 7. Video-production engineering and media pipeline

The repository contains an existing web/Canvas-oriented preview and frame-export path. A separate Android-native implementation must not be assumed from that evidence.

| Component / technique | Research or repository finding | Status |
|---|---|---|
| Character asset intake and preparation | Existing asset-intake, PSD/PNG, and archive documentation | REPO-EVIDENCED; production artwork acceptance is a separate gate |
| Rig/layer contracts | Character rig contracts and integration audits exist | REPO-EVIDENCED; contract/schema does not by itself prove a production rig |
| Motion primitives | Deterministic motion primitives documented in character animation audit | REPO-EVIDENCED on the audited feature branch; branch/HEAD and visual QC must be rechecked |
| Facial expression / visemes | Eye/mouth variants and Indonesian viseme work identified as required | NEEDS-POC |
| Audio-driven mouth movement | Existing audio-energy mouth movement described; explicitly not phoneme-accurate lip-sync | REPO-EVIDENCED with limitation |
| Timeline | Timeline and Studio workflow are present in project context | REPO-EVIDENCED; verify current branch before reuse |
| Canvas frame renderer | Shared preview/export frame-render path documented | REPO-EVIDENCED on audited branch; browser/build/visual validation must be rechecked |
| Video composer | Required to combine character, audio, subtitle, and scenes | NEEDS-POC / integration evidence required |
| Subtitle generation and rendering | Identified as an end-to-end production requirement | NEEDS-POC |
| MP4 encoding/export | MediaCodec/FFmpeg and server export are candidate paths | NEEDS-POC on target Android devices |
| Quality control | Identity, motion, lip-sync, audio, framing, subtitle and playback checks | RESEARCHED; acceptance thresholds need to be formalized |

Repository evidence:
- `docs/character-animation-integration-audit.md`
- `docs/TRIO-CHARACTER-ANIMATION.md`
- `docs/PAK-GURU-AIDAN-PNG-EXPORT-ACCEPTANCE.md`
- `docs/PAK-GURU-AIDAN-PIVOT-MEASUREMENT.md`
- `docs/AI-STUDIO-ASSET-INTAKE.md`

## 8. AI runtime, GPU, and experimentation

| Component | Recorded research | Status |
|---|---|---|
| Kaggle Notebooks | Used/planned as a free-first POC laboratory | RESEARCHED; current quota/runtime must be checked each session |
| NVIDIA Tesla T4 | A prior environment observation recorded 2× Tesla T4 | Historical observation only; NEEDS-RECHECK |
| PyTorch | Candidate/runtime foundation for research engines | CANDIDATE; environment-specific compatibility test required |
| CUDA | NVIDIA GPU runtime | CANDIDATE; version/driver compatibility must be pinned |
| FP16 | Reduced-precision inference candidate | NEEDS-POC; quality and memory impact must be measured |
| CUDA SDPA | Attention implementation/optimization candidate | NEEDS-POC per model/runtime |
| INT8 quantization | Model optimization candidate | NEEDS-POC; output quality must be measured |
| Model offloading | Memory management technique | NEEDS-POC; latency and stability impact must be measured |

No current Kaggle session, GPU quota, model installation, or successful SadTalker run is asserted by this register.

Primary sources:
- https://www.kaggle.com/docs/notebooks
- https://pytorch.org/
- https://developer.nvidia.com/cuda-toolkit

## 9. System architecture research

### 9.1 Product and repository boundaries
- **LYCEUM-IX-V2 / LYCEUM-IC-V2:** blueprint, product knowledge, and the existing IX codebase/documentation context.
- **RENAISSANCE:** separate friend-owned implementation target for the narrowly scoped Android MVP; do not assume its architecture should be redesigned.
- **GLOBAL-OSI:** technology evidence and selection register, not a new runtime service or application subsystem.

### 9.2 Conceptual MVP production flow
Brief / script → approved portrait and audio → AI character animation → video composition → subtitles/audio alignment → render/encode → QC → MP4 export → save/reopen project.

This is a target workflow, not a claim that all stages currently run end-to-end.

### 9.3 AI processing boundary
Android Studio UI → API/job dispatcher → AI processing worker → selected character/voice engine → media output → Android composition/export or approved server-side export.

Keep the execution boundary flexible until POC results establish which processing stages belong on-device and which require a remote GPU worker.

### 9.4 Application architecture
A small modular application boundary is preferred over introducing microservices for the MVP. Separate UI, project/data management, job orchestration, media pipeline, and provider adapters where this reduces coupling. Reuse existing RENAISSANCE architecture where suitable; no redesign is authorized by this register.

### 9.5 AINUN orchestration architecture
The repository's AINUN architecture document records seven conceptual layers: command/persona, reasoning, orchestration, universal research, knowledge/memory, multimodal execution, and verification/governance. Its standard loop is Understand → Decompose → Assign → Research → Debate/Critique → Verify → Synthesize → Execute → Learn. Provider catalogue entries are not live integrations.

Evidence: `docs/AINUN-SUPERBRAIN-ARCHITECTURE.md`.

## 10. Security, licensing, privacy, and FREE-FIRST gates

Before any engine or service is selected:
1. Record exact repository URL, release/tag/commit, model ID and immutable revision.
2. Review code, weights, tokenizer, dataset, reference voice, artwork, and output terms separately.
3. Record commercial-use rights, attribution, ShareAlike obligations, redistribution limits, and age/audience restrictions.
4. Check privacy/data retention and whether inputs leave the device.
5. Measure compute, storage, bandwidth, and free-tier quotas; do not equate free software with free hosting.
6. Reject or hold any provider whose license, quota, privacy, runtime, or total cost is unclear.
7. Do not activate paid APIs, services, subscriptions, or infrastructure without separate explicit approval.

## 11. Priority validation backlog

| Priority | Validation task | Exit evidence |
|---|---|---|
| P0 | Recheck current repo/branch and existing MVP constraints before reuse | Current branch/commit and relevant source files recorded |
| P0 | Synthetic-image SadTalker POC | Notebook, pinned dependencies/model revision, logs, output, runtime and GPU metrics |
| P0 | Compare LivePortrait only if SadTalker evidence requires it | Same input/test protocol and side-by-side QC |
| P0 | Confirm license chain for selected AI engine and model | Source, exact revision, code/weights/dataset terms, decision record |
| P1 | Validate lip-sync and Indonesian speech quality | Aligned audio/video sample and measured sync/QC |
| P1 | Establish Pak Guru Aidan identity-preservation protocol | Approved reference, repeatable crops/metrics, human QC |
| P1 | Android media encode/export POC | Device/API-level matrix, MP4 profile, playback and resource metrics |
| P1 | Storage comparison: Garage vs SeaweedFS vs RustFS | License, maturity, resource, backup/restore and cost evidence |
| P2 | Select minimal backend/job architecture | Architecture decision record and failure/retry contract |
| P2 | Formalize end-to-end acceptance | One reproducible input-to-MP4 test with saved logs and output |

## 12. Maintenance and change control

For each new entry, add:
- technology and intended role;
- official source and repository;
- exact version/revision/date checked;
- code/weights/dataset/license references;
- hardware/runtime requirements;
- cost and quota assumptions;
- dependencies and compatibility;
- experiment method and result;
- evidence links/artifacts;
- status, reviewer, and next action.

Update this document only when evidence changes. Keep an explicit change log. Do not upgrade a candidate to VERIFIED based solely on documentation, a model card, a mock test, or a repository catalogue entry.

## 13. Source documents already present in this repository

- `PROJECT-CONTINUITY.md`
- `docs/AINUN-SUPERBRAIN-ARCHITECTURE.md`
- `docs/AINUN-TTS-LICENSE-GATE.md`
- `docs/LOCAL-TTS-ALTERNATIVES-AUDIT.md`
- `docs/VOICE-WORKER-RUNTIME-COMPATIBILITY-AUDIT.md`
- `docs/character-animation-integration-audit.md`
- `docs/TRIO-CHARACTER-ANIMATION.md`
- `docs/AI-STUDIO-ASSET-INTAKE.md`
- `docs/PAK-GURU-AIDAN-PNG-EXPORT-ACCEPTANCE.md`
- `docs/PAK-GURU-AIDAN-PIVOT-MEASUREMENT.md`

## 14. Change log

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-28 | Initial consolidated inventory from prior IX V2 / GLOBAL-OSI research context and source documents verified in the repository. |
