const TEXT_LIMIT=4000;
export function cleanText(v,name,required=true,limit=TEXT_LIMIT){
 if(typeof v!=='string' || (required&&!v.trim()) || v.length>limit)throw Error('Invalid '+name);
 return v.trim();
}
export function instant(v,label){
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(v)||!Number.isFinite(Date.parse(v)))throw Error('Invalid '+label+'; explicit timezone required');
 return new Date(v).toISOString();
}
function sourceId(v){if(typeof v!=='string'||! /^[a-z0-9][a-z0-9_-]{0,63}$/.test(v))throw Error('Invalid source id');return v}
export function loadConfig(c){
 if(!c||typeof c!=='object')throw Error('Config missing');
 const name=cleanText(c.name,'name',true,100),tagline=cleanText(c.tagline,'tagline',true,150),region=cleanText(c.region,'region',true,100);
 if(typeof c.demo!=='boolean')throw Error('demo must be explicit');
 if(!/^#[0-9a-fA-F]{6}$/.test(c.accent))throw Error('Invalid accent color');
 if(!Number.isInteger(c.staleDays)||c.staleDays<1||c.staleDays>365||!Number.isInteger(c.pageSize)||c.pageSize<1||c.pageSize>100)throw Error('Invalid date/page rules');
 try{new Intl.DateTimeFormat('en',{timeZone:c.timezone}).format()}catch{throw Error('Invalid timezone')}
 if(!Array.isArray(c.sources))throw Error('sources must be an array');
 const used=new Set();const sources=c.sources.map(s=>{let id=sourceId(s.id);if(used.has(id))throw Error('Duplicate source id');used.add(id);if(s.adapter!=='json-file')throw Error('Unknown adapter');return {id,label:cleanText(s.label,'source label',true,100),adapter:s.adapter,file:cleanText(s.file,'source file',true,400)}});
 return {name,tagline,region,accent:c.accent,timezone:c.timezone,staleDays:c.staleDays,pageSize:c.pageSize,demo:c.demo,sources};
}
export function normalize(raw,source,now){
 if(!raw||typeof raw!=='object')throw Error('Invalid job');
 let externalId=cleanText(raw.externalId,'externalId',true,160);if(!/^[\w.:/-]+$/.test(externalId))throw Error('Unsafe externalId');
 let url;try{url=new URL(cleanText(raw.url,'url',true,2048))}catch{throw Error('Invalid apply URL')}
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Apply URL must be HTTPS without embedded credentials');
 const checkedAt=instant(raw.checkedAt,'checkedAt');if(Date.parse(checkedAt)>Date.parse(now))throw Error('Future check');
 const closeAt=raw.closeAt?instant(raw.closeAt,'closeAt'):null;
 if(!['open','closed','uncertain'].includes(raw.status))throw Error('Invalid status');
 if(!['On-site','Hybrid','Remote'].includes(raw.workMode))throw Error('Invalid workMode');
 const description=cleanText(raw.description??'','description',false);
 return {id:sourceId(source.id)+':'+externalId,sourceId:source.id,externalId,title:cleanText(raw.title,'title',true,160),employer:cleanText(raw.employer,'employer',true,160),location:cleanText(raw.location,'location',true,100),category:cleanText(raw.category,'category',true,100),type:cleanText(raw.type,'type',true,100),workMode:raw.workMode,pay:cleanText(raw.pay??'','pay',false,120),url:url.href,description,status:raw.status,checkedAt,closeAt};
}
export function empty(){return {schema:1,revision:0,updatedAt:null,jobs:[]}}
export function merge(previous,batches,now){
 if(previous.schema!==1||!Array.isArray(previous.jobs))throw Error('Invalid catalog');
 const map=new Map(previous.jobs.map(j=>[j.id,j])); const seen=new Set();let changed=0;
 // Validate all records before mutating persistent state; absent records never mean closed.
 for(const {source,records} of batches){
  if(!Array.isArray(records))throw Error('Feed must be an array');
  for(const raw of records){
   const next=normalize(raw,source,now);
   if(seen.has(next.id))throw Error('Duplicate in batch: '+next.id);seen.add(next.id);
   const old=map.get(next.id);
   if(old&&Date.parse(next.checkedAt)<Date.parse(old.checkedAt))throw Error('Stale observation: '+next.id);
   if(old&&next.checkedAt===old.checkedAt){
    const {firstListed,...oldCore}=old;if(JSON.stringify(oldCore)!==JSON.stringify(next))throw Error('Conflicting same-time observation: '+next.id);continue;
   }
   map.set(next.id,{...next,firstListed:old?.firstListed??now});changed++;
  }
 }
 return {catalog:changed?{schema:1,revision:previous.revision+1,updatedAt:now,jobs:[...map.values()]}:previous,changed};
}
export function availability(j,config,now){
 if(j.status==='closed')return 'closed';
 if(j.closeAt&&Date.parse(j.closeAt)<=Date.parse(now))return 'expired';
 if(j.status==='uncertain')return 'uncertain';
 if(Date.parse(now)-Date.parse(j.checkedAt)>config.staleDays*864e5)return 'stale';
 return 'open';
}
function filtered(catalog,config,now){
 const seen=new Set(),known=catalog.jobs
  .filter(j=>availability(j,config,now)==='open')
  .sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt)||a.id.localeCompare(b.id));
 // Identical canonical application URLs represent one visible listing; records are retained.
 return known.filter(j=>{if(seen.has(j.url))return false;seen.add(j.url);return true});
}
export function publicJob(j,config){
 const {sourceId,externalId,firstListed,status,...rest}=j;
 return {...rest,source:config.sources.find(s=>s.id===sourceId)?.label??sourceId,demo:config.demo};
}
export function browse(catalog,config,params,now){
 let results=filtered(catalog,config,now);
 const facets={locations:[...new Set(results.map(j=>j.location))].sort(),categories:[...new Set(results.map(j=>j.category))].sort(),types:[...new Set(results.map(j=>j.type))].sort()};
 const q=(params.q??'').trim().toLowerCase().slice(0,200);
 results=results.filter(j=>[j.title,j.employer,j.description,j.location,j.category].join(' ').toLowerCase().includes(q)&&['location','category','type','workMode'].every(k=>!params[k]||j[k]===params[k]));
 const page=Math.max(1,Number.isSafeInteger(+params.page)?+params.page:1);
 const offset=(page-1)*config.pageSize;
 return {demo:config.demo,total:results.length,page,pageSize:config.pageSize,revision:catalog.revision,updatedAt:catalog.updatedAt,facets,jobs:results.slice(offset,offset+config.pageSize).map(j=>publicJob(j,config))};
}
export function detail(catalog,config,id,now){
 const j=catalog.jobs.find(x=>x.id===id);if(!j)return {status:404};
 if(availability(j,config,now)!=='open')return {status:410};
 return {status:200,job:publicJob(j,config)};
}
