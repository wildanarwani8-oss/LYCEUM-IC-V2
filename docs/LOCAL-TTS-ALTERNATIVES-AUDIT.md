# Local TTS Alternatives Audit — Indonesian and Sundanese

Date: 2026-12-01
Scope: public documentation/model-card research only. No model files fetched, no dependencies installed, no runtime launched, no audio generated.

## Executive decision

- **Indonesian, CPU-first candidate:** Laras + Pocket TTS Indonesian weights. Explicitly CPU-first, documented local HTTP API, CC-BY-4.0 weights; commercial use subject to attribution and change notices. Hardware measurements are published. Candidate for later approved evaluation, not yet integrated or tested by LYCEUM.
- **Indonesian, existing native candidate:** Piper has two listed Indonesian voices (official News TTS and community Indo Goreng). Review each voice MODEL_CARD/license individually; catalog presence does not prove local installation or commercial clearance.
- **Sundanese, strongest license-positive lead:** community fine-tuned Qwen3-TTS 0.6B Sundanese model (Apache-2.0 on its model card), trained on OpenSLR SLR44. Female-speaker-only; no published human quality evaluation or reliable hardware benchmark. Dataset licensing and model provenance need separate legal review. Not production-ready.
- **Sundanese, secondary research candidate:** VoxCPM1.5 Sundanese LoRA (Apache-2.0 on adapter card) on top of VoxCPM1.5. Reported ASR-judge WER is 47.86%, with no human MOS evaluation; official docs list about 6 GB VRAM for VoxCPM1.5. Not production-ready.
- **Not eligible for monetized LYCEUM output:** Meta MMS TTS Indonesian and Sunda checkpoints are CC-BY-NC-4.0; legacy TTS-Indonesia-Gratis explicitly says not to use its model for commercial purposes, even though the application repository itself has an MIT/GPL code license. Do not confuse code license with weight license.

## Candidate comparison

| Candidate | Language evidence | License / commercial gate | Local interface | Hardware evidence | Decision |
|---|---|---|---|---|---|
| Piper official + community voices | Indonesian id_ID; 2 models listed: official rhasspy News TTS and community psilab Indo Goreng. No Sundanese listed. | Engine/code and each voice are separate license checks. Official voice docs warn individual voice MODEL_CARD licenses may be restrictive. | Native HTTP: GET /voices; POST / with JSON text/voice and raw WAV response. | ONNX VITS local engine; no minimum CPU/RAM benchmark verified in this audit. | Keep for Indonesian; per-voice license gate before commercial use. |
| Laras + Pocket TTS Indonesian | Indonesian-focused; no Sundanese profile documented. | Laras code MIT OR Apache-2.0; Pocket TTS and Indonesian weights CC-BY-4.0. Attribution, license link and change notice required. Dataset/reference audio must be reviewed separately. | POST /tts JSON {text, voice?, takes?}; audio/wav 24 kHz mono PCM16. Also POST /tts/stream. | Published: about 2.5 GB RAM manual setup. Benchmark 4 vCPU / 8 GB RAM, peak 2.1 GB, RTF 0.26; 2 vCPU / 3.7 GB, peak 1.6 GB, RTF 0.60–1.09. Not a promise for the user's PC. | Best first Indonesian CPU-first evaluation candidate. |
| Meta MMS-TTS facebook/mms-tts-ind and facebook/mms-tts-sun | Dedicated Indonesian (ind) and Sunda (sun) checkpoints exist. | CC-BY-NC-4.0. Non-commercial restriction conflicts with LYCEUM's intended monetization. | Transformers/PyTorch VITS model API; no native HTTP server contract documented on model card. | No reliable minimum hardware benchmark on model card. Separate model per language. | Exclude from monetized production; research-only unless rights change. |
| Qwen3-TTS Sundanese community fine-tune alkhrzmy/qwen3-tts-0.6b-sundanese | Explicit Sundanese (su), trained on OpenSLR SLR44; female voice only. | Model card says Apache-2.0. Base is Qwen3-TTS 0.6B. Dataset/source terms and derivation need legal review before distribution/commercial use. | Python qwen_tts API shown in model card; no ready-made HTTP protocol documented. Needs a thin local service/adapter. | Model card calls it 0.6B family but lists 0.9B parameters, BF16. No author-published inference RAM/VRAM/CPU benchmark. CPU performance unknown. | Strongest license-positive Sunda lead to investigate, but quality and hardware remain unverified. |
| VoxCPM1.5 + Sundanese LoRA souba67/voxcpm-sunda-lora-full | Fine-tuned on 4,213 SLR44 utterances (about 5.4 h), 41 speakers. | Adapter card Apache-2.0; base VoxCPM1.5 card Apache-2.0 but says research/development and cautions against commercial production without rigorous evaluation. | Python VoxCPM inference with LoRA checkpoint; no standard HTTP protocol in adapter card. | Official VoxCPM series table lists about 6 GB VRAM for VoxCPM1.5; LoRA adds overhead. Training used a Kaggle T4, not proof of minimum inference hardware. | Secondary experimental candidate only. |
| Legacy TTS-Indonesia-Gratis / samdgea/tts-indonesia | Indonesian, Javanese and Sundanese speakers including Asep (Sunda). | App repository has MIT/GPL metadata, but README explicitly says model is not for commercial purposes. Model/weight rights are not cleared for monetization. | Gradio app; documented CLI and local web UI. | README says first run downloads about 330 MB checkpoint; Python 3.11 venv in instructions. No modern hardware benchmark. | Exclude from monetized LYCEUM use. |

## Important technical findings

### Piper Indonesian
- Current upstream Piper catalogue lists Bahasa Indonesia (id_ID) and two catalogued models on PiperHub: official rhasspy/piper-voices News TTS (female, medium) and community psilab/piper-tts-finetune Indo Goreng (male, medium).
- The official Piper voice page says each voice has its own MODEL_CARD and may have restrictive license terms. Do not assume every voice is commercially reusable.
- The actual local voice inventory is the running server's GET /voices, not the public catalogue.
- Native HTTP protocol remains GET /voices then POST / with JSON text/voice and raw WAV response. This is already represented by the native adapter fixture after the earlier route correction.

### Laras Indonesian
- Laras is an existing CPU-first ONNX/Rust/Python service around Pocket TTS Indonesian, not a new model.
- Published local HTTP route: POST /tts with {text, voice?, takes?}; response is audio/wav, 24 kHz mono PCM16. POST /tts/stream is available for sentence streaming.
- Documented manual requirements: Rust >=1.92, Python >=3.10 and about 2.5 GB RAM when optional Whisper-small scoring is included.
- Published benchmarks are from Xeon 8255C test machines, not from the LYCEUM user's PC. At 4 vCPU / 8 GB, peak RAM 2.1 GB and RTF 0.26; at 2 vCPU / 3.7 GB, peak RAM 1.6 GB and RTF 0.60–1.09.
- Its model profile is Indonesian (LARAS_LANG=id); do not claim Sunda support simply because it is extensible by adding language profiles.
- Service defaults to loopback; if exposed beyond localhost, configure authentication and network protections.

### Sundanese candidates
- Meta MMS has a dedicated facebook/mms-tts-sun checkpoint, but the model license is CC-BY-NC-4.0. It is not suitable for monetized LYCEUM content. MMS Indonesian is similarly CC-BY-NC-4.0.
- Qwen3-TTS community fine-tune is an Apache-2.0-listed Sundanese checkpoint. Its model card describes female-only training and a Python API, but has no reported WER/MOS or real-time hardware measurements. The model card's example references an Indonesian repository name while the repository is Sunda-specific; treat this as a documentation inconsistency and verify before implementation.
- VoxCPM LoRA reports ASR-judge WER 47.86% compared with 85.47% for the base on its small test set; the author says there is no human MOS yet. Do not interpret this as production quality.
- Legacy TTS-Indonesia-Gratis has a Sundanese speaker sample but explicitly prohibits commercial use of its model. The MIT/GPL app code does not override model restrictions.

## Recommended staged plan (no activation)

1. **Indonesian:** keep Piper as an existing adapter; independently assess the official News TTS voice license and community Indo Goreng license. Evaluate Laras as a separate provider candidate because its CPU profile and CC-BY model attribution are documented. Do not integrate until a provider contract, license manifest, and test plan are approved.
2. **Sundanese:** first perform metadata/legal review of Qwen3-TTS Sundanese + base model + OpenSLR SLR44 terms; check its model card inconsistency and ask for human evaluation evidence. Keep VoxCPM LoRA as a fallback research candidate, not production.
3. Do not use MMS or legacy TTS-Indonesia model weights for monetized output under their currently stated restrictions.
4. Before any runtime smoke test, obtain explicit CEO approval and inspect only already-installed local assets. No download, install, launch, or service activation is authorized by this audit.

## Hardware note
No CPU, RAM, GPU/VRAM, operating-system or free-storage specifications for the user's computer are present in project records. Hardware recommendations above are upstream-published figures only. Do not assume the user's PC can run any candidate until its specs are voluntarily provided and a benchmark is approved.

## Upstream references
- Piper API: https://github.com/hawkhai/piper-tts/blob/main/docs/API_HTTP.md
- Piper voices: https://github.com/hawkhai/piper-tts/blob/main/docs/VOICES.md
- Piper Indonesian voice catalogue: https://piperhub.org/voices/language/id/
- Laras: https://github.com/Urdemonlord/laras-tts
- Pocket TTS Indonesian weights: https://huggingface.co/anak10thn/pocket-tts-indonesian
- MMS Sunda: https://huggingface.co/facebook/mms-tts-sun
- MMS Indonesian: https://huggingface.co/facebook/mms-tts-ind
- Qwen3-TTS Sundanese: https://huggingface.co/alkhrzmy/qwen3-tts-0.6b-sundanese
- VoxCPM Sundanese LoRA: https://huggingface.co/souba67/voxcpm-sunda-lora-full
- VoxCPM1.5 base: https://huggingface.co/openbmb/VoxCPM1.5
- Legacy Sundanese model: https://github.com/drat/TTS-Indonesia-Gratis


## 2026-12-01 — Voice-specific license and training-data provenance review

This section supersedes any earlier broad statement that Piper's Indonesian voices were merely awaiting a generic per-voice license check.

### Piper voice 1: official `id_ID-news_tts-medium` (rhasspy)
- Voice metadata: Indonesian (id_ID), one speaker, medium quality, 22,050 Hz.
- The voice's MODEL_CARD links the training dataset to `s-sakti/data_indsp_news_tts`.
- That dataset repository explicitly declares **CC-BY-NC-SA 4.0**. It permits non-commercial use with attribution/share-alike conditions, and prohibits commercial use.
- The Piper voices repository's MIT license does not override the underlying dataset restriction. The model card itself says “License: See URL”; its linked source data is the critical provenance.
- Decision: **BLOCKED for monetized LYCEUM output** unless a separate commercial license is obtained from the relevant rights holder and documented. Do not use for revenue-generating Pak Guru Aidan videos under current evidence.

### Piper voice 2: community `Indo Goreng` (`psilab/piper-tts-finetune`)
- PiperHub lists Indonesian, male (pitch-estimated), one speaker, medium quality, 22,050 Hz.
- PiperHub reports **license not specified** and no associated dataset. No independently verifiable model card/data provenance or license grant was established in this audit.
- Decision: **UNKNOWN / NOT APPROVED** for commercial use. Absence of a license is not permission. Ask the publisher for the model license, training dataset provenance and speaker consent/rights before any use.

### Qwen3-TTS Sundanese fine-tune: license chain and provenance
- Fine-tune card declares Apache-2.0 and identifies base model `Qwen/Qwen3-TTS-12Hz-0.6B-Base`, also declared Apache-2.0 by Qwen.
- The fine-tune card explicitly identifies OpenSLR SLR44 female Sundanese data as training source.
- OpenSLR SLR44 page states **CC-BY-SA 4.0**, identifies the collection as high-quality transcribed Sundanese speech, says it was collected by Google in collaboration with Universitas Pendidikan Indonesia, and provides separate female (861 MB) and male (610 MB) archives. The fine-tune card says female-only.
- The dataset's ShareAlike term creates a material licensing question for redistributed fine-tuned weights and related adaptations. The model card's Apache-2.0 declaration alone does not resolve the dataset's terms. This audit does not decide whether trained weights are an adaptation/derivative of the licensed recordings or whether ShareAlike applies to weights; obtain qualified legal review or written rights-holder clarification before monetized distribution/use.
- Provenance/documentation inconsistency: model card sample loads `alkhrzmy/qwen3-tts-0.6b-indonesian` and sets `language="auto"`, despite the repository being Sundanese-specific. Do not copy this sample; pin the actual Sundanese repo revision and verify the correct language enum/API from source before any implementation.
- Qwen official base card lists ten languages (zh, en, ja, ko, de, fr, ru, pt, es, it), not Sundanese. Sunda capability is therefore the community fine-tune claim and must be independently evaluated.
- Model card reports 0.9B parameters, BF16. No author-published minimum hardware benchmark or human MOS/independent pronunciation audit was found.
- Decision: **LEGAL REVIEW REQUIRED / NOT APPROVED** for commercial production until the dataset ShareAlike chain, base/tokenizer revisions, fine-tune revision and outputs/redistribution terms are reviewed. The declared Apache-2.0 metadata is recorded but not treated as sufficient clearance.

### Laras contract clarification
- Laras API is documented as `POST /tts` with `{text, voice?, takes?}`; output `audio/wav`, 24 kHz mono PCM16. `voice` is a server-side reference WAV path; AINUN must map a pre-approved voice ID to a configured path and never accept arbitrary caller-supplied filesystem paths.
- `takes` is 1–5; set it explicitly in the adapter. `POST /tts/stream` is deferred because it uses chunked/unknown-length WAV semantics.
- `paceRate` is not documented by Laras API; reject non-default pace until upstream exposes a tested control. Language profile must report `id`.
- Laras code is MIT OR Apache-2.0; Pocket TTS code MIT; Pocket TTS weights and Indonesian weights CC-BY-4.0. Dataset/reference voice assets remain separately licensed. Use attribution text from the upstream notice and keep source links.
- Upstream reports CPU-first operation, but all local runtime/performance compatibility remains unverified on LYCEUM hardware.

### Current commercial-use decision
| Voice/model | Current status | Reason |
|---|---|---|
| Piper official Indonesian News TTS | BLOCKED | Linked INDspeech dataset is CC-BY-NC-SA 4.0 |
| Piper community Indo Goreng | UNKNOWN / NOT APPROVED | Voice/model license and dataset provenance not specified |
| Qwen3-TTS Sundanese fine-tune | LEGAL REVIEW REQUIRED / NOT APPROVED | SLR44 CC-BY-SA 4.0 provenance vs Apache-2.0 fine-tune declaration requires review |
| Laras + Pocket TTS Indonesian | CONDITIONAL CANDIDATE | CC-BY-4.0 weights with attribution; reference voice/data and exact pinned revisions still require manifest review |

### Additional source references
- Official Piper voice card: https://huggingface.co/rhasspy/piper-voices/blob/main/id/id_ID/news_tts/medium/MODEL_CARD
- INDspeech_NEWS_TTS source and CC-BY-NC-SA 4.0 license: https://github.com/s-sakti/data_indsp_news_tts
- Indo Goreng voice listing and unspecified license: https://piperhub.org/id/model/indo-goreng-indonesian-id-medium/
- Qwen fine-tune model card and base reference: https://huggingface.co/alkhrzmy/qwen3-tts-0.6b-sundanese
- Qwen official base card: https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base
- OpenSLR SLR44 CC-BY-SA 4.0 source: https://www.openslr.org/44


## 2026-12-01 — Correction and extension: Gemini, Kokoro and current Piper provenance

This section supersedes the earlier Piper News TTS lineage note above. The current primary MODEL_CARD at `rhasspy/piper-voices/id/id_ID/news_tts/medium/MODEL_CARD` points to the Kaggle *Indic TTS Malayalam Speech Corpus* and says the model was fine-tuned from U.S. English `lessac`. The card does not establish how those sources relate to the Indonesian model. The earlier association with `s-sakti/data_indsp_news_tts` is not supported by the current card and is withdrawn. That separate INDspeech repository does declare CC-BY-NC-SA-4.0, but its terms must not be assigned to this Piper voice without lineage evidence. Piper News TTS is now UNKNOWN / REVIEW_REQUIRED, not DENY on that prior basis.

- **Gemini TTS:** current Google docs list `gemini-3.8-flash-tts` and `gemini-3.8-flash-lite-tts`; Indonesian is supported, while Sundanese is not listed. The Google API Additional Terms effective 2026-03-23 say the API cannot be used as part of an application directed to or likely accessed by people under 18. Since LYCEUM's educational product includes children, Gemini is blocked for embedded LYCEUM use pending written Google clarification or a genuinely adult-only product boundary. Unpaid service prompts/responses may be used to improve Google services and human reviewers may process them; do not submit sensitive, confidential or personal information. Google does not claim ownership of generated content, but customers remain responsible and applicable law may require attribution. Voice replication needs consent audio and custom voice resources have documented retention TTLs.
- **Kokoro-82M:** Apache-2.0 weights, MIT inference code, GPL-3.0 `espeak-ng` dependency. Official voice catalogue lists English (US/UK), Japanese, Mandarin, Spanish, French, Hindi, Italian and Brazilian Portuguese; Indonesian and Sundanese are absent. Upstream describes permissive/public-domain/synthetic training data and names Koniwa (CC-BY-3.0) and SIWIS (CC-BY-4.0), but does not publish a complete per-voice data manifest. Do not create id/su manifests for this model.
- **Piper Indo Goreng:** PiperHub lists Indonesian, one speaker (`voice-0`), 22,050 Hz, no related dataset, and license "not specified". Engine MIT does not license this voice artifact. Keep UNKNOWN / REVIEW_REQUIRED.
- Exact evidence, terms, model IDs, required rights-holder proof, registry decisions and test coverage are in [GEMINI-KOKORO-PIPER-LICENSE-AUDIT.md](./GEMINI-KOKORO-PIPER-LICENSE-AUDIT.md).

No model weights were fetched; no dependency/runtime was installed or started; no API was called; no audio was generated.
