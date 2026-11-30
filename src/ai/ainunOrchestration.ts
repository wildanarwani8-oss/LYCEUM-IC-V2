/**
 * AINUN SUPERBRAIN — provider-agnostic orchestration policy.
 * This layer ranks declared adapters; it does not fabricate or invoke integrations.
 */
export type AinunTaskKind =
  | 'reasoning' | 'research' | 'fact-check' | 'writing' | 'coding'
  | 'image-generation' | 'image-analysis' | 'video-generation'
  | 'speech-generation' | 'speech-recognition' | 'translation' | 'knowledge-indexing';

export interface AinunProviderCandidate {
  id: string;
  name: string;
  capabilities: AinunTaskKind[];
  availability: 'ready' | 'degraded' | 'offline' | 'catalog-only';
  costClass: 'free' | 'free-tier' | 'paid' | 'self-host-compute';
  qualityScore: number;
  latencyMs: number;
  requiresCredential: boolean;
  licenseVerified: boolean;
  privacyReviewed: boolean;
  /** Evaluated by the TTS License Gate; absent is never approval. */
  ttsLicenseDecision?: 'ALLOW' | 'DENY' | 'REVIEW_REQUIRED';
  ttsLicenseReasonCodes?: string[];
}

export interface AinunRoutingPolicy {
  mode: 'FREE_FIRST';
  strategy: 'hybrid-automatic' | 'distributed-parallel';
  maxParallelWorkers: 1 | 2 | 3 | 4;
  allowPaid: boolean;
  requireLicenseAndPrivacyReview: boolean;
  scoreWeights: { quality: number; latency: number; cost: number; availability: number };
}

export const AINUN_DEFAULT_ROUTING_POLICY: AinunRoutingPolicy = {
  mode: 'FREE_FIRST',
  strategy: 'hybrid-automatic',
  maxParallelWorkers: 4,
  allowPaid: false,
  requireLicenseAndPrivacyReview: true,
  scoreWeights: { quality: 0.4, latency: 0.15, cost: 0.25, availability: 0.2 },
};

const availabilityScore = (value: AinunProviderCandidate['availability']) =>
  value === 'ready' ? 1 : value === 'degraded' ? 0.45 : 0;

const costScore = (value: AinunProviderCandidate['costClass']) =>
  value === 'free' ? 1 : value === 'self-host-compute' ? 0.85 : value === 'free-tier' ? 0.7 : 0;

export interface AinunRoutingContext {
  /**
   * Speech-generation defaults to monetized/fail-closed. Set false explicitly
   * only for a non-monetized task; monetized or omitted always requires ALLOW.
   */
  monetizedJob?: boolean;
}

export function rankAinunProviders(
  task: AinunTaskKind,
  candidates: AinunProviderCandidate[],
  policy: AinunRoutingPolicy = AINUN_DEFAULT_ROUTING_POLICY,
  context: AinunRoutingContext = {},
): Array<{ provider: AinunProviderCandidate; score: number }> {
  return candidates
    .filter((provider) => provider.capabilities.includes(task))
    .filter((provider) => provider.availability === 'ready' || provider.availability === 'degraded')
    .filter((provider) => policy.allowPaid || provider.costClass !== 'paid')
    .filter((provider) => !policy.requireLicenseAndPrivacyReview || (provider.licenseVerified && provider.privacyReviewed))
    // This is deliberately independent of licenseVerified: a generic boolean cannot
    // substitute for a per-voice manifest decision on monetized TTS jobs.
    .filter((provider) => !(task === 'speech-generation' && context.monetizedJob !== false)
      || provider.ttsLicenseDecision === 'ALLOW')
    .filter((provider) => !provider.requiresCredential || provider.costClass !== 'paid' || policy.allowPaid)
    .map((provider) => {
      const quality = Math.max(0, Math.min(1, provider.qualityScore));
      const latency = 1 - Math.max(0, Math.min(1, provider.latencyMs / 30000));
      const cost = costScore(provider.costClass);
      const availability = availabilityScore(provider.availability);
      const w = policy.scoreWeights;
      const score = quality * w.quality + latency * w.latency + cost * w.cost + availability * w.availability;
      return { provider, score: Number(score.toFixed(4)) };
    })
    .sort((a, b) => b.score - a.score || a.provider.id.localeCompare(b.provider.id));
}

export function selectAinunProviders(
  task: AinunTaskKind,
  candidates: AinunProviderCandidate[],
  policy: AinunRoutingPolicy = AINUN_DEFAULT_ROUTING_POLICY,
  parallel = false,
  context: AinunRoutingContext = {},
): AinunProviderCandidate[] {
  const ranked = rankAinunProviders(task, candidates, policy, context);
  const count = parallel ? policy.maxParallelWorkers : 1;
  return ranked.slice(0, count).map((item) => item.provider);
}
