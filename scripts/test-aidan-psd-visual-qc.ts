import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateContract, validateReport } from './validate-aidan-psd-visual-qc';

const contract=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-visual-qc-contract.json','utf8'));
const spec=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json','utf8'));
validateContract(contract,spec);
const digest=(value:Buffer|string)=>createHash('sha256').update(value).digest('hex');
const temp=await mkdtemp(path.join(os.tmpdir(),'aidan-visual-qc-'));
const root=path.join(temp,'evidence');
const reportPath=path.join(temp,'report.json');
await mkdir(root,{recursive:true});
const sourceBytes=Buffer.from('synthetic source PSD placeholder; never production evidence');
const roundTripBytes=Buffer.from('synthetic round-trip PSD placeholder; never production evidence');
const evidenceBytes=Buffer.from('synthetic reviewer evidence placeholder; never production evidence');
await writeFile(path.join(root,'source.psd'),sourceBytes);
await writeFile(path.join(root,'round-trip.psd'),roundTripBytes);
await writeFile(path.join(root,'evidence.png'),evidenceBytes);
const sourceHash=digest(sourceBytes), roundTripHash=digest(roundTripBytes), evidenceHash=digest(evidenceBytes);
const [width,height]=contract.authority.proposed_master_canvas_px;
async function writeJson(name:string,value:unknown) {
  const bytes=Buffer.from(JSON.stringify(value,null,2)+'\n');
  await writeFile(path.join(root,name),bytes);
  return {path:name,sha256:digest(bytes)};
}
const sourceBinary=()=>({file:'source.psd',sha256:sourceHash,ok:true,summary:{width,height}});
const roundTripBinary=()=>({file:'round-trip.psd',sha256:roundTripHash,ok:true,summary:{width,height}});
const allChecks=[...contract.global_checks,...contract.per_layer_checks].map((item:any)=>({
  id:item.id,status:'pass',notes:'Synthetic fixture note; this test does not claim a human visual review.',
  evidence:[{path:'evidence.png',sha256:evidenceHash,description:'Synthetic fixture evidence only.'}]
}));
async function makeReport(overrides:any={}) {
  const binaryValidation=await writeJson('source-binary.json',overrides.sourceBinary??sourceBinary());
  const roundTripBinaryValidation=await writeJson('round-trip-binary.json',overrides.roundTripBinary??roundTripBinary());
  const report:any={
    schema_version:'1.0.0',character:'Pak Guru Aidan',status:'all_pass',
    source_psd:{path:'source.psd',sha256:sourceHash},
    round_trip_psd:{path:'round-trip.psd',sha256:roundTripHash},
    binary_validation:binaryValidation,
    round_trip_binary_validation:roundTripBinaryValidation,
    review:{reviewer:'Fixture Test',reviewed_at:'2026-12-01T00:00:00Z',editor:'Synthetic Fixture',editor_version:'0.0-test'},
    checks:allChecks.map((check:any)=>({...check})),
    ...overrides.report
  };
  await writeFile(reportPath,JSON.stringify(report,null,2));
  return report;
}
try {
  const valid=await makeReport();
  const accepted=await validateReport(reportPath,root,contract);
  assert.equal(accepted.ok,true);
  assert.equal(accepted.totalChecks,35);

  const noNotes=await makeReport();
  noNotes.checks[0].notes='';
  await writeFile(reportPath,JSON.stringify(noNotes,null,2));
  await assert.rejects(()=>validateReport(reportPath,root,contract),/non-empty reviewer notes/);

  await makeReport({sourceBinary:{...sourceBinary(),file:'round-trip.psd'}});
  await assert.rejects(()=>validateReport(reportPath,root,contract),/exact source_psd file/);

  const selfReferencing=await makeReport();
  selfReferencing.round_trip_psd={...selfReferencing.source_psd};
  selfReferencing.round_trip_binary_validation={...selfReferencing.binary_validation};
  await writeFile(reportPath,JSON.stringify(selfReferencing,null,2));
  await assert.rejects(()=>validateReport(reportPath,root,contract),/two distinct files/);

  console.log('PSD visual QC regression fixtures passed: valid 35-check fixture; required reviewer notes; exact PSD-to-binary-report path binding; distinct source and round-trip files. All fixture bytes are synthetic placeholders, not production PSD or visual evidence.');
} finally {
  await rm(temp,{recursive:true,force:true});
}
