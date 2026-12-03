/**
 * Provider-specific native HTTP adapters for local KokoroTTS and Piper.
 * This module performs HTTP requests only; it never installs, starts, or downloads a runtime/model.
 */
export type NativeTtsJob = {
  text: string;
  language: string;
  voiceId: string | null;
  paceRate: number;
  expressionStyle: string;
};

export type NativeTtsResult = {
  audio: Buffer;
  format: 'wav';
  sampleRate: number;
  channels: number;
  durationSec: number;
  voiceId: string;
};

type FetchLike = typeof fetch;

const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 10 * 60_000;
const CATALOG_TIMEOUT_MS = 15_000;

export class NativeTtsError extends Error {
  constructor(message: string, readonly code: string) {
    super(message);
    this.name = 'NativeTtsError';
  }
}

function normalizedLanguage(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const primary = value.trim().toLowerCase().replace(/_/g, '-').split('-')[0];
  return /^[a-z]{2,3}$/.test(primary) ? primary : null;
}

function safeBaseUrl(baseUrl: string): URL {
  let url: URL;
  try { url = new URL(baseUrl); }
  catch { throw new NativeTtsError('Native TTS base URL is invalid.', 'INVALID_URL'); }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) {
    throw new NativeTtsError('Native TTS URL must use HTTPS outside loopback.', 'INSECURE_URL');
  }
  if (url.username || url.password) {
    throw new NativeTtsError('Credentials must not be embedded in the native TTS URL.', 'URL_CREDENTIALS');
  }
  return url;
}

function endpoint(base: URL, path: string): string {
  return new URL(path.replace(/^\/+/, ''), base.href.endsWith('/') ? base : new URL(base.href + '/')).toString();
}

async function readBounded(response: Response, maxBytes: number): Promise<Buffer> {
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new NativeTtsError('Native TTS response exceeds the 15 MB audio limit.', 'RESPONSE_TOO_LARGE');
  }
  if (!response.body) throw new NativeTtsError('Native TTS response body is empty.', 'EMPTY_RESPONSE');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new NativeTtsError('Native TTS response exceeds the 15 MB audio limit.', 'RESPONSE_TOO_LARGE');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  if (!total) throw new NativeTtsError('Native TTS response body is empty.', 'EMPTY_RESPONSE');
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)), total);
}

function parseCatalog(payload: unknown, provider: 'kokoro' | 'piper'): Array<{ id: string; language: string | null }> {
  const root = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const collection = Array.isArray(payload) ? payload
    : Array.isArray(root.voices) ? root.voices
      : root.voices && typeof root.voices === 'object' ? Object.entries(root.voices as Record<string, unknown>).map(([id, value]) => ({ id, ...(value as object) }))
        : Object.entries(root).map(([id, value]) => ({ id, ...(value && typeof value === 'object' ? value as object : {}) }));
  return collection.flatMap((item) => {
    if (typeof item === 'string') return [{ id: item, language: null }];
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const idValue = row.id ?? row.name ?? row.voice ?? row.voice_id;
    if (typeof idValue !== 'string' || !idValue.trim()) return [];
    const languageValue = row.language ?? row.lang ?? row.language_code ?? row.languageCode ?? row.locale ?? row.lang_code;
    let language: unknown = languageValue;
    if (languageValue && typeof languageValue === 'object') {
      const languageObject = languageValue as Record<string, unknown>;
      language = languageObject.code ?? languageObject.locale ?? languageObject.id ?? languageObject.name;
    }
    // Piper voice configs use language.code; Kokoro voice catalogues may use a direct language/locale field.
    if (provider === 'piper' && !language && row.language && typeof row.language === 'object') {
      language = (row.language as Record<string, unknown>).code;
    }
    return [{ id: idValue.trim(), language: normalizedLanguage(language) }];
  });
}

async function getCatalog(
  base: URL,
  path: string,
  provider: 'kokoro' | 'piper',
  fetchImpl: FetchLike,
  headers: Record<string, string>,
): Promise<Array<{ id: string; language: string | null }>> {
  const response = await fetchImpl(endpoint(base, path), {
    method: 'GET', headers, signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
  });
  if (!response.ok) throw new NativeTtsError(`${provider} voice inventory returned HTTP ${response.status}.`, 'CATALOG_HTTP_ERROR');
  const payload = await response.json().catch(() => null);
  if (!payload) throw new NativeTtsError(`${provider} voice inventory returned invalid JSON.`, 'INVALID_CATALOG');
  const voices = parseCatalog(payload, provider);
  if (!voices.length) throw new NativeTtsError(`${provider} voice inventory has no readable voice entries.`, 'EMPTY_CATALOG');
  return voices;
}

function selectVoice(
  voices: Array<{ id: string; language: string | null }>,
  job: NativeTtsJob,
  provider: 'kokoro' | 'piper',
): string {
  const requested = job.voiceId?.trim();
  if (!requested) throw new NativeTtsError(`${provider} requires an explicit voiceId; defaults are disabled.`, 'VOICE_REQUIRED');
  const voice = voices.find((item) => item.id === requested);
  if (!voice) throw new NativeTtsError(`${provider} voice "${requested}" is not present in the local voice inventory.`, 'VOICE_NOT_FOUND');
  const requestedLanguage = normalizedLanguage(job.language);
  if (!requestedLanguage) throw new NativeTtsError('Requested language code is invalid.', 'INVALID_LANGUAGE');
  if (!voice.language) {
    throw new NativeTtsError(`${provider} inventory does not expose a language for voice "${requested}"; refusing unverified language routing.`, 'VOICE_LANGUAGE_UNKNOWN');
  }
  if (voice.language !== requestedLanguage) {
    throw new NativeTtsError(`${provider} voice "${requested}" is ${voice.language}, not requested language ${requestedLanguage}.`, 'LANGUAGE_MISMATCH');
  }
  return requested;
}

function validateJob(job: NativeTtsJob, provider: 'kokoro' | 'piper'): void {
  if (!job.voiceId?.trim()) throw new NativeTtsError(`${provider} requires an explicit voiceId; defaults are disabled.`, 'VOICE_REQUIRED');
  if (!job.text.trim()) throw new NativeTtsError('TTS text must not be empty.', 'EMPTY_TEXT');
  if (!Number.isFinite(job.paceRate) || job.paceRate < 0.75 || job.paceRate > 1.5) {
    throw new NativeTtsError('paceRate must be between 0.75 and 1.5.', 'INVALID_PACE');
  }
  if (job.expressionStyle.trim().toLowerCase() !== 'neutral') {
    throw new NativeTtsError(`${provider} native adapter does not support expressionStyle; only neutral is accepted.`, 'UNSUPPORTED_EXPRESSION_STYLE');
  }
}

export function inspectPcm16Wav(audio: Buffer): { sampleRate: number; channels: number; durationSec: number } {
  if (audio.length < 44 || audio.length > MAX_AUDIO_BYTES ||
      audio.toString('ascii', 0, 4) !== 'RIFF' || audio.toString('ascii', 8, 12) !== 'WAVE') {
    throw new NativeTtsError('Native TTS response is not a bounded RIFF/WAVE file.', 'INVALID_WAV');
  }
  const riffEnd = audio.readUInt32LE(4) + 8;
  if (riffEnd !== audio.length) throw new NativeTtsError('WAV RIFF size does not match response length.', 'INVALID_WAV_SIZE');
  let offset = 12;
  let format: { audioFormat: number; channels: number; sampleRate: number; byteRate: number; blockAlign: number; bits: number } | undefined;
  let dataBytes = 0;
  while (offset < riffEnd) {
    if (offset + 8 > riffEnd) throw new NativeTtsError('WAV contains an incomplete chunk header.', 'INVALID_WAV_CHUNK');
    const id = audio.toString('ascii', offset, offset + 4);
    const size = audio.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + size;
    if (end > riffEnd) throw new NativeTtsError('WAV chunk exceeds RIFF boundary.', 'INVALID_WAV_CHUNK');
    if (id === 'fmt ') {
      if (size < 16) throw new NativeTtsError('WAV format chunk is too short.', 'INVALID_WAV_FORMAT');
      format = {
        audioFormat: audio.readUInt16LE(start),
        channels: audio.readUInt16LE(start + 2),
        sampleRate: audio.readUInt32LE(start + 4),
        byteRate: audio.readUInt32LE(start + 8),
        blockAlign: audio.readUInt16LE(start + 12),
        bits: audio.readUInt16LE(start + 14),
      };
    } else if (id === 'data') dataBytes = size;
    offset = end + (size % 2);
  }
  if (offset !== riffEnd || !format || !dataBytes) {
    throw new NativeTtsError('WAV must contain complete fmt and non-empty data chunks.', 'INVALID_WAV_STRUCTURE');
  }
  if (format.audioFormat !== 1 || format.bits !== 16 || format.channels < 1 ||
      format.blockAlign !== format.channels * 2 ||
      format.byteRate !== format.sampleRate * format.blockAlign || !format.sampleRate) {
    throw new NativeTtsError('WAV must be uncompressed integer PCM 16-bit with valid alignment.', 'UNSUPPORTED_WAV_PROFILE');
  }
  const frameCount = dataBytes / format.blockAlign;
  if (!Number.isInteger(frameCount) || frameCount <= 0) throw new NativeTtsError('WAV data is not frame-aligned.', 'INVALID_WAV_DATA');
  return { sampleRate: format.sampleRate, channels: format.channels, durationSec: frameCount / format.sampleRate };
}

async function synthesize(
  provider: 'kokoro' | 'piper',
  baseUrl: string,
  job: NativeTtsJob,
  fetchImpl: FetchLike,
  apiKey?: string,
): Promise<NativeTtsResult> {
  validateJob(job, provider);
  const base = safeBaseUrl(baseUrl);
  const headers: Record<string, string> = { accept: 'audio/wav, application/json', 'content-type': 'application/json' };
  if (apiKey) headers.authorization = `Bearer ${apiKey}`;
  const inventoryPath = provider === 'kokoro' ? '/tts/voices' : '/voices';
  const voices = await getCatalog(base, inventoryPath, provider, fetchImpl, headers);
  const voiceId = selectVoice(voices, job, provider);
  const requestUrl = provider === 'kokoro'
    ? endpoint(base, '/v1/audio/speech')
    : endpoint(base, '/');
  const body = provider === 'kokoro'
    ? { model: 'kokoro', input: job.text, voice: voiceId, speed: job.paceRate, response_format: 'wav' }
    : { text: job.text, voice: voiceId, length_scale: 1 / job.paceRate };
  let response: Response;
  try {
    response = await fetchImpl(requestUrl, {
      method: 'POST', headers, body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof NativeTtsError) throw error;
    throw new NativeTtsError(`${provider} synthesis request failed: ${error instanceof Error ? error.message : 'network error'}`, 'SYNTHESIS_NETWORK_ERROR');
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 300);
    throw new NativeTtsError(`${provider} synthesis returned HTTP ${response.status}${detail ? `: ${detail}` : ''}.`, 'SYNTHESIS_HTTP_ERROR');
  }
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  // Upstream Piper returns raw bytes directly; Flask may label that response text/html.
  // Accept that MIME only for Piper, then require strict PCM16 RIFF/WAVE validation below.
  const piperRawBytesMime = provider === 'piper' && contentType.includes('text/html');
  if (!contentType.includes('audio/wav') && !contentType.includes('audio/x-wav') && !contentType.includes('application/octet-stream') && !piperRawBytesMime) {
    throw new NativeTtsError(`${provider} must return raw WAV bytes; received content-type "${contentType || 'missing'}".`, 'INVALID_CONTENT_TYPE');
  }
  const audio = await readBounded(response, MAX_AUDIO_BYTES);
  const metadata = inspectPcm16Wav(audio);
  return { audio, format: 'wav', ...metadata, voiceId };
}

export function synthesizeKokoro(
  baseUrl: string, job: NativeTtsJob, fetchImpl: FetchLike = fetch, apiKey?: string,
): Promise<NativeTtsResult> {
  return synthesize('kokoro', baseUrl, job, fetchImpl, apiKey);
}

export function synthesizePiper(
  baseUrl: string, job: NativeTtsJob, fetchImpl: FetchLike = fetch,
): Promise<NativeTtsResult> {
  return synthesize('piper', baseUrl, job, fetchImpl);
}
