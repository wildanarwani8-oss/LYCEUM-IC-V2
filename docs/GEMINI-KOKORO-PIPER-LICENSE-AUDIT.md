# Gemini, Kokoro and Piper — License & Provenance Audit

Date: 2026-12-01  
Scope: public model-card, provider-documentation and terms review. Metadata/config/docs/tests only. No API calls, model downloads, dependency installation, inference, service activation, audio generation or merge.

## Executive decisions

| Provider / candidate | Indonesian | Sundanese | Rights/provenance | AINUN decision |
|---|---|---|---|---|
| Google Gemini 3.8 Flash TTS | Documented supported language | Not listed in current supported-language table | Hosted proprietary service; public model-specific training dataset/voice license not supplied. Additional Terms contain an under-18 API-client restriction and unpaid-data-use terms. | **BLOCKED for embedding in LYCEUM's all-ages/child-accessible product** pending written Google clarification or a genuinely adult-only product boundary. No exact voice selected. |
| Google Gemini 3.8 Flash-Lite TTS | Documented supported language | Not listed in current supported-language table | Same service terms and data/voice constraints as above. | Same block. |
| Kokoro-82M v1.0 | Not listed | Not listed | Model weights Apache-2.0; upstream says inference code MIT and espeak-ng dependency GPL-3.0. Training data is described broadly as permissive/public-domain/synthetic, with named CC-BY sources, but no complete per-voice dataset manifest. | **Not eligible for LYCEUM Indonesian/Sunda routing**. Keep disabled; no id/su manifest is created. |
| Piper `id_ID-news_tts-medium` | Catalogued as Indonesian | Not listed | Current voice MODEL_CARD points to a Kaggle *Indic TTS Malayalam Speech Corpus* and says fine-tuned from U.S. English lessac. The relation to the Indonesian voice weights and the dataset license are not established. | **REVIEW_REQUIRED / NOT APPROVED**. Prior attribution to INDspeech_NEWS_TTS CC-BY-NC-SA is withdrawn because that lineage is not supported by the current card. |
| Piper `indo-goreng` | Catalogued as Indonesian | Not listed | PiperHub lists one speaker (`voice-0`), 22.05 kHz and no stated license or associated dataset. | **REVIEW_REQUIRED / NOT APPROVED**. |

None of these candidates is monetization-enabled or runtime-enabled in the registry. A public catalogue or open-source engine license is not a grant to use an individual voice model.

## 1. Google Gemini hosted TTS

### Exact models and API

The current Google speech-generation guide lists:
- `gemini-3.8-flash-tts`
- `gemini-3.8-flash-lite-tts`

The documented interface uses the Interactions API (`POST /v1beta/interactions`) and the voice inventory (`GET /v1beta/voices`). The current docs list Indonesian for both models. Sundanese is not present in the supported-language table. Do not claim Sunda capability from the model's broad multilingual description alone.

The current guide describes 30 prebuilt studio voices (for example Kore, Puck, Charon, Aoede and others), an extended voice library queried by language/region/accent/persona, plus voice design, replication and remixing. The exact Indonesian voice inventory is dynamic; it must be queried and an exact voice ID pinned before a manifest can be approved. No voice ID has been selected for LYCEUM, so the manifest's pending voice ID is deliberately non-routable.

Default unary audio is documented as WAV / RIFF, 24 kHz, mono, 16-bit PCM. Style can be passed as `speech_metadata.style`. Multi-speaker requests support up to two prebuilt voices; custom/replicated voices should be synthesized by speaker turn.

### Terms, output rights, attribution and privacy

Gemini API Additional Terms effective 2026-03-23 state:
- API users must be 18 or older.
- Gemini API / AI Studio may not be used as part of an application directed to or likely accessed by individuals under 18.
- Google does not claim ownership over generated content, but may generate the same or similar content for others; the customer remains responsible for use and distribution.
- Attribution may be required by applicable law; preserve any API citation metadata and assess local disclosure obligations.
- For unpaid services (including AI Studio and unpaid Gemini API quota), prompts and responses may be used to provide, improve and develop Google products and machine-learning technologies. Human reviewers may read, annotate and process inputs and outputs. Google expressly says not to submit sensitive, confidential or personal information to unpaid services.
- Paid services have different data-use terms, but paid access/billing is outside the FREE-FIRST approval in this task.

Voice replication requires consent audio. The voice API also documents persistent custom voice resources with a one-year inactivity TTL and stateless replicated voice keys with a seven-day TTL. Do not upload Pak Guru Aidan or any real person's voice for replication without documented speaker consent, rights, retention notice and an approved data-handling basis.

**LYCEUM-specific result:** the project is intended for educational audiences including children. The under-18 API-client restriction makes embedding Gemini TTS into the LYCEUM product a policy blocker, even though Indonesian is technically listed. Keep the existing server narration path denied. Only revisit if Google provides written clarification for this exact deployment or the product is demonstrably separated into an adult-only developer workflow that is not part of the child-accessible application.

### Manifest and registry

Two placeholder manifests were added, one per current TTS model, with:
- language `id` only;
- `pending-exact-google-voice-selection` as a deliberately non-matching voice placeholder;
- proprietary hosted model / undisclosed training corpus noted separately from API terms;
- unknown commercial status and incomplete attribution assessment;
- explicit notes on under-18 restriction and unpaid-service data handling.

The provider registry lists Indonesian, explicitly excludes Sunda, and records the child-access restriction, unpaid-data processing, voice retention, and no-billing FREE-FIRST rule. `runtimeEnabled=false` and `monetizedEligible=false`.

## 2. Kokoro-82M

### Exact model, languages and voices

The official `hexgrad/Kokoro-82M` model card declares Apache-2.0 weights and describes an 82M-parameter TTS model. The v1.0 release is pinned by published full model SHA-256 `496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4` and lists 54 voice packs. The inspected VOICES.md metadata revision is `c3327e9`; individual voice rows publish only hash prefixes. The official `VOICES.md` lists American English, British English, Japanese, Mandarin Chinese, Spanish, French, Hindi, Italian and Brazilian Portuguese. It does not list Indonesian or Sundanese.

Voice IDs are language-specific voicepack identifiers (for example `af_heart` for American English). Each selected pack must be pinned by its own published hash and exact repository revision. No Indonesian/Sunda voice ID is listed, so no Indonesian/Sunda Kokoro manifest is created. This is intentional: a manifest must not invent a language capability.

### License and data lineage

The upstream model card states:
- model weights: Apache-2.0;
- inference code: MIT;
- dependency `espeak-ng`: GPL-3.0;
- training data described as public-domain, permissively licensed (including Apache/MIT), or synthetic audio from closed TTS providers;
- named CC-BY training sources for v1.0 include Koniwa `tnc` (<1 hour, CC-BY-3.0) and SIWIS (<11 hours, CC-BY-4.0).

The public card does not provide a complete itemized source manifest for all several hundred training hours, nor a per-voice recording/speaker provenance file. Preserve CC-BY attribution for named data, including author/source, license link and change notice where required. If packaging or distributing the inference stack with `espeak-ng`, review GPL-3.0 distribution/linking obligations separately from the Apache model weights and MIT inference code.

### AINUN decision

Kokoro is not a candidate for Indonesian or Sundanese speech generation on the documented voice catalogue. The registry records its known language list and the exclusion of `id` and `su`; runtime and monetized eligibility remain false. Re-open only if a separately licensed, provenance-documented Indonesian or Sundanese voice/model is released and independently audited.

## 3. Piper Indonesian voices

### Engine vs voice artifact

The Piper engine/repository's MIT license applies to engine code. It does not automatically license ONNX voice weights, training recordings, speaker identity, dataset, or voice model cards. Each Piper voice is a separate license/provenance unit.

### Voice A — `id_ID-news_tts-medium`

Current upstream MODEL_CARD states:
- Language: `id_ID`; one speaker; medium quality; 22,050 Hz.
- Dataset URL: Kaggle *Indic TTS Malayalam Speech Corpus*.
- Training note: fine-tuned from U.S. English `lessac` (medium).

The Kaggle page was not readable enough to verify its dataset license or terms in this audit. The inspected voice metadata commit is `9f967d1`; the inventory lists ONNX MD5 `17de01db7ac654655436b6e509893c72` (MD5 is recorded for identification only, not accepted as a cryptographic integrity substitute for SHA-256). The card does not explain how a Malayalam corpus and English Lessac base relate to the Indonesian voice weights. This is a provenance inconsistency that must be resolved with the voice publisher before commercial use.

**Important correction:** a previous project note associated this voice with `s-sakti/data_indsp_news_tts` and marked it CC-BY-NC-SA-4.0. The current MODEL_CARD does not point to that repository. The INDspeech repository does declare CC-BY-NC-SA-4.0, but no evidence establishes that this Piper voice was trained from it. That license must therefore **not** be attributed to this voice on current evidence. The earlier DENY reason is withdrawn; the candidate remains REVIEW_REQUIRED because its actual dataset and weight rights are unknown.

Required evidence:
1. voice publisher confirms exact training dataset(s), versions and lineage;
2. license text and commercial-use grant for the ONNX weights;
3. rights for all source recordings and the original speaker, including consent/voice-use scope;
4. exact ONNX and JSON config revisions plus cryptographic SHA-256;
5. attribution text and any dataset citation / ShareAlike obligations;
6. written commercial permission if any source license is non-commercial or otherwise restrictive.

### Voice B — community `Indo Goreng`

PiperHub lists:
- publisher/repository: `psilab / psilab/piper-tts-finetune`;
- Indonesian, medium quality, one speaker, sample rate 22,050 Hz;
- speaker label `voice-0` (gender is estimated from pitch);
- license: not specified;
- related dataset: none listed.

No license declaration or dataset lineage could be independently established from the catalogue. Missing license is not permission.

Required evidence:
1. explicit license grant for this exact ONNX voice file and its config;
2. training dataset name/version/source and license;
3. speaker identity/consent and commercial voice rights;
4. model revision, file SHA-256 and training provenance;
5. attribution obligations and written rights-holder clarification for any omitted source.

### Piper AINUN decision

Both voices remain `commercialUseStatus=unknown`, `review.status=pending`, `monetizedEligible=false` and `runtimeEnabled=false`. The News TTS record now points to the Kaggle URL in its current MODEL_CARD and no longer incorrectly attaches the unrelated INDspeech NC-SA license. Indo Goreng remains unknown with no dataset/license evidence.

## 4. Evidence required before any provider can be approved

- Exact provider/model/voice IDs and immutable model/config/tokenizer revisions (or hosted API model version and exact voice-library ID).
- Primary license text for each code component, model weight, tokenizer, dataset and voice asset; do not substitute a repository-level license.
- Training dataset manifest with source, creator, recording speaker, collection terms, dataset revision and license.
- Speaker consent and publicity/personality/voice rights where a recognizable voice or voice replication is involved.
- Commercial-use permission for monetized video/audio, plus any restrictions on redistribution, derivative weights, attribution or ShareAlike.
- Attribution text, license links, notices and a reproducible record showing where attribution is displayed.
- Qualified legal review for ambiguous dataset derivation, conflicting licenses or hosted-service restrictions.
- Review identity/date, immutable evidence links and SHA-256 digests for the exact files examined.
- Product audience and data-handling review for hosted services, including whether minors can access the client and whether prompts/audio may be reviewed or used for service improvement.

No reviewer identity, legal opinion, rights-holder grant, file digest or real voice selection is fabricated by this audit. Blank evidence remains a blocker.

## 5. Files and CI

- `config/ainun-tts-license-manifests.json`: Gemini placeholder records and corrected Piper News TTS provenance.
- `config/ainun-tts-provider-registry.json`: explicit Gemini, Kokoro and Piper capabilities/restrictions.
- `scripts/test-ainun-tts-provider-catalog-audit.mjs`: offline assertions for model/language records, child/data restrictions, missing voice rights, and disabled runtime/monetization.
- `.github/workflows/ainun-tts-license-gate.yml`: runs the new catalog audit test using Node built-ins.

Tests validate the metadata and fail-closed posture only. They do not prove legal rights, real provider compatibility, voice quality or actual language performance.

## Primary upstream references

- Google speech generation: https://ai.google.dev/gemini-api/docs/speech-generation
- Google Gemini API Additional Terms: https://ai.google.dev/gemini-api/terms
- Kokoro model card: https://huggingface.co/hexgrad/Kokoro-82M
- Kokoro voice catalogue: https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md
- Piper News TTS model card: https://huggingface.co/rhasspy/piper-voices/blob/main/id/id_ID/news_tts/medium/MODEL_CARD
- Piper voice inventory: https://huggingface.co/rhasspy/piper-voices/blob/main/voices.json
- PiperHub Indo Goreng: https://piperhub.org/id/model/indo-goreng-indonesian-id-medium/
- Kaggle corpus linked by current News TTS model card: https://www.kaggle.com/code/mpwolke/indic-tts-malayalam-speech-corpus
- INDspeech dataset (not established as News TTS training source): https://github.com/s-sakti/data_indsp_news_tts
