#!/usr/bin/env bun
/**
 * Validate preparation-only raster layer contracts without promoting them to production.
 *
 * Usage:
 *   bun run scripts/validate-raster-contract-drafts.ts
 *   bun run scripts/validate-raster-contract-drafts.ts --kristoper <path> --kristoper-pivots <path> --asep <path>
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface LayerEntry {
  id?: unknown;
  folder?: unknown;
  order?: unknown;
  pivotJointId?: unknown;
  dependsOn?: unknown;
}

interface Contract {
  schemaVersion?: unknown;
  characterId?: unknown;
  status?: unknown;
  sourceAuthority?: unknown;
  runtime?: Record<string, unknown>;
  psd?: Record<string, unknown>;
  layerContract?: LayerEntry[];
  acceptanceGates?: unknown;
  notes?: unknown;
}

interface PivotJoint {
  id?: unknown;
  coordinatePx?: unknown;
  layerBindings?: unknown;
  status?: unknown;
}

interface PivotSpec {
  schemaVersion?: unknown;
  characterId?: unknown;
  status?: unknown;
  runtimeCanvas?: unknown;
  coordinatePolicy?: Record<string, unknown>;
  joints?: PivotJoint[];
  measurementEvidence?: Record<string, unknown>;
}

interface Check {
  id: string;
  status: "pass" | "warn" | "fail";
  message: string;
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const defaults = {
  kristoper: path.join(repoRoot, "public/assets/characters/kristoper-asnawi/raster-layer-contract-draft.json"),
  kristoperPivots: path.join(repoRoot, "public/assets/characters/kristoper-asnawi/pivot-spec-draft.json"),
  asep: path.join(repoRoot, "public/assets/characters/asep-sekelekton/psd-master-authoring-spec-draft.json"),
};

function argValue(name: string, fallback: string): string {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? path.resolve(process.argv[index + 1]) : fallback;
}

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

function check(checks: Check[], id: string, status: Check["status"], message: string): void {
  checks.push({ id, status, message });
}

function validateContract(filePath: string, expectedCharacterId: string): { checks: Check[]; summary: Record<string, unknown> } {
  const checks: Check[] = [];
  let contract: Contract;
  try {
    contract = readJson<Contract>(filePath);
    check(checks, "json.parse", "pass", "JSON terbaca.");
  } catch (error) {
    check(checks, "json.parse", "fail", `JSON tidak valid atau tidak dapat dibaca: ${String(error)}`);
    return { checks, summary: { filePath, characterId: expectedCharacterId, layerCount: 0 } };
  }

  const runtime = contract.runtime ?? {};
  const psd = contract.psd ?? {};
  const folders = Array.isArray(psd.folderNames) ? psd.folderNames : [];
  const layers = Array.isArray(contract.layerContract) ? contract.layerContract : [];
  const ids = layers.map((layer) => layer.id);
  const idSet = new Set(ids.filter((id): id is string => typeof id === "string"));
  const orders = layers.map((layer) => layer.order);
  const orderSet = new Set(orders.filter((order): order is number => typeof order === "number"));

  check(checks, "identity.character", contract.characterId === expectedCharacterId ? "pass" : "fail", `characterId=${String(contract.characterId)}; expected=${expectedCharacterId}.`);
  check(checks, "identity.schema", contract.schemaVersion === "0.1.0-draft" ? "pass" : "fail", `schemaVersion=${String(contract.schemaVersion)}.`);
  check(checks, "status.draft", contract.status === "draft-owner-review-pending" ? "pass" : "warn", `status=${String(contract.status)}; draft tidak boleh dipromosikan otomatis.`);
  check(checks, "source.no-svg-production", typeof contract.sourceAuthority === "string" && /not a production source/i.test(contract.sourceAuthority) ? "pass" : "fail", "Source authority harus melarang legacy SVG sebagai production source.");
  check(checks, "runtime.format", runtime.format === "PNG RGBA" ? "pass" : "fail", `runtime.format=${String(runtime.format)}.`);
  check(checks, "runtime.canvas", JSON.stringify(runtime.canvas) === JSON.stringify([900, 1200]) ? "pass" : "fail", `runtime.canvas=${JSON.stringify(runtime.canvas)}; expected=[900,1200].`);
  check(checks, "runtime.alignment", runtime.preserveCanvasAndOrigin === true && runtime.noIndependentCropping === true ? "pass" : "fail", "Full canvas/origin preservation dan no-independent-cropping harus aktif.");
  check(checks, "runtime.svg-output", runtime.noSvgProductionOutput === true ? "pass" : "fail", "noSvgProductionOutput harus true.");
  check(checks, "psd.canvas", JSON.stringify(psd.canvas) === JSON.stringify([1800, 2400]) ? "pass" : "fail", `psd.canvas=${JSON.stringify(psd.canvas)}; expected=[1800,2400].`);
  check(checks, "psd.encoding", psd.colorMode === "RGB" && psd.bitDepth === 8 ? "pass" : "fail", `PSD encoding=${String(psd.colorMode)} ${String(psd.bitDepth)}-bit; expected RGB 8-bit.`);
  check(checks, "psd.folder-count", folders.length === 5 && new Set(folders).size === 5 ? "pass" : "fail", `folder count=${folders.length}, unique=${new Set(folders).size}; expected 5 unique folders.`);
  check(checks, "layers.count", layers.length === 18 ? "pass" : "fail", `layer count=${layers.length}; expected draft count 18.`);
  check(checks, "layers.unique-id", ids.length === idSet.size && ids.every((id) => typeof id === "string" && id.length > 0) ? "pass" : "fail", "Layer IDs harus non-empty dan unik.");
  check(checks, "layers.unique-order", orders.length === orderSet.size && orders.every((order) => typeof order === "number") ? "pass" : "fail", "Layer order harus numerik dan unik.");
  check(checks, "layers.contiguous-order", orderSet.size === layers.length && [...orderSet].sort((a, b) => a - b).every((order, index) => order === index) ? "pass" : "fail", "Layer order harus contiguous mulai dari 0.");

  const folderSet = new Set(folders.filter((folder): folder is string => typeof folder === "string"));
  for (const layer of layers) {
    const id = String(layer.id ?? "<missing>");
    if (!folderSet.has(layer.folder as string)) check(checks, `layer.${id}.folder`, "fail", `Folder '${String(layer.folder)}' tidak terdaftar.`);
    if (typeof layer.pivotJointId !== "string" || layer.pivotJointId.length === 0) check(checks, `layer.${id}.pivot`, "fail", "pivotJointId wajib non-empty.");
    if (!Array.isArray(layer.dependsOn)) check(checks, `layer.${id}.dependencies`, "fail", "dependsOn wajib berupa array.");
    else {
      for (const dependency of layer.dependsOn) {
        if (!idSet.has(dependency)) check(checks, `layer.${id}.dependency.${String(dependency)}`, "fail", "Dependency tidak menunjuk layer yang ada.");
        const depLayer = layers.find((candidate) => candidate.id === dependency);
        if (depLayer && typeof layer.order === "number" && typeof depLayer.order === "number" && depLayer.order >= layer.order) {
          check(checks, `layer.${id}.dependency-order.${String(dependency)}`, "fail", "Dependency harus berada sebelum layer dependent.");
        }
      }
    }
  }

  const graph = new Map<string, string[]>();
  for (const layer of layers) graph.set(String(layer.id), Array.isArray(layer.dependsOn) ? layer.dependsOn.filter((id): id is string => typeof id === "string") : []);
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const cycles: string[][] = [];
  const walk = (node: string, stack: string[]): void => {
    if (visiting.has(node)) {
      const start = stack.indexOf(node);
      cycles.push([...stack.slice(start), node]);
      return;
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const dependency of graph.get(node) ?? []) if (graph.has(dependency)) walk(dependency, [...stack, node]);
    visiting.delete(node);
    visited.add(node);
  };
  for (const id of graph.keys()) walk(id, []);
  check(checks, "dependencies.acyclic", cycles.length === 0 ? "pass" : "fail", cycles.length === 0 ? "Dependency graph acyclic." : `Cycle terdeteksi: ${JSON.stringify(cycles)}.`);

  const acceptanceText = Array.isArray(contract.acceptanceGates) ? contract.acceptanceGates.join(" ") : "";
  check(checks, "acceptance.layer-count", /18 aligned 900x1200 RGBA PNG exports/i.test(acceptanceText) ? "pass" : "warn", "Acceptance gate harus menyebut 18 aligned 900x1200 RGBA exports.");
  check(checks, "notes.production-boundary", Array.isArray(contract.notes) && contract.notes.some((note) => typeof note === "string" && /draft contract|not a production/i.test(note)) ? "pass" : "fail", "Notes harus menyatakan bahwa ini draft, bukan production asset.");

  return { checks, summary: { filePath, characterId: contract.characterId, layerCount: layers.length, folderCount: folders.length, pivotIds: [...new Set(layers.map((layer) => layer.pivotJointId).filter((id): id is string => typeof id === "string"))] } };
}

function validateKristoperPivots(filePath: string): Check[] {
  const checks: Check[] = [];
  let spec: PivotSpec;
  try {
    spec = readJson<PivotSpec>(filePath);
    check(checks, "pivot.json.parse", "pass", "Pivot JSON terbaca.");
  } catch (error) {
    check(checks, "pivot.json.parse", "fail", `Pivot JSON tidak valid atau tidak dapat dibaca: ${String(error)}`);
    return checks;
  }
  const policy = spec.coordinatePolicy ?? {};
  const joints = Array.isArray(spec.joints) ? spec.joints : [];
  const ids = joints.map((joint) => joint.id);
  check(checks, "pivot.character", spec.characterId === "kristoper-asnawi" ? "pass" : "fail", `characterId=${String(spec.characterId)}.`);
  check(checks, "pivot.status", spec.status === "draft-owner-review-pending" ? "pass" : "warn", `status=${String(spec.status)}.`);
  check(checks, "pivot.canvas", JSON.stringify(spec.runtimeCanvas) === JSON.stringify([900, 1200]) ? "pass" : "fail", `runtimeCanvas=${JSON.stringify(spec.runtimeCanvas)}.`);
  check(checks, "pivot.policy", policy.measurementPassesRequired === 2 && policy.maxTolerancePx === 1 ? "pass" : "fail", `measurementPassesRequired=${String(policy.measurementPassesRequired)}, maxTolerancePx=${String(policy.maxTolerancePx)}.`);
  check(checks, "pivot.unique-joints", ids.length === new Set(ids).size && ids.every((id) => typeof id === "string" && id.length > 0) ? "pass" : "fail", "Joint IDs harus non-empty dan unik.");
  check(checks, "pivot.coordinates-unmeasured", joints.every((joint) => joint.coordinatePx === null && joint.status === "pending-measurement") ? "pass" : "fail", "Draft Kristoper harus mempertahankan koordinat null sampai artwork raster disetujui.");
  check(checks, "pivot.evidence-pending", spec.measurementEvidence?.pass1 === null && spec.measurementEvidence?.pass2 === null && spec.measurementEvidence?.reportSha256 === null && spec.measurementEvidence?.reviewer === null ? "pass" : "warn", "Evidence pivot masih pending pada tahap draft.");
  return checks;
}

const paths = {
  kristoper: argValue("--kristoper", defaults.kristoper),
  kristoperPivots: argValue("--kristoper-pivots", defaults.kristoperPivots),
  asep: argValue("--asep", defaults.asep),
};

const kristoper = validateContract(paths.kristoper, "kristoper-asnawi");
const asep = validateContract(paths.asep, "asep-sekelekton");
const kristoperPivotChecks = validateKristoperPivots(paths.kristoperPivots);
const allChecks = [...kristoper.checks, ...kristoperPivotChecks, ...asep.checks];
const report = {
  validator: "validate-raster-contract-drafts",
  version: "1.0.0",
  generatedAt: new Date().toISOString(),
  scope: "draft contract consistency only; no production approval",
  characters: { kristoper: kristoper.summary, asep: asep.summary },
  checks: { kristoper: [...kristoper.checks, ...kristoperPivotChecks], asep: asep.checks },
  totals: {
    pass: allChecks.filter((item) => item.status === "pass").length,
    warn: allChecks.filter((item) => item.status === "warn").length,
    fail: allChecks.filter((item) => item.status === "fail").length,
  },
  ok: allChecks.every((item) => item.status !== "fail"),
};

console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exit(1);
