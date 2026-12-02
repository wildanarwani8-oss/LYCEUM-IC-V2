# AINUN SUPERBRAIN — Voice Intelligence Registry

## Purpose

AINUN uses one policy-controlled registry to compare voice-generation candidates. The exact 30-provider catalogue is implemented in `src/ai/ainunVoiceRegistry.ts`.

## Candidate catalogue

### Cloud candidates (18)

Google Cloud Text-to-Speech; Microsoft Azure AI Speech; Amazon Polly; ElevenLabs; OpenAI TTS; Cartesia Sonic; Deepgram Aura; Speechify; Hume AI Octave; Sarvam AI Bulbul; MiniMax Speech; Alibaba Cloud CosyVoice; BytePlus TTS; CAMB.ai; Murf AI; Typecast; PROSA.ai; Soniox TTS.

### Open-source / open-weight candidates (12)

Kokoro TTS; Piper TTS; Qwen3-TTS; MOSS-TTS; Fish Speech; Chatterbox; MeloTTS; XTTS-v2; CosyVoice (self-hosted); F5-TTS; Orpheus TTS; VibeVoice.

The browser Web Speech API is a separate no-key fallback and is not counted among the 30 candidates.

## Routing policy

1. Try browser-native speech only when its voice quality and language match are acceptable.
2. Prefer a verified local/self-hosted model when hardware, model license and Indonesian output pass checks.
3. Use a cloud free tier only after current quota, terms and data policy are verified.
4. Paid cloud providers remain disabled until explicit CEO approval.
5. If a provider fails, log a safe error code and move to the next eligible candidate; never expose credentials.

## Mandatory provider verification

- Current product availability and API documentation.
- Indonesian pronunciation, prosody, voice quality and supported formats.
- Current pricing, free quotas, rate limits and regional restrictions.
- Separate review of code license, model-weight license and dataset/license obligations.
- Privacy, retention, training-use and data-processing terms.
- Secret storage and rotation; never put API keys in source control.
- Output quality and timeline alignment in actual Studio preview and MP4 export.

## Integration status — honest boundary

The 30 entries are a searchable capability catalogue, not 30 live integrations. Cloud adapters need provider-specific API implementation and user-supplied credentials. Local models need deployment/runtime and hardware checks. No paid service is enabled by this registry. A registry entry must not be displayed as connected or ready until a real health check succeeds.

## Acceptance criteria

- FREE-FIRST routing is deterministic and unit-tested.
- Premium providers are excluded unless `allowPaid` is explicitly true after CEO approval.
- Browser fallback works without API keys where supported by the browser.
- Provider secrets never appear in logs, client bundles or repository files.
- Indonesian speech is reviewed by a human before publication.
