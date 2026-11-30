import { evaluateTtsLicense } from '../../scripts/ainun-tts-license-gate.mjs';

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

function rankEligibleProviders(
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


/** Public generic routing cannot select TTS. Use routeAinunTtsTask() so the manifest is evaluated first. */
export function rankAinunProviders(
  task: AinunTaskKind,
  candidates: AinunProviderCandidate[],
  policy: AinunRoutingPolicy = AINUN_DEFAULT_ROUTING_POLICY,
  context: AinunRoutingContext = {},
): Array<{ provider: AinunProviderCandidate; score: number }> {
  if (task === 'speech-generation') return [];
  return rankEligibleProviders(task, candidates, policy, context);
}

export function selectAinunProviders(
  task: AinunTaskKind,
  candidates: AinunProviderCandidate[],
  policy: AinunRoutingPolicy = AINUN_DEFAULT_ROUTING_POLICY,
  parallel = false,
  context: AinunRoutingContext = {},
): AinunProviderCandidate[] {
  if (task === 'speech-generation') return [];
  const ranked = rankAinunProviders(task, candidates, policy, context);
  const count = parallel ? policy.maxParallelWorkers : 1;
  return ranked.slice(0, count).map((item) => item.provider);
}

export type AinunTtsLicenseDecision = 'ALLOW' | 'DENY' | 'REVIEW_REQUIRED';
type AinunTtsJsonRecord = Record<string, unknown>;

export interface AinunTtsRouteRequest {
  language: 'id' | 'su';
  voiceId: string;
  monetizedJob: boolean;
  paceRate?: number;
  expressionStyle?: string;
  output?: { mimeType: string; channels: number; bitDepth: number; sampleRateHz: number };
}

export interface AinunTtsRouteCandidate extends AinunProviderCandidate {
  licenseManifest: AinunTtsJsonRecord;
  providerCapability: AinunTtsJsonRecord;
}

export interface AinunTtsRouteEvaluation {
  providerId: string;
  decision: AinunTtsLicenseDecision;
  reasonCodes: string[];
  runtimeReady: boolean;
  selected: boolean;
}

export interface AinunTtsRouteResult {
  selected: AinunProviderCandidate[];
  evaluations: AinunTtsRouteEvaluation[];
  blockedProviderIds: string[];
}

/** The only supported speech-generation selector. It evaluates the exact manifest before private ranking. */
export function routeAinunTtsTask(input: {
  candidates: AinunTtsRouteCandidate[];
  request: AinunTtsRouteRequest;
  policy?: AinunRoutingPolicy;
  parallel?: boolean;
  now?: string;
}): AinunTtsRouteResult {
  const policy = input.policy ?? AINUN_DEFAULT_ROUTING_POLICY;
  const prepared = input.candidates.map((candidate) => {
    const license = evaluateTtsLicense({
      manifest: candidate.licenseManifest,
      provider: candidate.providerCapability,
      request: {
        language: input.request.language,
        voiceId: input.request.voiceId,
        paceRate: input.request.paceRate,
        expressionStyle: input.request.expressionStyle ?? 'neutral',
        output: input.request.output,
      },
      now: input.now,
    });
    const runtimeReady = candidate.providerCapability.runtimeEnabled === true
      && candidate.providerCapability.status === 'approved';
    const decision = license.decision as AinunTtsLicenseDecision;
    return {
      candidate,
      decision,
      reasonCodes: license.reasonCodes as string[],
      runtimeReady,
      routedCandidate: {
        ...candidate,
        availability: runtimeReady ? candidate.availability : 'offline' as const,
        licenseVerified: decision === 'ALLOW',
        ttsLicenseDecision: decision,
        ttsLicenseReasonCodes: license.reasonCodes as string[],
      } satisfies AinunProviderCandidate,
    };
  });

  // Private ranking is intentionally inaccessible to generic callers.
  const ranked = rankEligibleProviders(
    'speech-generation',
    prepared.map((item) => item.routedCandidate),
    policy,
    { monetizedJob: input.request.monetizedJob },
  );
  const count = input.parallel ? policy.maxParallelWorkers : 1;
  const selected = ranked.slice(0, count).map((item) => item.provider);
  const selectedIds = new Set(selected.map((item) => item.id));
  const evaluations = prepared.map((item) => ({
    providerId: item.candidate.id,
    decision: item.decision,
    reasonCodes: item.reasonCodes,
    runtimeReady: item.runtimeReady,
    selected: selectedIds.has(item.candidate.id),
  }));
  return {
    selected,
    evaluations,
    blockedProviderIds: evaluations.filter((item) => !item.selected).map((item) => item.providerId),
  };
}
