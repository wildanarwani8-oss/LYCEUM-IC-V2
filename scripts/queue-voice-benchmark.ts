const baseUrl = (process.env.AINUN_VOICE_NODE_URL ?? '').replace(/\/$/, '');
const token = process.env.AINUN_VOICE_NODE_TOKEN ?? '';
const providerId = process.argv[2] ?? '';
const voiceId = process.argv[3] ?? '';
const language = process.argv[4] ?? 'id';
const text = process.argv.slice(5).join(' ').trim() || process.env.AINUN_VOICE_BENCHMARK_TEXT?.trim() || '';

if (!baseUrl) throw new Error('Set AINUN_VOICE_NODE_URL to the LYCEUM server URL.');
const serverUrl = new URL(baseUrl);
if (serverUrl.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(serverUrl.hostname)) {
  throw new Error('AINUN_VOICE_NODE_URL must use HTTPS outside local loopback.');
}
if (token.length < 32) throw new Error('AINUN_VOICE_NODE_TOKEN must be at least 32 characters.');
if (!providerId || !voiceId || !text) throw new Error('Usage: npm run voice:queue -- <provider-id> <exact-voice-id> <language> "benchmark text"');
if (!['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru'].includes(language)) throw new Error('Unsupported benchmark language.');

const response = await fetch(`${baseUrl}/api/ainun/voice/jobs`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-ainun-node-token': token },
  body: JSON.stringify({ providerId, voiceId, language, text, paceRate: 1, expressionStyle: 'neutral' }),
  signal: AbortSignal.timeout(30_000),
});
const payload = await response.json() as { job?: { id: string; providerId: string; voiceId: string; language: string; status: string }; error?: string };
if (!response.ok || !payload.job) throw new Error(payload.error ?? `Queue request failed: HTTP ${response.status}`);
console.info('Benchmark job queued:', payload.job);
