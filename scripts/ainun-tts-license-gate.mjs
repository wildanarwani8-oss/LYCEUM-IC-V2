const ALLOWED_LANGUAGES = new Set(["id", "su"]);
const ALLOWED_DECISIONS = new Set(["ALLOW", "DENY", "REVIEW_REQUIRED"]);

export function validateManifestShape(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) return ["manifest:not_object"];
  for (const key of ["schemaVersion", "providerId", "modelId", "voiceId", "language", "revisions", "licenses", "dataset", "commercialUseStatus", "attribution", "review", "evidence"]) {
    if (!(key in manifest)) errors.push(`manifest:missing_${key}`);
  }
  if (manifest.schemaVersion !== 1) errors.push("manifest:unsupported_schema_version");
  if (typeof manifest.providerId !== "string" || !manifest.providerId.trim()) errors.push("manifest:invalid_provider_id");
  if (typeof manifest.modelId !== "string" || !manifest.modelId.trim()) errors.push("manifest:invalid_model_id");
  if (typeof manifest.voiceId !== "string" || !manifest.voiceId.trim()) errors.push("manifest:invalid_voice_id");
  if (!ALLOWED_LANGUAGES.has(manifest.language)) errors.push("manifest:unsupported_language");
  if (!["approved", "blocked", "unknown"].includes(manifest.commercialUseStatus)) errors.push("manifest:invalid_commercial_status");
  if (!manifest.revisions || !["model", "baseModel", "tokenizer"].every(key => key in manifest.revisions)) errors.push("manifest:invalid_revisions_shape");
  if (!manifest.licenses || !["code", "weights", "tokenizer", "referenceVoice"].every(key => key in manifest.licenses)) errors.push("manifest:invalid_licenses_shape");
  if (!manifest.dataset || !["name", "license", "sourceUrl", "provenanceStatus", "shareAlikeReview"].every(key => key in manifest.dataset)) errors.push("manifest:invalid_dataset_shape");
  if (!manifest.review || !["status", "reviewer", "reviewedAt", "expiresAt", "notes"].every(key => key in manifest.review)) errors.push("manifest:invalid_review_shape");
  if (!manifest.attribution || typeof manifest.attribution.required !== "boolean" || typeof manifest.attribution.fulfilled !== "boolean") errors.push("manifest:invalid_attribution_shape");
  if (!Array.isArray(manifest.evidence)) errors.push("manifest:invalid_evidence_shape");
  if (manifest.dataset && !["verified", "partial", "unknown"].includes(manifest.dataset.provenanceStatus)) errors.push("manifest:invalid_provenance_status");
  if (manifest.review && !["approved", "blocked", "pending"].includes(manifest.review.status)) errors.push("manifest:invalid_review_status");
  if (manifest.dataset && !["not_applicable", "cleared", "required", "unresolved"].includes(manifest.dataset.shareAlikeReview)) errors.push("manifest:invalid_sharealike_status");
  return errors;
}

function isNonEmpty(value) { return typeof value === "string" && value.trim().length > 0; }

export function evaluateTtsLicense({ manifest, provider, request, now = new Date().toISOString() }) {
  const errors = validateManifestShape(manifest);
  if (errors.length) return { decision: "REVIEW_REQUIRED", eligible: false, reasonCodes: errors };

  const reasons = [];
  if (manifest.commercialUseStatus === "blocked") reasons.push("license:commercial_use_blocked");
  else if (manifest.commercialUseStatus !== "approved") reasons.push("license:commercial_use_not_approved");

  if (manifest.review.status === "blocked") reasons.push("review:blocked");
  else if (manifest.review.status !== "approved") reasons.push("review:not_approved");
  if (!isNonEmpty(manifest.review.reviewer) || !isNonEmpty(manifest.review.reviewedAt)) reasons.push("review:missing_reviewer_or_date");
  if (manifest.review.expiresAt && Date.parse(manifest.review.expiresAt) <= Date.parse(now)) reasons.push("review:expired");
  if (manifest.dataset.provenanceStatus !== "verified") reasons.push("dataset:provenance_not_verified");
  if (manifest.dataset.shareAlikeReview === "required" || manifest.dataset.shareAlikeReview === "unresolved") reasons.push("dataset:sharealike_unresolved");
  if (manifest.dataset.shareAlikeReview === "cleared" && !manifest.evidence.some(item => item?.kind === "legal_opinion" || item?.kind === "rights_holder_permission")) reasons.push("dataset:sharealike_clearance_evidence_missing");

  for (const [key, value] of Object.entries(manifest.licenses)) {
    if (!isNonEmpty(value) || /unknown|not_yet_selected|unverified/i.test(value)) reasons.push(`license:${key}_unknown`);
  }
  if (!manifest.revisions.model || !manifest.revisions.baseModel || !manifest.revisions.tokenizer) reasons.push("model:immutable_revision_missing");
  if (!Array.isArray(manifest.evidence) || manifest.evidence.length === 0) reasons.push("evidence:missing");
  if (manifest.attribution?.required && (!isNonEmpty(manifest.attribution.text) || manifest.attribution.fulfilled !== true || !isNonEmpty(manifest.attribution.evidenceUrl))) reasons.push("attribution:not_fulfilled");

  if (!provider || provider.id !== manifest.providerId) reasons.push("provider:not_registered");
  if (provider && provider.runtimeEnabled === true && provider.status !== "approved") reasons.push("provider:runtime_status_inconsistent");
  if (provider && provider.licenseManifestProviderId !== manifest.providerId) reasons.push("provider:manifest_binding_mismatch");

  if (request) {
    if (!ALLOWED_LANGUAGES.has(request.language) || request.language !== manifest.language) reasons.push("capability:language_mismatch");
    if (provider && !provider.languages?.includes(request.language)) reasons.push("capability:language_unsupported");
    if (request.voiceId !== manifest.voiceId) reasons.push("capability:voice_mismatch");
    if (provider?.voices?.allowedVoiceIds && !provider.voices.allowedVoiceIds.includes(request.voiceId)) reasons.push("capability:voice_not_allowlisted");
    if (request.paceRate !== undefined && request.paceRate !== 1 && provider?.controls?.paceRate !== "supported") reasons.push("capability:pace_unsupported");
    if (request.expressionStyle && !provider?.controls?.expressionStyle?.includes(request.expressionStyle)) reasons.push("capability:style_unsupported");
    if (request.output && provider && (request.output.mimeType !== provider.audio.mimeType || request.output.channels !== provider.audio.channels || request.output.bitDepth !== provider.audio.bitDepth || (typeof provider.audio.sampleRateHz === "number" && request.output.sampleRateHz !== provider.audio.sampleRateHz))) reasons.push("capability:output_profile_mismatch");
  }

  const denied = reasons.some(code => code === "license:commercial_use_blocked" || code === "review:blocked" || code.startsWith("capability:") || code === "provider:runtime_status_inconsistent");
  const decision = denied ? "DENY" : reasons.length ? "REVIEW_REQUIRED" : "ALLOW";
  return { decision, eligible: decision === "ALLOW", reasonCodes: [...new Set(reasons)] };
}

export function evaluateProviderRegistration({ manifest, provider, now }) {
  const result = evaluateTtsLicense({ manifest, provider, request: { language: manifest?.language, voiceId: manifest?.voiceId }, now });
  return { ...result, registered: result.decision === "ALLOW" && provider?.runtimeEnabled === false };
}
