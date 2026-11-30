import { readFile } from "node:fs/promises";
import { validateManifestShape } from "./ainun-tts-license-gate.mjs";

const manifestFile = JSON.parse(await readFile(new URL("../config/ainun-tts-license-manifests.json", import.meta.url), "utf8"));
const registryFile = JSON.parse(await readFile(new URL("../config/ainun-tts-provider-registry.json", import.meta.url), "utf8"));
if (manifestFile.schemaVersion !== 1 || !Array.isArray(manifestFile.records)) throw new Error("invalid manifest catalogue");
if (registryFile.schemaVersion !== 1 || !Array.isArray(registryFile.providers)) throw new Error("invalid provider registry");
const ids = new Set(registryFile.providers.map(provider => provider.id));
for (const manifest of manifestFile.records) {
  const issues = validateManifestShape(manifest);
  if (issues.length) throw new Error(`${manifest.providerId}/${manifest.voiceId}: ${issues.join(",")}`);
  if (!ids.has(manifest.providerId) && manifest.providerId !== "piper") throw new Error(`unregistered provider ${manifest.providerId}`);
}
for (const provider of registryFile.providers) {
  if (provider.monetizedEligible !== false) throw new Error(`provider ${provider.id} must remain monetization-disabled until legal approval`);
  if (provider.runtimeEnabled !== false) throw new Error(`provider ${provider.id} runtime must remain disabled`);
}
console.log(`AINUN TTS static registry validation passed: ${manifestFile.records.length} manifests, ${registryFile.providers.length} providers`);
