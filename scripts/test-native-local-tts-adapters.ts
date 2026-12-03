import assert from 'node:assert/strict';
import {
  NativeTtsError,
  inspectPcm16Wav,
  synthesizeKokoro,
  synthesizePiper,
  type NativeTtsJob,
} from './native-local-tts-adapters.ts';

function wav(): Buffer {
  const data = Buffer.alloc(4);
  data.writeInt16LE(1200, 0);
  data.writeInt16LE(-1200, 2);
  const fmt = Buffer.alloc(16);
  fmt.writeUInt16LE(1, 0); fmt.writeUInt16LE(1, 2);
  fmt.writeUInt32LE(24_000, 4); fmt.writeUInt32LE(48_000, 8);
  fmt.writeUInt16LE(2, 12); fmt.writeUInt16LE(16, 14);
  const chunk = (id: string, value: Buffer) => {
    const header = Buffer.alloc(8);
    header.write(id, 0); header.writeUInt32LE(value.length, 4);
    return Buffer.concat([header, value, value.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)]);
  };
  const body = Buffer.concat([Buffer.from('WAVE'), chunk('fmt ', fmt), chunk('data', data)]);
  const header = Buffer.alloc(8);
  header.write('RIFF'); header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
}

const job: NativeTtsJob = {
  text: 'Sampurasun, wargi Pasundan!',
  language: 'en',
  voiceId: 'en-test-voice',
  paceRate: 1.25,
  expressionStyle: 'neutral',
};

function response(body: Buffer | string, contentType = 'application/json', status = 200, extra: Record<string, string> = {}) {
  const payload: BodyInit = typeof body === 'string' ? body : Uint8Array.from(body);
  return new Response(payload, { status, headers: { 'content-type': contentType, ...extra } });
}

async function expectCode(fn: () => Promise<unknown>, code: string) {
  await assert.rejects(fn, (error: unknown) => error instanceof NativeTtsError && error.code === code);
}

async function kokoroFixture(jobOverride: Partial<NativeTtsJob> = {}, audio = wav(), contentType = 'audio/wav') {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.endsWith('/tts/voices')) {
      return response(JSON.stringify({ voices: [{ id: 'en-test-voice', language: 'en-US' }] }));
    }
    if (url.endsWith('/v1/audio/speech')) return response(audio, contentType);
    return response('not found', 'text/plain', 404);
  };
  const result = await synthesizeKokoro('http://127.0.0.1:7860', { ...job, ...jobOverride }, fakeFetch);
  return { result, calls };
}

async function piperFixture(jobOverride: Partial<NativeTtsJob> = {}, audio = wav(), contentType = 'audio/wav') {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.endsWith('/voices')) {
      return response(JSON.stringify({
        'en-test-voice': { language: { code: 'en_US', name_english: 'English' } },
        'id_ID-news_tts-medium': { language: { code: 'id_ID', name_english: 'Indonesian' } },
      }));
    }
    if (new URL(url).pathname === '/') return response(audio, contentType);
    return response('not found', 'text/plain', 404);
  };
  const result = await synthesizePiper('http://localhost:5000', { ...job, ...jobOverride }, fakeFetch);
  return { result, calls };
}

const validWav = wav();
const metadata = inspectPcm16Wav(validWav);
assert.equal(metadata.sampleRate, 24_000);
assert.equal(metadata.channels, 1);
assert.ok(metadata.durationSec > 0);

{
  const { result, calls } = await kokoroFixture();
  assert.deepEqual(calls.map((call) => new URL(call.url).pathname), ['/tts/voices', '/v1/audio/speech']);
  const request = JSON.parse(String(calls[1].init?.body)) as Record<string, unknown>;
  assert.deepEqual(request, {
    model: 'kokoro', input: job.text, voice: job.voiceId, speed: 1.25, response_format: 'wav',
  });
  assert.deepEqual(result.audio, validWav);
  assert.equal(result.voiceId, job.voiceId);
  assert.equal(result.sampleRate, 24_000);
}

{
  const { result, calls } = await piperFixture({
    language: 'id', voiceId: 'id_ID-news_tts-medium',
  }, validWav, 'text/html; charset=utf-8');
  assert.deepEqual(calls.map((call) => new URL(call.url).pathname), ['/voices', '/']);
  const request = JSON.parse(String(calls[1].init?.body)) as Record<string, unknown>;
  assert.deepEqual(request, { text: job.text, voice: 'id_ID-news_tts-medium', length_scale: 0.8 });
  assert.deepEqual(result.audio, validWav);
  assert.equal(result.voiceId, 'id_ID-news_tts-medium');
}

await expectCode(() => synthesizeKokoro('http://example.com:7860', job, async () => {
  throw new Error('insecure external URL must fail before network');
}), 'INSECURE_URL');
await expectCode(() => synthesizePiper('ftp://localhost:5000', job, async () => {
  throw new Error('unsupported URL scheme must fail before network');
}), 'INSECURE_URL');
await expectCode(() => synthesizeKokoro('http://localhost:7860', { ...job, voiceId: null }, async () => {
  throw new Error('inventory must not be called without a voice');
}), 'VOICE_REQUIRED');
await expectCode(() => synthesizePiper('http://localhost:5000', { ...job, expressionStyle: 'warm educational' }, async () => {
  throw new Error('unsupported style must fail before network');
}), 'UNSUPPORTED_EXPRESSION_STYLE');
await expectCode(() => kokoroFixture({ voiceId: 'missing-voice' }), 'VOICE_NOT_FOUND');
await expectCode(() => piperFixture({ language: 'su', voiceId: 'id_ID-news_tts-medium' }), 'LANGUAGE_MISMATCH');
await expectCode(() => kokoroFixture({ language: 'su' }), 'LANGUAGE_MISMATCH');
await expectCode(() => kokoroFixture({ language: 'id' }), 'LANGUAGE_MISMATCH');
await expectCode(() => kokoroFixture({}, Buffer.from('not wav')), 'INVALID_WAV');
await expectCode(() => kokoroFixture({}, validWav, 'application/json'), 'INVALID_CONTENT_TYPE');

{
  const tooLargeFetch: typeof fetch = async (input) => {
    if (String(input).endsWith('/tts/voices')) {
      return response(JSON.stringify({ voices: [{ id: 'en-test-voice', language: 'en' }] }));
    }
    return response('', 'audio/wav', 200, { 'content-length': String(15 * 1024 * 1024 + 1) });
  };
  await expectCode(() => synthesizeKokoro('http://localhost:7860', job, tooLargeFetch), 'RESPONSE_TOO_LARGE');
}

{
  const errorFetch: typeof fetch = async (input) => {
    if (String(input).endsWith('/tts/voices')) {
      return response(JSON.stringify({ voices: [{ id: 'en-test-voice', language: 'en' }] }));
    }
    return response('voice missing', 'application/json', 404);
  };
  await expectCode(() => synthesizeKokoro('http://localhost:7860', job, errorFetch), 'SYNTHESIS_HTTP_ERROR');
}

{
  const unknownLanguageFetch: typeof fetch = async (input) => {
    if (String(input).endsWith('/tts/voices')) {
      return response(JSON.stringify({ voices: ['en-test-voice'] }));
    }
    throw new Error('synthesis must not run without verified language metadata');
  };
  await expectCode(() => synthesizeKokoro('http://localhost:7860', job, unknownLanguageFetch), 'VOICE_LANGUAGE_UNKNOWN');
}

{
  const timeoutFetch: typeof fetch = async (input) => {
    if (String(input).endsWith('/tts/voices')) {
      return response(JSON.stringify({ voices: [{ id: 'en-test-voice', language: 'en' }] }));
    }
    throw new DOMException('The operation was aborted.', 'AbortError');
  };
  await expectCode(() => synthesizeKokoro('http://localhost:7860', job, timeoutFetch), 'SYNTHESIS_NETWORK_ERROR');
}

console.log('Native Kokoro/Piper adapter fixtures passed: provider-native routes and payloads, Indonesian Piper voice metadata, unsupported Sundanese/Indonesian Kokoro routing, raw PCM16 WAV parsing, Piper raw-byte MIME compatibility, pace mapping, voice/language checks, unsupported styles, HTTP errors, content type and size limits.');
