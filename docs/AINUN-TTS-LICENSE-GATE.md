# AINUN TTS License Gate & Provider Registry

Date: 2026-12-01  
Status: policy + offline contract tests; no provider runtime implementation.

## Purpose

Fail closed before an AINUN TTS job can select a provider. A provider being listed in a catalogue, having an open-source code license, or having a model card that says Apache/MIT is not enough. The gate evaluates the exact voice/model revision and its underlying dataset, attribution, speaker rights, and commercial-use evidence.

## Policy outcomes

- `ALLOW`: all required manifest fields and evidence are present, commercial use is explicitly approved, required attribution is complete, review is current, and the provider supports the requested language/controls/output profile.
- `DENY`: explicit non-commercial restriction, expired/blocked rights, missing mandatory capability, or contradictory rights evidence.
- `REVIEW_REQUIRED`: unknown or unresolved license/provenance, missing evidence, unreviewed ShareAlike obligations, or conditional attribution requirements not yet evidenced.
- For monetized jobs, only `ALLOW` is eligible. `REVIEW_REQUIRED` and `DENY` both prevent provider registration/selection.

The evaluator is deterministic and pure: it reads JSON input and returns a decision plus stable reason codes. It performs no network, filesystem, subprocess, model, audio, or service operations.

## Manifest

Canonical schema: `docs/ainun-tts-license-manifest.schema.json`.  
Current provider records: `config/ainun-tts-license-manifests.json`.

Each record pins:
- provider, model, voice, language, immutable model/base/tokenizer revisions;
- code, weights, tokenizer, dataset and reference-voice licenses separately;
- dataset/source URLs and provenance;
- attribution text and fulfillment evidence;
- commercial-use status, ShareAlike/legal review status, reviewer and review date;
- evidence links and integrity digests where available.

Never infer a license for weights from the repository's code license. Never treat an absent license as permission. A voice/reference recording has its own rights chain.

## Current decisions (monetized LYCEUM content)

| Candidate | Language | Registry state | Commercial gate |
|---|---|---|---|
| Laras + selected Indonesian voice | `id` | conditional candidate | REVIEW_REQUIRED until the exact reference voice, speaker consent/rights, attribution and pinned code/weight evidence are recorded |
| Qwen3-TTS community Sunda fine-tune | `su` | legal review | REVIEW_REQUIRED pending SLR44 CC-BY-SA 4.0 derivative/share-alike analysis and exact model/base/tokenizer provenance |
| Gemini 3.8 Flash TTS / Flash-Lite | `id` | blocked for LYCEUM child-accessible product | REVIEW_REQUIRED: hosted API terms prohibit use in apps directed to or likely accessed by under-18s; exact voice and model-specific training provenance not established. Sunda is not listed. |
| Kokoro-82M v1.0 | none for LYCEUM target languages | unsupported | No Indonesian/Sundanese voice in official catalogue; model weights Apache-2.0, but full training source manifest and per-voice provenance are incomplete. |
| Piper `id_ID-news_tts-medium` | `id` | provenance review | REVIEW_REQUIRED: current MODEL_CARD points to Kaggle Indic TTS Malayalam corpus and says fine-tuned from U.S. English Lessac; dataset/weight rights and lineage unresolved. |
| Piper Indo Goreng | `id` | unverified | REVIEW_REQUIRED: voice license and dataset provenance are not specified |

These are evidence-based project gates, not legal advice. A qualified reviewer or rights holder must resolve open rights questions before a status can be changed.

## Provider capability registry

Canonical registry: `config/ainun-tts-provider-registry.json`. It records provider transport, language, output format, sample rate, channels, bit depth, voice allow-list policy, controls, streaming, status, and monetization eligibility.

- Laras: HTTP local provider contract; Indonesian only; WAV PCM16, 24 kHz mono; pace/style controls are not approved; voice IDs must map to configured server-side reference paths.
- Qwen3-TTS Sunda: proposed local companion boundary only (not an upstream HTTP API); Sundanese only; exact sample rate must be read from engine output and normalized/validated; explicit Sunda language and `sunda_speaker`; no `auto` language or cloning.
- Gemini: hosted API, Indonesian listed but Sundanese not listed; API Additional Terms impose a restriction for applications directed to or likely accessed by under-18s. Unpaid quota may use prompts/responses for product improvement and human review; never submit sensitive, confidential or personal information. Exact voice ID and voice rights must be recorded.
- Kokoro: official voice catalogue has no Indonesian or Sundanese; Apache-2.0 model weights, MIT inference code and GPL-3.0 espeak-ng dependency. No id/su manifest is created.
- Piper: MIT engine code does not license voice weights. The News TTS model card points to Kaggle and Lessac; exact data lineage and license remain unknown. Indo Goreng has no specified voice license/dataset.
- None of the above is currently monetization-enabled or runtime-enabled. The registry cannot override a license decision.

## Fixture strategy

`scripts/test-ainun-tts-license-gate.mjs` uses synthetic JSON manifests and capability objects only. It tests:
1. hypothetical fully evidenced fixture license -> ALLOW (test harness only);
2. Laras incomplete voice/attribution evidence -> REVIEW_REQUIRED;
3. Qwen unresolved SLR44 ShareAlike review -> REVIEW_REQUIRED;
4. Synthetic Piper NC-SA sample -> DENY; actual News TTS voice currently REVIEW_REQUIRED because its current model card does not establish that dataset lineage;
5. unknown license -> REVIEW_REQUIRED;
6. missing/invalid required manifest fields -> REVIEW_REQUIRED;
7. language/format/control mismatch -> DENY;
8. missing attribution declaration -> REVIEW_REQUIRED;
9. missing reference-voice license -> REVIEW_REQUIRED;
10. expired legal review -> REVIEW_REQUIRED;
11. unsupported capability requests -> DENY (language, pace, style and output profile).

No real audio, real voice recordings, model weights, network fixtures, local files, or inference engines are used.

## CI

The dedicated workflow runs Node's built-in runtime only:
- `node scripts/validate-ainun-tts-license-gate.mjs`
- `node scripts/test-ainun-tts-license-gate.mjs`

No `bun install`, npm install, model download, external API, inference runtime, or service launch. CI validates the policy code and static JSON records, not legal correctness or voice quality.

## Change control

Changing `commercialUseStatus` to `approved` requires evidence links, exact immutable revisions, attribution fulfillment, and reviewer identity/date. Qwen Sunda additionally requires a documented resolution of SLR44 ShareAlike and training-data rights. Piper News TTS remains REVIEW_REQUIRED until the current Kaggle/Lessac provenance chain and rights are resolved; do not use for monetized output meanwhile. The earlier INDspeech NC-SA association is withdrawn unless primary lineage evidence is produced. A registry edit alone cannot grant rights.

## Next gates (separate CEO approval required)

1. Legal/provenance evidence for each selected voice and dataset.
2. Exact revisions and hardware profile.
3. Human language-quality evaluation with fluent speakers.
4. Only then propose a separately approved adapter/runtime implementation. No model or dependency activation is authorized by this policy milestone.


## 2026-12-01 provider-specific rights audit

See [GEMINI-KOKORO-PIPER-LICENSE-AUDIT.md](./GEMINI-KOKORO-PIPER-LICENSE-AUDIT.md) for the complete current evidence chain and required rights evidence. The key correction is that the current Piper `id_ID-news_tts-medium` MODEL_CARD links to a Kaggle Indic TTS Malayalam corpus and says fine-tuned from U.S. English Lessac. The earlier attribution to `s-sakti/data_indsp_news_tts` is not supported by that current card and has been withdrawn. The candidate is now UNKNOWN / REVIEW_REQUIRED, not marked NC-SA blocked. Gemini is blocked for embedding in LYCEUM's child-accessible product under the current Google API Additional Terms. Kokoro has no Indonesian or Sundanese voice in the official voice catalogue.
