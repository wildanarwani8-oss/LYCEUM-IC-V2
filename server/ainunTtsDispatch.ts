import fs from 'node:fs';
import { routeAinunTtsTask, type AinunTaskKind } from '../src/ai/ainunOrchestration.ts';

type Manifest = Record<string, any>;
type ProviderCapability = Record<string, any>;

export interface AinunTtsDispatchRequest {
  providerId: string;
  language: string;
  voiceId: string | null | undefined;
  monetizedJob: boolean;
  paceRate?: number;
  expressionStyle?: string;
  output?: { mimeType: string; channels: number; bitDepth: number; sampleRateHz: number };
}

export interface AinunTtsDispatchCatalog {
  manifests: Manifest[];
  providers: ProviderCapability[];
}

export interface AinunTtsDispatchDecision {
  allowed: boolean;
  decision: 'ALLOW' | 'DENY' | 'REVIEW_REQUIRED';
  canonicalProviderId: string;
  reasonCodes: string[];
  runtimeReady: boolean;
}

const PROVIDER_ID_ALIASES: Record<string, string> = {
  'piper-tts': 'piper',
};

function readCatalog(): AinunTtsDispatchCatalog {
  const manifestFile = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-license-manifests.json', import.meta.url), 'utf8'));
  const registryFile = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-provider-registry.json', import.meta.url), 'utf8'));
  return { manifests: manifestFile.records, providers: registryFile.providers };
}

/**
 * Mandatory dispatch guard for every speech-generation entry point.
 * No matching exact voice manifest/provider capability means REVIEW_REQUIRED.
 * ALLOW alone is not enough: the approved provider runtime must also be enabled.
 */
export function evaluateAinunTtsDispatch(
  request: AinunTtsDispatchRequest,
  catalog: AinunTtsDispatchCatalog = readCatalog(),
  now?: string,
): AinunTtsDispatchDecision {
  const canonicalProviderId = PROVIDER_ID_ALIASES[request.providerId] ?? request.providerId;
  const manifest = catalog.manifests.find((item) =>
    item.providerId === canonicalProviderId
    && item.voiceId === request.voiceId
    && item.language === request.language);
  const provider = catalog.providers.find((item) => item.id === canonicalProviderId);

  if (!manifest || !provider || !request.voiceId) {
    return {
      allowed: false,
      decision: 'REVIEW_REQUIRED',
      canonicalProviderId,
      reasonCodes: [
        ...(!manifest || !request.voiceId ? ['registry:exact_voice_manifest_missing'] : []),
        ...(!provider ? ['registry:provider_capability_missing'] : []),
      ],
      runtimeReady: false,
    };
  }

  if (request.monetizedJob && provider.monetizedEligible !== true) {
    return {
      allowed: false,
      decision: 'DENY',
      canonicalProviderId,
      reasonCodes: ['provider:monetized_eligibility_not_approved'],
      runtimeReady: provider.runtimeEnabled === true && provider.status === 'approved',
    };
  }

  if (!['id', 'su'].includes(request.language)) {
    return {
      allowed: false,
      decision: 'DENY',
      canonicalProviderId,
      reasonCodes: ['capability:language_not_supported_by_license_gate'],
      runtimeReady: false,
    };
  }

  const runtimeReady = provider.runtimeEnabled === true && provider.status === 'approved';
  const candidate = {
    id: canonicalProviderId,
    name: String(provider.displayName ?? canonicalProviderId),
    capabilities: ['speech-generation'] as AinunTaskKind[],
    availability: runtimeReady ? 'ready' as const : 'offline' as const,
    costClass: 'self-host-compute' as const,
    qualityScore: 0.5,
    latencyMs: 1000,
    requiresCredential: false,
    licenseVerified: false,
    privacyReviewed: true,
    licenseManifest: manifest,
    providerCapability: provider,
  };
  const route = routeAinunTtsTask({
    candidates: [candidate],
    request: {
      language: request.language as 'id' | 'su',
      voiceId: request.voiceId,
      monetizedJob: request.monetizedJob,
      paceRate: request.paceRate,
      expressionStyle: request.expressionStyle ?? 'neutral',
      output: request.output,
    },
    now,
  });
  const evaluation = route.evaluations[0];
  const reasonCodes = [...(evaluation?.reasonCodes ?? ['router:no_evaluation'])];
  if (!runtimeReady) reasonCodes.push('provider:runtime_not_enabled');
  return {
    allowed: route.selected.some((item) => item.id === canonicalProviderId),
    decision: evaluation?.decision ?? 'REVIEW_REQUIRED',
    canonicalProviderId,
    reasonCodes: [...new Set(reasonCodes)],
    runtimeReady,
  };
}

export function assertAinunTtsDispatchAllowed(
  request: AinunTtsDispatchRequest,
  catalog?: AinunTtsDispatchCatalog,
  now?: string,
): AinunTtsDispatchDecision {
  const result = evaluateAinunTtsDispatch(request, catalog, now);
  if (!result.allowed) {
    throw new Error(`AINUN TTS License Gate blocked dispatch: ${result.decision} [${result.reasonCodes.join(', ')}]`);
  }
  return result;
}
