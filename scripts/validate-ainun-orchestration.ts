import {
  AINUN_DEFAULT_ROUTING_POLICY,
  rankAinunProviders,
  selectAinunProviders,
  type AinunProviderCandidate,
} from '../src/ai/ainunOrchestration.ts';

const candidates: AinunProviderCandidate[] = [
  { id:'free-a', name:'Free local', capabilities:['research'], availability:'ready', costClass:'self-host-compute', qualityScore:0.82, latencyMs:800, requiresCredential:false, licenseVerified:true, privacyReviewed:true },
  { id:'paid-a', name:'Paid cloud', capabilities:['research'], availability:'ready', costClass:'paid', qualityScore:0.99, latencyMs:200, requiresCredential:true, licenseVerified:true, privacyReviewed:true },
  { id:'unreviewed', name:'Unreviewed', capabilities:['research'], availability:'ready', costClass:'free', qualityScore:1, latencyMs:50, requiresCredential:false, licenseVerified:false, privacyReviewed:true },
  { id:'offline', name:'Offline', capabilities:['research'], availability:'offline', costClass:'free', qualityScore:1, latencyMs:1, requiresCredential:false, licenseVerified:true, privacyReviewed:true },
];
const ranked = rankAinunProviders('research', candidates);
if (ranked.length !== 1 || ranked[0].provider.id !== 'free-a') throw new Error('FREE-FIRST / governance filtering failed');
if (selectAinunProviders('research', candidates).length !== 1) throw new Error('serial selection must select one provider');
if (selectAinunProviders('research', candidates, AINUN_DEFAULT_ROUTING_POLICY, true).length !== 1) throw new Error('parallel selection must not exceed eligible candidates');
if (AINUN_DEFAULT_ROUTING_POLICY.allowPaid !== false || AINUN_DEFAULT_ROUTING_POLICY.maxParallelWorkers !== 4) throw new Error('default policy mismatch');
console.log('AINUN orchestration validation passed: capability, FREE-FIRST, license/privacy gate, availability and parallel cap.');
