// Record preflight only: never connects to a provider or proves actual access.
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const fields=['status','owner','target','plan','approved_scope','tested_version','tested_at','evidence'];
const statuses=new Set(['VERIFIED','UNVERIFIED','NOT_CONFIGURED','BLOCKED','NOT_NEEDED']);
const text=v=>typeof v==='string'&&!!v.trim();
export function assess(base,record,profile){
 if(!Object.hasOwn(base.profile_required,profile))throw Error('Unknown profile: '+profile);
 if(record?.schema_version!==base.schema_version||record.version!==base.version||!Array.isArray(record.parts))throw Error('Inventory schema/version mismatch; reopen exact template');
 const known=new Set(base.parts.map(x=>x.id)),seen=new Map();
 for(const p of record.parts){
  if(!p||!known.has(p.id)||seen.has(p.id)||!p.actual||typeof p.actual!=='object'||Array.isArray(p.actual))throw Error('Unknown, repeated or malformed part');
  if(Object.keys(p.actual).some(k=>!fields.includes(k))||fields.some(k=>typeof p.actual[k]!=='string')||!statuses.has(p.actual.status))throw Error('Unknown or malformed actual fields; never enter secrets');
  const a=p.actual;if(a.status==='VERIFIED'&&(!fields.slice(1).every(k=>text(a[k]))||!/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(a.tested_at)||!Number.isFinite(Date.parse(a.tested_at))))throw Error('VERIFIED needs owner, exact target/plan/scope, version, timestamp and evidence: '+p.id);
  seen.set(p.id,a);
 }
 if(seen.size!==known.size)throw Error('Inventory must contain all template parts; never remove missing parts');
 const required=new Set(),visit=k=>{for(const dep of base.profile_dependencies[k])visit(dep);for(const id of base.profile_required[k])required.add(id)};visit(profile);
 const parts=base.parts.map(p=>({id:p.id,required:required.has(p.id),status:seen.get(p.id).status,implementation:p.implementation}));
 const holds=parts.filter(p=>p.required&&p.status!=='VERIFIED').map(p=>p.id+': '+p.status);
 return {profile,gate:holds.length?'HOLD':'REVIEW_REQUIRED',holds,parts,note:'Structural record check only; independent verification and owner approval still required.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{
 const base=JSON.parse(await readFile(new URL('../config/connections.example.json',import.meta.url),'utf8'));const profile=process.argv[2]??'demo';let record=base;const path=process.env.BOARD_CONNECTIONS??'config/connections.local.json';try{record=JSON.parse(await readFile(path,'utf8'))}catch(e){if(e.code!=='ENOENT'||process.env.BOARD_CONNECTIONS)throw e;}
 const result=assess(base,record,profile);console.log(JSON.stringify(result,null,2));if(result.gate==='HOLD')process.exitCode=1;
}catch(e){console.error('HOLD: '+e.message);process.exitCode=1}}
