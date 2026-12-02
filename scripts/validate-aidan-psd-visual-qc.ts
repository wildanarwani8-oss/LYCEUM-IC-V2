import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

const CONTRACT_PATH='public/assets/characters/pak-guru-aidan/psd-visual-qc-contract.json';
type Check={id:string;status:string;evidence?:{path:string;sha256:string;description:string}[];notes?:string};
const sha256=(bytes:Buffer|string)=>createHash('sha256').update(bytes).digest('hex');
function assert(condition:unknown,message:string):asserts condition { if(!condition) throw new Error(message); }
function safeRelativePath(value:unknown,label:string) {
  assert(typeof value==='string' && value.length>0,`${label}: path is required`);
  assert(!path.isAbsolute(value),`${label}: absolute paths are forbidden`);
  const normalized=path.normalize(value);
  assert(normalized!=='..' && !normalized.startsWith(`..${path.sep}`),`${label}: parent traversal is forbidden`);
  return normalized;
}
async function resolveInside(root:string,relative:string,label:string) {
  const candidate=path.resolve(root,safeRelativePath(relative,label));
  const real=await realpath(candidate);
  const prefix=root.endsWith(path.sep)?root:`${root}${path.sep}`;
  assert(real.startsWith(prefix),`${label}: resolved file escapes evidence root`);
  return real;
}
async function verifyFile(root:string,entry:{path:string;sha256:string},label:string) {
  assert(entry && typeof entry.sha256==='string' && /^[a-f0-9]{64}$/i.test(entry.sha256),`${label}: valid SHA-256 is required`);
  const file=await resolveInside(root,entry.path,label);
  const digest=sha256(await readFile(file));
  assert(digest.toLowerCase()===entry.sha256.toLowerCase(),`${label}: SHA-256 mismatch for ${entry.path}`);
  return file;
}
export function validateContract(contract:any,spec:any) {
  assert(contract.schema_version==='1.0.0','Unsupported visual QC contract schema');
  assert(contract.character==='Pak Guru Aidan','Wrong character contract');
  assert(contract.status==='acceptance_contract_only_not_qc_evidence','Contract must not be represented as completed QC');
  assert(JSON.stringify(contract.authority.proposed_master_canvas_px)===JSON.stringify(spec.document.proposed_master_canvas_px),'Proposed master canvas must match the PSD authoring specification');
  assert(JSON.stringify(contract.authority.runtime_export_canvas_px)===JSON.stringify(spec.document.runtime_export_canvas_px),'Runtime export canvas must match the PSD authoring specification');
  assert(Array.isArray(contract.global_checks) && contract.global_checks.length===11,'Exactly 11 global visual/editor QC checks are required');
  assert(Array.isArray(contract.per_layer_checks) && contract.per_layer_checks.length===24,'Exactly 24 per-layer QC checks are required');
  assert(Array.isArray(contract.acceptance_rules) && contract.acceptance_rules.length>=1,'Acceptance rules are missing');
  assert(Array.isArray(contract.report_contract?.every_check_requires) && ['id','status','evidence','notes'].every((field:string)=>contract.report_contract.every_check_requires.includes(field)),'Report contract must require id, status, evidence and notes for every check');
  const ids=[...contract.global_checks,...contract.per_layer_checks].map((x:any)=>x.id);
  assert(new Set(ids).size===ids.length,'QC check IDs must be unique');
  for(const item of [...contract.global_checks,...contract.per_layer_checks]) {
    assert(typeof item.id==='string' && item.id.length>0,'QC check ID is missing');
    assert(typeof item.criterion==='string' && item.criterion.length>=30,`${item.id}: criterion is too short`);
    assert(Array.isArray(item.evidence_required) && item.evidence_required.length>0,`${item.id}: evidence requirements are missing`);
  }
  const layerIds=contract.per_layer_checks.map((x:any)=>x.layer_id);
  assert(new Set(layerIds).size===24,'Per-layer QC must cover 24 unique layer IDs');
  const approved=spec.layer_contract.entries.map((entry:any)=>({id:entry.id,name:entry.psd_layer_name}));
  assert(JSON.stringify(contract.per_layer_checks.map((entry:any)=>({id:entry.layer_id,name:entry.layer_name})))===JSON.stringify(approved),'Per-layer QC IDs and names must match the approved 24-layer authoring contract');
  const specNames=contract.per_layer_checks.map((x:any)=>x.layer_name);
  assert(specNames.every((x:any)=>typeof x==='string' && x.length>0),'Per-layer names must be non-empty');
  return {globalCheckCount:contract.global_checks.length,perLayerCheckCount:contract.per_layer_checks.length,totalChecks:ids.length};
}
export async function validateReport(reportPath:string,evidenceRootArg:string,contract:any) {
  const root=await realpath(path.resolve(evidenceRootArg));
  const report=JSON.parse(await readFile(reportPath,'utf8'));
  assert(report.schema_version==='1.0.0','Unsupported QC report schema_version');
  assert(report.character==='Pak Guru Aidan','QC report character mismatch');
  assert(report.status==='all_pass','QC report status must be all_pass');
  for(const field of ['reviewer','reviewed_at','editor','editor_version']) assert(typeof report.review?.[field]==='string' && report.review[field].trim(),`review.${field} is required`);
  assert(Number.isFinite(Date.parse(report.review.reviewed_at)),'review.reviewed_at must be a valid ISO date/time');
  const source=await verifyFile(root,report.source_psd,'source_psd');
  const roundTrip=await verifyFile(root,report.round_trip_psd,'round_trip_psd');
  assert(source!==roundTrip,'source_psd and round_trip_psd must resolve to two distinct files; a self-reference is not an editor round-trip');
  const binaryPath=await verifyFile(root,report.binary_validation,'binary_validation');
  const roundTripBinaryPath=await verifyFile(root,report.round_trip_binary_validation,'round_trip_binary_validation');
  const binary=JSON.parse(await readFile(binaryPath,'utf8'));
  const roundTripBinary=JSON.parse(await readFile(roundTripBinaryPath,'utf8'));
  assert(binary.ok===true,'Source PSD binary validation must report ok=true');
  assert(roundTripBinary.ok===true,'Round-trip PSD binary validation must report ok=true');
  assert(typeof binary.sha256==='string' && binary.sha256.toLowerCase()===report.source_psd.sha256.toLowerCase(),'Source binary validation SHA-256 must match the exact source PSD');
  assert(typeof roundTripBinary.sha256==='string' && roundTripBinary.sha256.toLowerCase()===report.round_trip_psd.sha256.toLowerCase(),'Round-trip binary validation SHA-256 must match the exact round-trip PSD');
  assert(binary.file && typeof binary.file==='string' && roundTripBinary.file && typeof roundTripBinary.file==='string','Both binary reports must identify their inspected PSD files');
  const binarySource=await resolveInside(root,binary.file,'binary_validation.file');
  const binaryRoundTrip=await resolveInside(root,roundTripBinary.file,'round_trip_binary_validation.file');
  assert(binarySource===source,'Source binary validation report must identify the exact source_psd file');
  assert(binaryRoundTrip===roundTrip,'Round-trip binary validation report must identify the exact round_trip_psd file');
  const [expectedWidth,expectedHeight]=contract.authority.proposed_master_canvas_px;
  for(const [label,result] of [['source',binary],['round-trip',roundTripBinary]] as const) {
    assert(result.summary?.width===expectedWidth && result.summary?.height===expectedHeight, `${label} binary report dimensions do not match the current provisional master canvas`);
  }
  const expectedIds=[...contract.global_checks,...contract.per_layer_checks].map((x:any)=>x.id);
  assert(Array.isArray(report.checks),'QC report checks array is required');
  const actualIds=report.checks.map((x:Check)=>x.id);
  assert(actualIds.length===expectedIds.length,'QC report must contain every required check exactly once');
  assert(new Set(actualIds).size===actualIds.length,'QC report contains duplicate check IDs');
  const missing=expectedIds.filter((id:string)=>!actualIds.includes(id));
  const unexpected=actualIds.filter((id:string)=>!expectedIds.includes(id));
  assert(missing.length===0,`Missing QC checks: ${missing.join(', ')}`);
  assert(unexpected.length===0,`Unexpected QC checks: ${unexpected.join(', ')}`);
  for(const check of report.checks as Check[]) {
    assert(check.status==='pass',`${check.id}: status must be pass; got ${check.status}`);
    assert(typeof check.notes==='string' && check.notes.trim().length>0,`${check.id}: non-empty reviewer notes are required by the report contract`);
    assert(Array.isArray(check.evidence) && check.evidence.length>=1,`${check.id}: at least one evidence file is required`);
    for(let i=0;i<check.evidence.length;i++) {
      const ev=check.evidence[i];
      assert(typeof ev.description==='string' && ev.description.trim(),`${check.id}: evidence description is required`);
      await verifyFile(root,ev,`${check.id} evidence #${i+1}`);
    }
  }
  return {ok:true,globalCheckCount:contract.global_checks.length,perLayerCheckCount:contract.per_layer_checks.length,totalChecks:report.checks.length,sourcePsd:report.source_psd.path,roundTripPsd:report.round_trip_psd.path,binaryValidation:report.binary_validation.path,roundTripBinaryValidation:report.round_trip_binary_validation.path,reviewer:report.review.reviewer};
}
async function main() {
  const contract=JSON.parse(await readFile(CONTRACT_PATH,'utf8'));
  const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
  const contractSummary=validateContract(contract,spec);
  const args=process.argv.slice(2);
  const reportIndex=args.indexOf('--report');
  if(reportIndex<0) {
    console.log(JSON.stringify({ok:true,mode:'contract-only',...contractSummary,notice:'This validates QC requirements only; it does not certify any PSD or visual evidence.'},null,2));
    return;
  }
  const evidenceIndex=args.indexOf('--evidence-root');
  assert(args[reportIndex+1] && evidenceIndex>=0 && args[evidenceIndex+1],'Usage: bun run validate:aidan-psd-visual-qc -- --report <qc-report.json> --evidence-root <directory>');
  const result=await validateReport(path.resolve(args[reportIndex+1]),args[evidenceIndex+1],contract);
  console.log(JSON.stringify({mode:'real-evidence-report',...result},null,2));
}
if(import.meta.main) main().catch(error=>{console.error(error instanceof Error?error.message:String(error));process.exitCode=1;});
