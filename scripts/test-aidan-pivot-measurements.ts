import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validatePivotReportStructure } from './validate-aidan-pivot-measurements';

const contract=JSON.parse(await readFile('public/assets/characters/pak-guru-aidan/pivot-measurement-contract.json','utf8'));
const hash='a'.repeat(64);
const evidence=(name:string)=>({path:`evidence/${name}.png`,sha256:hash,description:'Landmark crosshair and pixel-coordinate readout on final artwork'});
const measurements=contract.required_joints.map((j:any,i:number)=>{
 const p={x:100+i*10,y:200+i*10},q={x:p.x+0.4,y:p.y+0.2};
 return {joint_id:j.id,measurements:[
  {measurer_id:'artist-A',measured_at:'2026-11-30T10:00:00Z',coordinate_px:p,evidence:evidence(j.id+'-a')},
  {measurer_id:'reviewer-B',measured_at:'2026-11-30T10:05:00Z',coordinate_px:q,evidence:evidence(j.id+'-b')}
 ],accepted_coordinate_px:{x:Math.round((p.x+q.x)/2*100)/100,y:Math.round((p.y+q.y)/2*100)/100},motion_test:{status:'pass',evidence:evidence(j.id+'-motion')}};
});
const report:any={
 schema_version:'1.0.0',character:'Pak Guru Aidan',status:'all_pass',
 assets:{source_psd:{path:'assets/master.psd',sha256:hash},psd_binary_validation:{path:'reports/psd.json',sha256:hash},png_pack_validation:{path:'reports/png.json',sha256:hash},png_layers:contract.required_joints.slice(0,0).concat(Object.keys(contract.layer_pivot_binding).map((id:string)=>({layer_id:id,path:`assets/${id}.png`,sha256:hash})))},
 review:{reviewer:'QC reviewer',reviewed_at:'2026-11-30T10:30:00Z',editor:'Krita',editor_version:'5.x',measurement_tool:'pixel ruler',measurement_tool_version:'1'},
 measurements,
 layer_bindings:Object.fromEntries(Object.entries(contract.layer_pivot_binding).map(([id,joint]:any)=>[id,{pivot_joint_id:joint,coordinate_px:measurements.find((m:any)=>m.joint_id===joint).accepted_coordinate_px}]))
};
assert.equal(validatePivotReportStructure(report,contract).ok,true,validatePivotReportStructure(report,contract).errors.join('\\n'));
const sameMeasurer=structuredClone(report);sameMeasurer.measurements[0].measurements[1].measurer_id='artist-A';
assert.ok(validatePivotReportStructure(sameMeasurer,contract).errors.some(e=>e.includes('distinct IDs')));
const guessed=structuredClone(report);guessed.measurements[0].accepted_coordinate_px.x+=4;
assert.ok(validatePivotReportStructure(guessed,contract).errors.some(e=>e.includes('arithmetic mean')));
const far=structuredClone(report);far.measurements[0].measurements[1].coordinate_px.x+=4;
assert.ok(validatePivotReportStructure(far,contract).errors.some(e=>e.includes('more than')));
const wrongLayer=structuredClone(report);wrongLayer.layer_bindings['arm-left-upper'].pivot_joint_id='hip';
assert.ok(validatePivotReportStructure(wrongLayer,contract).errors.some(e=>e.includes('must bind')));
const outOfBounds=structuredClone(report);outOfBounds.measurements[0].measurements[0].coordinate_px.x=900;
assert.ok(validatePivotReportStructure(outOfBounds,contract).errors.some(e=>e.includes('outside')));
const missingJoint=structuredClone(report);missingJoint.measurements.pop();
assert.ok(validatePivotReportStructure(missingJoint,contract).errors.some(e=>e.includes('exactly 8 joints')));
const unsafe=structuredClone(report);unsafe.assets.source_psd.path='../master.psd';
assert.ok(validatePivotReportStructure(unsafe,contract).errors.some(e=>e.includes('source_psd')));
console.log('Pak Guru Aidan pivot measurement contract fixtures passed. All coordinates and evidence are in-memory test data only; no production measurements or artwork files were created.');
