import assert from "node:assert/strict";
import { evaluateTtsLicense } from "./ainun-tts-license-gate.mjs";

const approved = {
  schemaVersion:1,providerId:"fixture-approved",modelId:"fixture-model",voiceId:"fixture-voice",language:"id",
  revisions:{model:"sha256:fixture-model",baseModel:"sha256:fixture-base",tokenizer:"sha256:fixture-tokenizer"},
  licenses:{code:"MIT",weights:"CC-BY-4.0",tokenizer:"MIT",referenceVoice:"CC0"},
  dataset:{name:"synthetic-fixture-only",license:"CC0",sourceUrl:"https://example.invalid/fixture",provenanceStatus:"verified",shareAlikeReview:"not_applicable"},
  commercialUseStatus:"approved",attribution:{required:false,text:null,fulfilled:true,evidenceUrl:null},
  review:{status:"approved",reviewer:"fixture-reviewer",reviewedAt:"2026-12-01T00:00:00Z",expiresAt:"2027-12-01T00:00:00Z",notes:"Synthetic test only"},
  evidence:[{kind:"license",url:"https://example.invalid/license",sha256:null}]
};
const provider={id:"fixture-approved",status:"approved",runtimeEnabled:false,licenseManifestProviderId:"fixture-approved",languages:["id"],voices:{allowedVoiceIds:["fixture-voice"]},audio:{mimeType:"audio/wav",channels:1,bitDepth:16,sampleRateHz:24000},controls:{paceRate:"unsupported",expressionStyle:["neutral"]}};
const request={language:"id",voiceId:"fixture-voice",expressionStyle:"neutral",output:{mimeType:"audio/wav",channels:1,bitDepth:16,sampleRateHz:24000}};
const cases=[];
function check(name, expected, manifest=approved, capability=provider, req=request) {
  const result=evaluateTtsLicense({manifest,provider:capability,request:req,now:"2026-12-01T00:00:00Z"});
  assert.equal(result.decision,expected,`${name}: ${JSON.stringify(result)}`);
  cases.push(name);
}
check("synthetic fully evidenced rights allow", "ALLOW");
const laras=structuredClone(approved); laras.providerId="laras"; laras.voiceId="requires-approved-reference-voice"; laras.commercialUseStatus="unknown"; laras.dataset.provenanceStatus="partial"; laras.attribution={required:true,text:"attribution pending",fulfilled:false,evidenceUrl:null};
const larasProvider={...provider,id:"laras",licenseManifestProviderId:"laras",languages:["id"],voices:{allowedVoiceIds:[laras.voiceId]}};
check("Laras missing voice and attribution evidence requires review","REVIEW_REQUIRED",laras,larasProvider,{...request,voiceId:laras.voiceId});
const qwen=structuredClone(approved); qwen.providerId="qwen3-sunda"; qwen.language="su"; qwen.voiceId="sunda_speaker"; qwen.dataset.license="CC-BY-SA-4.0"; qwen.dataset.shareAlikeReview="unresolved"; qwen.dataset.provenanceStatus="partial";
const qwenProvider={...provider,id:"qwen3-sunda",licenseManifestProviderId:"qwen3-sunda",languages:["su"],voices:{allowedVoiceIds:["sunda_speaker"]},audio:{mimeType:"audio/wav",channels:1,bitDepth:16,sampleRateHz:24000}};
check("Qwen SLR44 ShareAlike unresolved requires review","REVIEW_REQUIRED",qwen,qwenProvider,{language:"su",voiceId:"sunda_speaker",expressionStyle:"neutral"});
const piper=structuredClone(approved); piper.commercialUseStatus="blocked"; piper.dataset.license="CC-BY-NC-SA-4.0"; piper.dataset.shareAlikeReview="required";
check("Piper non-commercial dataset denied","DENY",piper,{...provider,id:"piper",licenseManifestProviderId:"piper"});
const unknown=structuredClone(approved); unknown.commercialUseStatus="unknown"; unknown.licenses.weights="unknown";
check("unknown license fails closed","REVIEW_REQUIRED",unknown);
const malformed={...approved,voiceId:""}; check("invalid voice identity requires review","REVIEW_REQUIRED",malformed);
check("language mismatch denied","DENY",approved,provider,{...request,language:"su"});
check("unsupported pace denied","DENY",approved,provider,{...request,paceRate:1.2});
check("unsupported style denied","DENY",approved,provider,{...request,expressionStyle:"cheerful"});
check("audio profile mismatch denied","DENY",approved,provider,{...request,output:{...request.output,sampleRateHz:16000}});
const noAttribution=structuredClone(approved); delete noAttribution.attribution;
check("missing attribution declaration requires review","REVIEW_REQUIRED",noAttribution);
const noVoiceLicense=structuredClone(approved); delete noVoiceLicense.licenses.referenceVoice;
check("missing reference voice license requires review","REVIEW_REQUIRED",noVoiceLicense);
const expired=structuredClone(approved); expired.review.expiresAt="2026-11-30T23:59:59Z";
check("expired legal review requires review","REVIEW_REQUIRED",expired);
console.log(`AINUN TTS offline policy fixtures passed: ${cases.length} cases`);
