import { evaluateTtsLicense } from '../../scripts/ainun-tts-license-gate.mjs';
import {
  AINUN_DEFAULT_ROUTING_POLICY,
  selectAinunProviders,
  type AinunProviderCandidate,
  type AinunRoutingPolicy,
} from './ainunOrchestration.ts';

type LicenseDecision = 'ALLOW' | 'DENY' | 'REVIEW_REQUIRED';
type JsonRecord = Record<string, unknown>;

export interface AinunTtsRouteRequest {
  language: 'id' | 'su';
  voiceId: string;
  monetizedJob: boolean;
  paceRate?: number;
  expressionStyle?: string;
  output?: { mimeType: string; channels: number; bitDepth: number; sampleRateHz: number };
}

export interface AinunTtsRouteCandidate extends AinunProviderCandidate {
  licenseManifest: JsonRecord;
  providerCapability: JsonRecord;
}

export interface AinunTtsRouteEvaluation {
  providerId: string;
  decision: LicenseDecision;
  reasonCodes: string[];
  runtimeReady: boolean;
  selected: boolean;
}

export interface AinunTtsRouteResult {
  selected: AinunProviderCandidate[];
  evaluations: AinunTtsRouteEvaluation[];
  blockedProviderIds: string[];
}

/**
 * The single TTS route entry point for AINUN task routing.
 *
 * It evaluates each exact model/voice manifest before ranking. Monetized
 * speech-generation selection additionally requires decision === ALLOW.
 * Runtime-disabled or unapproved providers are marked offline, so an
 * ALLOW-only license decision cannot accidentally activate an adapter.
 *
 * No provider is invoked here; this is a pure selection/policy operation.
 */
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
    const decision = license.decision as LicenseDecision;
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

  const selected = selectAinunProviders(
    'speech-generation',
    prepared.map((item) => item.routedCandidate),
    policy,
    input.parallel ?? false,
    { monetizedJob: input.request.monetizedJob },
  );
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
