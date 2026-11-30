import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';

type AnyRecord = Record<string, any>;
const sha256=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
function isRecord(v:any):v is AnyRecord{return !!v && typeof v==='object' && !Array.isArray(v);}
function samePoint(a:any,b:any){return isRecord(a)&&isRecord(b)&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x===b.x&&a.y===b.y;}
function round2(n:number){return Math.round((n+Number.EPSILON)*100)/100;}
function distance(a:any,b:any){return Math.hypot(a.x-b.x,a.y-b.y);}
function safeRelative(p:any){return typeof p==='string'&&p.length>0&&!path.isAbsolute(p)&&!p.split(/[\\/]/).includes('..')&&!p.includes('\\0');}

export function validatePivotReportStructure(report:any,contract:any){
 const errors:string[]=[];
 if(!isRecord(report)) return {ok:false,errors:['Report must be a JSON object']};
 for(const key of contract.report_contract.required_top_level) if(!(key in report)) errors.push(`Missing report field: ${key}`);
 if(report.schema_version!=='1.0.0'||report.character!=='Pak Guru Aidan') errors.push('Report schema or character identity mismatch');
 if(report.status!==contract.report_contract.accepted_status) errors.push('Report status must be all_pass');
 if(!isRecord(report.review)) errors.push('Review metadata must be an object');
 else for(const k of contract.report_contract.review_fields) if(typeof report.review[k]!=='string'||!report.review[k].trim()) errors.push(`Missing review metadata: ${k}`);
 if(!isRecord(report.assets)) errors.push('Assets must be an object');
 else {
  for(const k of contract.report_contract.required_asset_records) if(!(k in report.assets)) errors.push(`Missing asset record: ${k}`);
  for(const k of ['source_psd','psd_binary_validation','png_pack_validation']) {
   const a=report.assets[k]; if(!isRecord(a)||!safeRelative(a.path)||!/^[a-f0-9]{64}$/.test(a.sha256||'')) errors.push(`Invalid asset record: ${k}`);
  }
  const layers=report.assets.png_layers;
  if(!Array.isArray(layers)||layers.length!==24) errors.push('assets.png_layers must contain exactly 24 records');
  else {
   const expectedIds=Object.keys(contract.layer_pivot_binding).sort();
   const ids=layers.map((x:any)=>x?.layer_id).sort();
   if(JSON.stringify(ids)!==JSON.stringify(expectedIds)) errors.push('PNG asset records must cover the exact 24 spec layer IDs once');
   const paths=layers.map((x:any)=>x?.path);
   if(new Set(paths).size!==24||paths.some((p:any)=>!safeRelative(p))) errors.push('PNG asset paths must be safe, unique relative paths');
   if(layers.some((x:any)=>!isRecord(x)||!/^[a-f0-9]{64}$/.test(x.sha256||''))) errors.push('Every PNG asset record requires a SHA-256');
   for(const layer of layers){const expectedName=contract.layer_export_filename?.[layer.layer_id];if(!expectedName||path.basename(layer.path)!==expectedName)errors.push(`${layer.layer_id}: PNG path must use spec filename ${expectedName||'(missing from contract)'}`);}
  }
 }
 const joints=contract.required_joints;
 if(!Array.isArray(report.measurements)||report.measurements.length!==joints.length) errors.push(`Measurements must contain exactly ${joints.length} joints`);
 else {
  const byId=new Map(report.measurements.map((x:any)=>[x?.joint_id,x]));
  if(byId.size!==joints.length||joints.some((j:any)=>!byId.has(j.id))) errors.push('Measurement joint IDs must match the contract exactly, without duplicates');
  for(const joint of joints){
   const m:any=byId.get(joint.id); if(!m) continue;
   if(!Array.isArray(m.measurements)||m.measurements.length!==2){errors.push(`${joint.id}: exactly two independent measurements required`);continue;}
   const [a,b]=m.measurements;
   for(const [index,pass] of [a,b].entries()){
    if(!isRecord(pass)||typeof pass.measurer_id!=='string'||!pass.measurer_id.trim()||typeof pass.measured_at!=='string'||!pass.measured_at.trim()) errors.push(`${joint.id}: measurement pass ${index+1} metadata missing`);
    if(!isRecord(pass?.coordinate_px)||!Number.isFinite(pass.coordinate_px.x)||!Number.isFinite(pass.coordinate_px.y)) errors.push(`${joint.id}: measurement pass ${index+1} coordinate invalid`);
    else if(pass.coordinate_px.x<0||pass.coordinate_px.x>899||pass.coordinate_px.y<0||pass.coordinate_px.y>1199) errors.push(`${joint.id}: measurement pass ${index+1} outside 900x1200 canvas`);
    if(!isRecord(pass?.evidence)||!safeRelative(pass.evidence.path)||!/^[a-f0-9]{64}$/.test(pass.evidence.sha256||'')||typeof pass.evidence.description!=='string'||!pass.evidence.description.trim()) errors.push(`${joint.id}: measurement pass ${index+1} evidence invalid`);
   }
   if(a?.measurer_id&&b?.measurer_id&&a.measurer_id===b.measurer_id) errors.push(`${joint.id}: measurers must be independent and have distinct IDs`);
   if(isRecord(a?.coordinate_px)&&isRecord(b?.coordinate_px)&&Number.isFinite(a.coordinate_px.x)&&Number.isFinite(a.coordinate_px.y)&&Number.isFinite(b.coordinate_px.x)&&Number.isFinite(b.coordinate_px.y)){
    if(distance(a.coordinate_px,b.coordinate_px)>contract.measurement_method.max_distance_between_passes_px) errors.push(`${joint.id}: independent measurements differ by more than ${contract.measurement_method.max_distance_between_passes_px}px`);
    const derived={x:round2((a.coordinate_px.x+b.coordinate_px.x)/2),y:round2((a.coordinate_px.y+b.coordinate_px.y)/2)};
    if(!samePoint(m.accepted_coordinate_px,derived)) errors.push(`${joint.id}: accepted coordinate must equal the arithmetic mean of both measurements (${derived.x}, ${derived.y})`);
   }
   if(!isRecord(m.motion_test)||m.motion_test.status!=='pass'||!isRecord(m.motion_test.evidence)||!safeRelative(m.motion_test.evidence.path)||!/^[a-f0-9]{64}$/.test(m.motion_test.evidence.sha256||'')||typeof m.motion_test.evidence.description!=='string'||!m.motion_test.evidence.description.trim()) errors.push(`${joint.id}: passing motion test and evidence required`);
  }
 }
 const bindings=report.layer_bindings;
 if(!isRecord(bindings)) errors.push('layer_bindings must be an object');
 else {
  const expected=contract.layer_pivot_binding;
  if(JSON.stringify(Object.keys(bindings).sort())!==JSON.stringify(Object.keys(expected).sort())) errors.push('layer_bindings must cover all 24 spec layers exactly');
  const measurements=new Map((Array.isArray(report.measurements)?report.measurements:[]).map((m:any)=>[m?.joint_id,m]));
  for(const [layerId,jointId] of Object.entries(expected)){
   const b:any=bindings[layerId], joint:any=measurements.get(jointId);
   if(!isRecord(b)||b.pivot_joint_id!==jointId) {errors.push(`${layerId}: pivot must bind to measured joint ${jointId}`);continue;}
   if(joint?.accepted_coordinate_px&&!samePoint(b.coordinate_px,joint.accepted_coordinate_px)) errors.push(`${layerId}: layer pivot must exactly reuse measured ${jointId} coordinate`);
  }
 }
 return {ok:errors.length===0,errors};
}
async function verifyFile(root:string,record:any,label:string){
 if(!isRecord(record)||!safeRelative(record.path)) throw new Error(`${label}: unsafe or missing relative path`);
 const full=path.resolve(root,record.path);
 if(!full.startsWith(root+path.sep)) throw new Error(`${label}: path escapes evidence root`);
 const resolved=await realpath(full);\n if(!resolved.startsWith(root+path.sep)) throw new Error(`${label}: evidence symlink escapes evidence root`);\n const bytes=await readFile(resolved);
 if(sha256(bytes)!==record.sha256) throw new Error(`${label}: SHA-256 mismatch for ${record.path}`);
 return bytes;
}
async function verifyEvidence(root:string,evidence:any,label:string){
 const bytes=await verifyFile(root,evidence,label);
 if(!evidence.description?.trim()) throw new Error(`${label}: evidence description is required`);
 return bytes;
}
async function verifyReportFiles(report:any,root:string){
 const psd=await verifyFile(root,report.assets.source_psd,'source PSD');
 const binaryBytes=await verifyFile(root,report.assets.psd_binary_validation,'PSD binary validation');
 const pngValidationBytes=await verifyFile(root,report.assets.png_pack_validation,'PNG pack validation');
 const binary=JSON.parse(binaryBytes.toString('utf8'));
 const pngValidation=JSON.parse(pngValidationBytes.toString('utf8'));
 if(binary.ok!==true||binary.sha256!==sha256(psd)) throw new Error('PSD binary validation must pass and bind to the exact source PSD SHA-256');
 if(pngValidation.ok!==true) throw new Error('PNG pack validation report must have ok=true');
 const validated=new Map((pngValidation.files||[]).map((f:any)=>[f.file,f.sha256]));
 for(const layer of report.assets.png_layers){
  const bytes=await verifyFile(root,layer,'PNG layer '+layer.layer_id);
  if(validated.get(path.basename(layer.path))!==sha256(bytes)) throw new Error(`PNG validator report does not bind exact bytes for ${layer.layer_id}`);
 }
 for(const joint of report.measurements){
  for(const [i,m] of joint.measurements.entries()) await verifyEvidence(root,m.evidence,`${joint.joint_id} measurement ${i+1}`);
  await verifyEvidence(root,joint.motion_test.evidence,`${joint.joint_id} motion test`);
 }
}
async function main(){
 const args=process.argv.slice(2); const reportIndex=args.indexOf('--report'), rootIndex=args.indexOf('--evidence-root');
 const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
 const contract=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/pivot-measurement-contract.json','utf8'));
 const rig=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/rig-spec.json','utf8'));
 if(contract.required_joints.length!==8||Object.keys(contract.layer_pivot_binding).length!==24) throw new Error('Pivot contract must define exactly 8 joints and 24 layer bindings');
 const specIds=spec.layer_contract.entries.map((e:any)=>e.id).sort();
 if(JSON.stringify(Object.keys(contract.layer_pivot_binding).sort())!==JSON.stringify(specIds)) throw new Error('Pivot layer bindings do not match the 24-layer PSD authoring spec');\n const specFilenames=Object.fromEntries(spec.layer_contract.entries.map((e:any)=>[e.id,e.runtime_export_filename]));\n if(JSON.stringify(contract.layer_export_filename)!==JSON.stringify(specFilenames)) throw new Error('Pivot contract export filenames do not exactly match the PSD authoring spec');
 if(rig.root.pivot!==null||rig.joints.some((j:any)=>j.pivot!==null)) throw new Error('Unmeasured rig-spec pivots must remain null until an accepted measurement report exists');
 if(reportIndex<0){
  console.log(JSON.stringify({ok:true,mode:'contract-only',status:contract.status,joints:contract.required_joints.length,layerBindings:Object.keys(contract.layer_pivot_binding).length,coordinatesPresent:false,message:'Contract validated. No pivot coordinates have been measured or accepted.'},null,2));return;
 }
 const reportPath=args[reportIndex+1], rootArg=rootIndex>=0?args[rootIndex+1]:undefined;
 if(!reportPath||!rootArg) throw new Error('Usage: bun run validate:aidan-pivots -- --report <pivot-report.json> --evidence-root <evidence-directory>');
 const report=JSON.parse(await readFile(reportPath,'utf8'));
 const structural=validatePivotReportStructure(report,contract);
 if(!structural.ok) throw new Error('Pivot report rejected:\\n'+structural.errors.join('\\n'));
 const root=await realpath(path.resolve(rootArg));
 await verifyReportFiles(report,root);
 console.log(JSON.stringify({ok:true,mode:'evidence-report',status:report.status,joints:contract.required_joints.length,layerBindings:Object.keys(contract.layer_pivot_binding).length,sourcePsdSha256:report.assets.source_psd.sha256,pngLayerCount:report.assets.png_layers.length,message:'Pivot measurements and evidence hashes accepted structurally. Human visual review and rig-motion sign-off remain required.'},null,2));
}
if(import.meta.main) main().catch(e=>{console.error(e instanceof Error?e.message:String(e));process.exitCode=1;});
