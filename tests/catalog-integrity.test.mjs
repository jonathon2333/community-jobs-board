import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {app} from '../src/server.mjs';
import {readCatalog,writeImport,backup} from '../src/store.mjs';
import {loadConfig,empty,merge,publicJob,instant} from '../src/model.mjs';
import {runAutomation} from '../src/automation.mjs';
const now='2026-12-27T12:00:00Z';
const cfg=loadConfig({name:'Fixture',tagline:'Test',region:'Imaginary',accent:'#123456',timezone:'America/Los_Angeles',staleDays:14,pageSize:10,demo:true,sources:[{id:'fixture',label:'Fictional',adapter:'json-file',file:'unused'}]});
const source=cfg.sources[0], raw={externalId:'one',title:'Fictional Assistant',employer:'Example Co',location:'Example',category:'Example',type:'Part-time',workMode:'On-site',pay:'',url:'https://example.invalid/one',checkedAt:now,status:'open',description:''};
const batch=records=>[{source,records}];
const good=merge(empty(),batch([raw]),now).catalog;
async function isolated(fn){const d=await mkdtemp(join(tmpdir(),'catalog-integrity-'));try{await fn(d,join(d,'catalog.json'))}finally{await rm(d,{recursive:true,force:true})}}
async function serve(file,fn){const srv=app({cfg,data:file,clock:()=>now});await new Promise(r=>srv.listen(0,'127.0.0.1',r));try{await fn('http://127.0.0.1:'+srv.address().port)}finally{await new Promise(r=>srv.close(r))}}
test('on-disk malformed status, timestamps, URL and unexpected field return 503, not listings or health',async()=>isolated(async(d,file)=>serve(file,async(host)=>{
 const cases=[{status:'unverified'},{checkedAt:'unknown'},{privateNote:'fictional-private-marker'},{url:'javascript:bad()'},{checkedAt:'2026-12-28T12:00:00.000Z'},{firstListed:null},{id:'wrong:one'},{closeAt:'2026-02-30T00:00:00.000Z'}];
 for(const patch of cases){const cat=structuredClone(good);Object.assign(cat.jobs[0],patch);await writeFile(file,JSON.stringify(cat));for(const path of ['/health','/api/jobs','/api/jobs/fixture%3Aone']){const r=await fetch(host+path);assert.equal(r.status,503,JSON.stringify(patch)+' '+path);assert.deepEqual(await r.json(),{error:'Board temporarily unavailable'})}}
})));
test('duplicate persisted job IDs must not be silently deduped',async()=>isolated(async(d,file)=>{const cat=structuredClone(good);cat.jobs.push({...cat.jobs[0]});await writeFile(file,JSON.stringify(cat));await assert.rejects(readCatalog(file),/Corrupt store/)}));
test('invalid revision and unexpected top-level fields cannot yield healthy catalog',async()=>isolated(async(d,file)=>{for(const cat of [{...good,revision:-1},{...good,revision:0},{...good,privateField:'fictional'},{...good,updatedAt:'2026-02-30T12:00:00Z'}]){await writeFile(file,JSON.stringify(cat));await assert.rejects(readCatalog(file),/Corrupt store/)}}));
test('invalid saved snapshot blocks backup, import and private report without changing bytes',async()=>isolated(async(d,file)=>{const cat=structuredClone(good);cat.jobs[0].status='unknown';await writeFile(file,JSON.stringify(cat));const old=await readFile(file);const copy=join(d,'backup.json');await assert.rejects(backup(file,copy),/Corrupt store/);await assert.rejects(stat(copy),{code:'ENOENT'});await assert.rejects(writeImport(file,batch([raw]),now),/Corrupt store/);const r=await runAutomation({mode:'report',cfg,data:file,receiptDir:join(d,'receipts'),now});assert.equal(r.status,'HOLD');assert.equal(r.report,undefined);assert.deepEqual(await readFile(file),old)}));
test('explicit projection does not expose unknown fields even on direct object',()=>{const j=publicJob({...good.jobs[0],privateNote:'fictional-private-marker'},cfg);assert.equal(j.privateNote,undefined);assert.equal(j.sourceId,undefined);assert.equal(j.externalId,undefined);assert.equal(j.id,'fixture:one');assert.equal(j.demo,true)});
test('impossible dates reject without normalization; valid leap/offset preserved',()=>{for(const t of ['2026-02-29T12:00:00Z','2026-04-31T12:00:00Z','2026-12-27T24:00:00Z','2026-00-10T12:00:00Z'])assert.throws(()=>instant(t,'date'),/Invalid/);assert.equal(instant('2028-02-29T12:00:00-08:00','date'),'2028-02-29T20:00:00.000Z')});
test('clock regression cannot commit invalid snapshot retaining a newer observation',async()=>isolated(async(d,file)=>{await writeImport(file,batch([raw]),now);const old=await readFile(file);const earlier='2026-12-26T12:00:00Z';await assert.rejects(writeImport(file,batch([{...raw,externalId:'two',url:'https://example.invalid/two',checkedAt:earlier}]),earlier),/Clock precedes committed catalog/);assert.deepEqual(await readFile(file),old)}));
test('valid old snapshot and isolated backup retain exact values and HTTP output',async()=>isolated(async(d,file)=>{await writeFile(file,JSON.stringify(good));const copy=join(d,'old-backup.json');assert.equal(await backup(file,copy),1);assert.deepEqual(await readCatalog(copy),good);await serve(copy,async(host)=>{const resp=await fetch(host+'/api/jobs');assert.equal(resp.status,200);const x=await resp.json();assert.equal(x.total,1);assert.deepEqual(x.jobs,[publicJob(good.jobs[0],cfg)]);assert.equal((await fetch(host+'/health')).status,200)})}));
