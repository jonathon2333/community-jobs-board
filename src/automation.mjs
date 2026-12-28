// Local-only, owner-operated automation runner. No external network or social publishing.
import {readFile,mkdir,open,unlink} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {config,readCatalog,writeImport,backup} from './store.mjs';
import {loadBatches} from './adapters.mjs';
import {availability,browse,requireCurrentClock} from './model.mjs';
import {pathToFileURL} from 'node:url';
export function localDay(date,timezone){const a=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(date));return ['year','month','day'].map(k=>a.find(x=>x.type===k).value).join('-')}
export function priorDay(day){return new Date(Date.parse(day+'T00:00:00Z')-86400000).toISOString().slice(0,10)}
const safeCount=v=>Number.isSafeInteger(v)&&v>=0;
export function dailyReport(cat,cfg,now,aggregate=null){
 requireCurrentClock(cat,now);
 const day=localDay(now,cfg.timezone),previous=priorDay(day),counts={open:0,closed:0,expired:0,uncertain:0,stale:0};
 for(const j of cat.jobs)counts[availability(j,cfg,now)]++;
 const first=browse(cat,cfg,{page:1},now),eligible=[];
 for(let p=1;p<=Math.ceil(first.total/first.pageSize);p++)eligible.push(...browse(cat,cfg,{page:p},now).jobs);
 const visible=new Set(eligible.map(j=>j.id)),map=new Map(cat.jobs.map(j=>[j.id,j]));
 const card=j=>({id:j.id,title:j.title,employer:j.employer,location:j.location,workMode:j.workMode,pay:j.pay||null,reviewedAt:j.checkedAt,applyUrl:cfg.demo?null:j.url});
 let hot={state:'HOLD',reason:'No complete verified aggregate export for prior local day',date:previous,entries:[]};
 if(aggregate!==null){
  const a=aggregate,ids=new Set();let sum=0;
  const valid=a&&a.day===previous&&a.timezone===cfg.timezone&&a.complete===true&&typeof a.sourceReceipt==='string'&&a.sourceReceipt.trim()&&safeCount(a.apply_click)&&safeCount(a.remote_apply_click)&&Array.isArray(a.byJob)&&a.byJob.every(x=>{if(!x||typeof x.id!=='string'||ids.has(x.id)||!safeCount(x.count))return false;ids.add(x.id);sum+=x.count;return Number.isSafeInteger(sum)})&&sum===a.apply_click;
  if(valid){const unknown=a.byJob.filter(x=>!map.has(x.id)).map(x=>x.id),entries=a.byJob.filter(x=>visible.has(x.id)&&map.get(x.id).workMode!=='Remote'&&x.count>0).sort((x,y)=>y.count-x.count||x.id.localeCompare(y.id)).map(x=>({...card(map.get(x.id)),applyClicks:x.count}));hot={state:unknown.length?'HOLD':entries.length?'DRAFT_REVIEW':'NO_ELIGIBLE_ITEMS',reason:unknown.length?'Aggregate includes unknown job IDs; reconcile source before ranking':null,date:previous,apply_click:a.apply_click,remote_apply_click:a.remote_apply_click,unknown,entries:unknown.length?[]:entries,sourceReceipt:a.sourceReceipt};}
  else hot.reason='Aggregate scope, receipt, row uniqueness or sum does not match; missing is not zero';
 }
 const current=cat.jobs.filter(j=>visible.has(j.id));
 return {schema:1,generatedAt:now,day,timezone:cfg.timezone,revision:cat.revision,demo:cfg.demo,status:cat.revision?'DRAFT_REVIEW':'HOLD',counts,visibleCount:first.total,hotJobs:hot,studentCandidates:{state:'DRAFT_REVIEW',reason:'Part-time candidates are not verified student-fit; check age, hours, transport and eligibility',entries:current.filter(j=>j.type.toLowerCase()==='part-time').map(card)},newCandidates:{state:'DRAFT_REVIEW',reason:'First locally recorded is not first public publication; verify public release receipt before publishing',entries:current.filter(j=>localDay(j.firstListed,cfg.timezone)===day).map(card)},note:'Private drafts only; clicks are not applications. Verify exact employer Apply path and destination before any authorized release.'};
}
export async function runAutomation({mode,cfg,data,receiptDir,now=new Date().toISOString(),aggregate=null}){
 if(!['refresh','report'].includes(mode))throw Error('Expected refresh or report');
 data=resolve(data);receiptDir=resolve(receiptDir);await mkdir(receiptDir,{recursive:true});
 const lock=resolve(receiptDir,'automation.lock');let handle;try{handle=await open(lock,'wx',0o600)}catch(e){if(e.code==='EEXIST')throw Error('Automation already active; verify owner before retry');throw e}
 const runId=now.replace(/[^0-9]/g,'')+'-'+randomUUID();let receipt={runId,mode,startedAt:now,status:'HOLD',revision:null};
 try{
  if(mode==='refresh'){
   if(cfg.demo)throw Error('Use fictional demo seed, never auto-import a demo config');
   if(!cfg.sources.length)throw Error('No reviewed sources configured');
   const batches=await loadBatches(cfg); // all reads before any write
   const before=await readCatalog(data);requireCurrentClock(before,now);
   if(before.revision){const file=resolve(receiptDir,runId+'-before.json');const rev=await backup(data,file);const bytes=await readFile(file);const captured=JSON.parse(bytes);if(rev!==before.revision||captured.revision!==before.revision)throw Error('Before-image changed during backup; retry only after verifying writer');receipt.backup={revision:rev,file:runId+'-before.json',sha256:createHash('sha256').update(bytes).digest('hex'),restoreTested:false};}
   const result=await writeImport(data,batches,now,before.revision);const observed=await readCatalog(data);if(observed.revision!==result.catalog.revision||JSON.stringify(observed)!==JSON.stringify(result.catalog))throw Error('Catalog readback mismatch; investigate before retry');receipt={...receipt,status:result.changed?'COMMITTED':'NO_CHANGE',revision:observed.revision,changed:result.changed,sourceCount:batches.length,publicDelivery:'UNVERIFIED'};
  }else{const cat=await readCatalog(data);receipt={...receipt,status:cat.revision?'DRAFT_REVIEW':'HOLD',revision:cat.revision,report:dailyReport(cat,cfg,now,aggregate)};}
 }catch(e){receipt={...receipt,status:'HOLD',reason:e.message};}
 finally{try{const output=await open(resolve(receiptDir,runId+'.json'),'wx',0o600);try{await output.writeFile(JSON.stringify({...receipt,finishedAt:new Date().toISOString()},null,2)+'\n');await output.sync()}finally{await output.close()}}finally{await handle.close();await unlink(lock);}}
 return receipt;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const cfg=await config(),mode=process.argv[2];let aggregate=null;if(mode==='report'&&process.env.BOARD_ANALYTICS){try{aggregate=JSON.parse(await readFile(process.env.BOARD_ANALYTICS,'utf8'))}catch{aggregate={invalid:true}}}const r=await runAutomation({mode,cfg,data:process.env.BOARD_DATA??'data/catalog.json',receiptDir:process.env.BOARD_RECEIPTS??'data/receipts',aggregate});console.log(JSON.stringify({runId:r.runId,status:r.status,revision:r.revision,reason:r.reason}));if(r.status==='HOLD')process.exitCode=1}catch(e){console.error('HOLD: '+e.message);process.exitCode=1}}
