import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { extractWavAnalysis } from '../server/audioEngine.ts';

function makeWav(options: {
  sampleRate?: number;
  channels?: number;
  bitsPerSample?: number;
  seconds?: number;
  signal?: (sample: number, channel: number) => number;
  container?: 'WAVE' | 'NOPE';
} = {}): Buffer {
  const sampleRate = options.sampleRate ?? 24000;
  const channels = options.channels ?? 1;
  const bitsPerSample = options.bitsPerSample ?? 16;
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = channels * bytesPerSample;
  const sampleCount = Math.floor(sampleRate * (options.seconds ?? 2));
  const dataSize = sampleCount * blockAlign;
  const fmt = Buffer.alloc(16);
  fmt.writeUInt16LE(1, 0);
  fmt.writeUInt16LE(channels, 2);
  fmt.writeUInt32LE(sampleRate, 4);
  fmt.writeUInt32LE(sampleRate * blockAlign, 8);
  fmt.writeUInt16LE(blockAlign, 12);
  fmt.writeUInt16LE(bitsPerSample, 14);
  const data = Buffer.alloc(dataSize);
  for (let i = 0; i < sampleCount; i++) {
    for (let channel = 0; channel < channels; channel++) {
      const value = options.signal?.(i, channel) ?? 0;
      const offset = i * blockAlign + channel * bytesPerSample;
      if (bitsPerSample === 16) data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(value * 32767))), offset);
      else if (bitsPerSample === 8) data.writeUInt8(Math.max(0, Math.min(255, Math.round(value * 127 + 128))), offset);
    }
  }
  const fmtChunk = Buffer.concat([Buffer.from('fmt '), Buffer.from([16, 0, 0, 0]), fmt]);
  const dataChunk = Buffer.concat([Buffer.from('data'), Buffer.from([dataSize & 255, (dataSize >>> 8) & 255, (dataSize >>> 16) & 255, (dataSize >>> 24) & 255]), data]);
  const riffSize = 4 + fmtChunk.length + dataChunk.length;
  const header = Buffer.alloc(12);
  header.write('RIFF', 0);
  header.writeUInt32LE(riffSize, 4);
  header.write(options.container ?? 'WAVE', 8);
  return Buffer.concat([header, fmtChunk, dataChunk]);
}

function withWav(bytes: Buffer, run: (file: string) => void): void {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-audio-test-'));
  const file = path.join(dir, 'sample.wav');
  try {
    fs.writeFileSync(file, bytes);
    run(file);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('analyses valid 16-bit PCM speech-like audio into a bounded 24fps envelope', () => {
  const wav = makeWav({
    signal: (sample) => {
      const t = sample / 24000;
      const syllable = Math.floor(t * 8) % 4;
      const amplitude = syllable === 3 ? 0.015 : 0.28 + (syllable * 0.08);
      return amplitude * Math.sin((2 * Math.PI * 190 * sample) / 24000);
    },
  });
  withWav(wav, (file) => {
    const result = extractWavAnalysis(file, 24);
    assert.equal(result.durationSec, 2);
    assert.equal(result.energyEnvelope.length, 48);
    assert.ok(result.energyEnvelope.every((value) => value >= 0 && value <= 1));
    assert.ok(result.analysis.peakAmplitude > 0.1);
  });
});

test('rejects silent audio without classifying it as speech', () => {
  withWav(makeWav(), (file) => {
    const result = extractWavAnalysis(file);
    assert.equal(result.analysis.isSpeechLike, false);
    assert.match(result.analysis.rejectionReason ?? '', /silence/i);
  });
});

test('accepts correctly parsed stereo PCM by combining channel energy', () => {
  withWav(makeWav({
    channels: 2,
    signal: (sample, channel) => channel === 0
      ? 0
      : (0.3 + 0.2 * Math.sin(sample / 1700)) * Math.sin((2 * Math.PI * 220 * sample) / 24000),
  }), (file) => {
    const result = extractWavAnalysis(file);
    assert.equal(result.durationSec, 2);
    assert.ok(result.analysis.peakAmplitude > 0.1);
  });
});

test('rejects RIFF containers that are not WAVE files', () => {
  withWav(makeWav({ container: 'NOPE' }), (file) => {
    assert.throws(() => extractWavAnalysis(file), /RIFF\/WAVE/i);
  });
});

test('rejects unsupported sample formats instead of reading them as 16-bit PCM', () => {
  withWav(makeWav({ bitsPerSample: 8 }), (file) => {
    assert.throws(() => extractWavAnalysis(file), /16-bit PCM/i);
  });
});

test('rejects malformed WAV chunks and invalid analysis frame rates', () => {
  const malformed = makeWav();
  malformed.writeUInt32LE(0x7fffffff, 16);
  withWav(malformed, (file) => {
    assert.throws(() => extractWavAnalysis(file), /extends beyond/i);
  });
  withWav(makeWav(), (file) => {
    assert.throws(() => extractWavAnalysis(file, 0), /FPS/i);
  });
});
