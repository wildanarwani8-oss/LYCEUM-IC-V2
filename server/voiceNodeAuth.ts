import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STORAGE_ROOT } from './storage.ts';

export type ProvisionedVoiceNode = {
  id: string;
  name: string;
  capabilities: string[];
  maxConcurrency: number;
  createdAt: string;
  revokedAt: string | null;
};

type StoredCredential = ProvisionedVoiceNode & { tokenHash: string };
type CredentialStore = { nodes: StoredCredential[] };
const STORE_FILE = path.resolve(STORAGE_ROOT, 'voice-node-credentials.json');

function readStore(): CredentialStore {
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as Partial<CredentialStore>;
    return { nodes: Array.isArray(parsed.nodes) ? parsed.nodes : [] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { nodes: [] };
    throw error;
  }
}

function writeStore(store: CredentialStore): void {
  fs.mkdirSync(path.dirname(STORE_FILE), { recursive: true });
  const temp = `${STORE_FILE}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(temp, STORE_FILE);
}

function digest(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function publicNode(node: StoredCredential): ProvisionedVoiceNode {
  const { tokenHash: _secret, ...safe } = node;
  return safe;
}

export function hasActiveVoiceNodeCredentials(): boolean {
  return readStore().nodes.some((node) => !node.revokedAt);
}

export function listProvisionedVoiceNodes(): ProvisionedVoiceNode[] {
  return readStore().nodes.map(publicNode);
}

export function provisionVoiceNode(input: unknown): { node: ProvisionedVoiceNode; token: string } {
  if (!input || typeof input !== 'object') throw new Error('Konfigurasi node tidak valid.');
  const value = input as Record<string, unknown>;
  const name = String(value.name ?? '').trim().slice(0, 100);
  const allowed = new Set(['kokoro-tts', 'piper-tts']);
  const capabilities = Array.isArray(value.capabilities)
    ? [...new Set(value.capabilities.map((item) => String(item).trim()).filter((item) => allowed.has(item)))].slice(0, 2)
    : [];
  const maxConcurrency = Math.min(4, Math.max(1, Math.floor(Number(value.maxConcurrency) || 1)));
  if (!name || capabilities.length === 0) throw new Error('Nama node dan minimal satu kapabilitas lokal yang diizinkan wajib diisi.');
  const store = readStore();
  if (store.nodes.filter((node) => !node.revokedAt).length >= 50) throw new Error('Batas 50 node aktif tercapai.');
  const token = `lvn_${crypto.randomBytes(32).toString('hex')}`;
  const node: StoredCredential = {
    id: `vnode-${crypto.randomUUID()}`,
    name,
    capabilities,
    maxConcurrency,
    createdAt: new Date().toISOString(),
    revokedAt: null,
    tokenHash: digest(token),
  };
  store.nodes.push(node);
  writeStore(store);
  return { node: publicNode(node), token };
}

export function authenticateVoiceNodeToken(token: string | undefined): ProvisionedVoiceNode | null {
  if (!token || token.length > 256) return null;
  const tokenHash = digest(token);
  const node = readStore().nodes.find((entry) => {
    const expected = Buffer.from(entry.tokenHash, 'hex');
    const actual = Buffer.from(tokenHash, 'hex');
    return !entry.revokedAt && expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  });
  return node ? publicNode(node) : null;
}

export function revokeVoiceNode(id: string): boolean {
  const store = readStore();
  const node = store.nodes.find((entry) => entry.id === id && !entry.revokedAt);
  if (!node) return false;
  node.revokedAt = new Date().toISOString();
  writeStore(store);
  return true;
}
