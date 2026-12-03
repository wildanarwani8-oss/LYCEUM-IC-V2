import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const manifestFile = JSON.parse(await readFile(new URL("../config/ainun-tts-license-manifests.json", import.meta.url), "utf8"));
const registryFile = JSON.parse(await readFile(new URL("../config/ainun-tts-provider-registry.json", import.meta.url), "utf8"));
const manifests = manifestFile.records;
const providers = registryFile.providers;
const provider = (id) => providers.find((item) => item.id === id);
const geminiManifests = manifests.filter((item) => item.providerId === "gemini");
const piperNews = manifests.find((item) => item.providerId === "piper" && item.modelId === "id_ID-news_tts-medium");
const indoGoreng = manifests.find((item) => item.providerId === "piper" && item.voiceId === "indo-goreng");

// Gemini hosted API: Indonesian is documented, Sunda is not; exact voice selection remains pending.
assert.equal(geminiManifests.length, 2);
assert.deepEqual(geminiManifests.map((item) => item.modelId).sort(), [
  "gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts",
]);
assert.ok(geminiManifests.every((item) => item.language === "id"));
assert.ok(geminiManifests.every((item) => item.voiceId === "pending-exact-google-voice-selection"));
assert.ok(geminiManifests.every((item) => item.commercialUseStatus === "unknown"));
const gemini = provider("gemini");
assert.ok(gemini);
assert.ok(gemini.languages.includes("id"));
assert.ok(gemini.unsupportedLanguages.includes("su"));
assert.ok(gemini.policyRestrictions.some((item) => item.includes("under-18")));
assert.ok(gemini.dataHandling.unpaidServices.includes("human review"));
assert.equal(gemini.monetizedEligible, false);
assert.equal(gemini.runtimeEnabled, false);

// Kokoro's documented voice catalog has no Indonesian or Sundanese voices.
// No id/su manifest is permitted until a genuine supported voice/model appears.
const kokoro = provider("kokoro-tts");
assert.ok(kokoro);
assert.ok(!kokoro.languages.includes("id"));
assert.ok(!kokoro.languages.includes("su"));
assert.ok(kokoro.unsupportedLanguages.includes("id"));
assert.ok(kokoro.unsupportedLanguages.includes("su"));
assert.equal(manifests.some((item) => item.providerId === "kokoro-tts"), false);
assert.equal(kokoro.monetizedEligible, false);
assert.equal(kokoro.runtimeEnabled, false);
assert.match(kokoro.modelRevision, /496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4/);
assert.ok(kokoro.dependencies.espeakNg.includes('GPL-3.0'));

// Piper News TTS provenance correction: active MODEL_CARD points to Kaggle and
// says Lessac fine-tuning. The unrelated INDspeech NC-SA dataset is not attributed
// to this voice without lineage evidence.
assert.ok(piperNews);
assert.equal(piperNews.commercialUseStatus, "unknown");
assert.equal(piperNews.review.status, "pending");
assert.equal(piperNews.dataset.provenanceStatus, "partial");
assert.ok(piperNews.dataset.license.startsWith("unknown"));
assert.ok(piperNews.dataset.license.includes("no readable license evidence"));
assert.ok(piperNews.dataset.sourceUrl.includes("kaggle.com"));
assert.ok(!piperNews.evidence.some((item) => item.url.includes("s-sakti/data_indsp_news_tts")));
assert.match(piperNews.review.notes, /not supported by the current MODEL_CARD/);
assert.ok(indoGoreng);
assert.equal(indoGoreng.modelId, "psilab/piper-tts-finetune");
assert.equal(indoGoreng.commercialUseStatus, "unknown");
assert.equal(indoGoreng.dataset.license, "unknown");
assert.equal(indoGoreng.attribution.fulfilled, false);
const piper = provider("piper");
assert.ok(piper);
assert.equal(piper.monetizedEligible, false);
assert.equal(piper.runtimeEnabled, false);

// No actual provider is promoted by this metadata audit.
for (const item of providers) {
  assert.equal(item.monetizedEligible, false, `${item.id} must remain monetization-disabled`);
  assert.equal(item.runtimeEnabled, false, `${item.id} runtime must remain disabled`);
}

console.log("AINUN Gemini/Kokoro/Piper catalog audit fixtures passed: provenance corrections and provider restrictions remain fail-closed.");
