import assert from 'node:assert/strict';
const t = v => typeof v==='string' && v.trim().length>0;
function instant(v) {
  if (!t(v)||!/(?:Z|[+-]\d\d:\d\d)$/.test(v)) return NaN;
  return Date.parse(v);
}
const actors=x=>t(x.expectedActor)&&x.nativeActor===x.expectedActor;
function retain(x) {
 if (!actors(x)||x.ownerSession!==true) return 'HOLD_ACTOR';
 if (!t(x.itemId)||x.sourceVerified!==true||x.coverageVerified!==true) return 'HOLD_UNKNOWN';
 if (!['dated-job','evergreen','unrelated'].includes(x.classification)||typeof x.pinned!=='boolean') return 'HOLD_UNKNOWN';
 if (x.pinned||x.classification!=='dated-job') return 'KEEP';
 const posted=instant(x.postedAt),now=instant(x.now);
 if (!Number.isFinite(posted)||!Number.isFinite(now)||posted>now) return 'HOLD_UNKNOWN';
 if (now-posted<=7*864e5) return 'KEEP';
 if (x.priorPending) return 'HOLD_VERIFY';
 if (x.authorized!==true||!((x.platform==='facebook'&&x.action==='archive')||(x.platform==='tiktok'&&x.action==='only-you'))) return 'HOLD_ACTION';
 return 'REVERSIBLE_CANDIDATE';
}
function retained(x) {
 if (!actors(x)||!t(x.exactItemId)||x.nativeExact!==true||x.nativeOwnerOnly!==true) return 'HOLD_VERIFY';
 return x.publicAbsent === true ? 'VERIFIED_PRIVATE' : 'PRIVATE_PUBLIC_UNVERIFIED';
}
function delivery(x) {
 if (x.nativeExact===true&&actors(x)&&t(x.editionId)&&t(x.nativePostId)&&x.approvedAsset===true&&x.approvedCaption===true&&x.formatVerified===true) return 'LIVE';
 if (x.pending||x.providerAccepted||x.nativeExact) return 'HOLD_VERIFY';
 if (!actors(x)||!t(x.editionId)||x.authorized!==true||x.approvedAsset!==true||x.approvedCaption!==true||x.formatVerified!==true||x.sourceCurrent!==true) return 'HOLD_PRECHECK';
 return x.absenceVerified===true?'MISSING_QUALIFIED':'HOLD_VERIFY';
}
const x={expectedActor:'fictional-brand',nativeActor:'fictional-brand',ownerSession:true,itemId:'fixture-1',sourceVerified:true,coverageVerified:true,classification:'dated-job',pinned:false,postedAt:'2026-01-01T00:00:00Z',now:'2026-01-08T00:00:01Z',authorized:true,platform:'facebook',action:'archive'};
const d={expectedActor:'fictional-brand',nativeActor:'fictional-brand',editionId:'fixture-edition',nativePostId:'fixture-post',authorized:true,approvedAsset:true,approvedCaption:true,formatVerified:true,sourceCurrent:true,absenceVerified:true};
const q={expectedActor:'fictional-brand',nativeActor:'fictional-brand',exactItemId:'fixture-1',nativeExact:true,nativeOwnerOnly:true,publicAbsent:true};
const cases=[
 ['strict boundary','KEEP',retain({...x,now:'2026-01-08T00:00:00Z'})],['one second over','REVERSIBLE_CANDIDATE',retain(x)],['wrong actor','HOLD_ACTOR',retain({...x,nativeActor:'personal'})],['public visitor','HOLD_ACTOR',retain({...x,ownerSession:false})],['unknown classification','HOLD_UNKNOWN',retain({...x,classification:'unknown'})],['missing classification','HOLD_UNKNOWN',retain({...x,classification:undefined})],['unverified evidence','HOLD_UNKNOWN',retain({...x,sourceVerified:false})],['incomplete coverage','HOLD_UNKNOWN',retain({...x,coverageVerified:false})],['pinned','KEEP',retain({...x,pinned:true})],['missing pin state','HOLD_UNKNOWN',retain({...x,pinned:undefined})],['evergreen','KEEP',retain({...x,classification:'evergreen'})],['unrelated','KEEP',retain({...x,classification:'unrelated'})],['invalid timestamp','HOLD_UNKNOWN',retain({...x,postedAt:'unknown'})],['no timezone','HOLD_UNKNOWN',retain({...x,postedAt:'2026-01-01T00:00:00'})],['future date','HOLD_UNKNOWN',retain({...x,postedAt:'2026-02-01T00:00:00Z'})],['no action authority','HOLD_ACTION',retain({...x,authorized:false})],['delete rejected','HOLD_ACTION',retain({...x,action:'delete'})],['wrong platform action','HOLD_ACTION',retain({...x,platform:'tiktok'})],['correct TikTok scope','REVERSIBLE_CANDIDATE',retain({...x,platform:'tiktok',action:'only-you'})],['prior pending','HOLD_VERIFY',retain({...x,priorPending:true})],
 ['native+public proof','VERIFIED_PRIVATE',retained(q)],['public absence alone','HOLD_VERIFY',retained({publicAbsent:true})],['wrong actor after-action','HOLD_VERIFY',retained({...q,nativeActor:'personal'})],['missing item after-action','HOLD_VERIFY',retained({...q,exactItemId:null})],['native private only','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicAbsent:undefined})],
 ['exact native live','LIVE',delivery({...d,nativeExact:true})],['provider only','HOLD_VERIFY',delivery({...d,providerAccepted:true})],['missing verified','MISSING_QUALIFIED',delivery(d)],['unknown absence','HOLD_VERIFY',delivery({...d,absenceVerified:false})],['format invalid','HOLD_PRECHECK',delivery({...d,formatVerified:false})],['wrong actor','HOLD_PRECHECK',delivery({...d,nativeActor:'personal'})],['stale source','HOLD_PRECHECK',delivery({...d,sourceCurrent:false})],['asset changed','HOLD_PRECHECK',delivery({...d,approvedAsset:false})],['native wrong actor','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeActor:'personal'})],['caption changed','HOLD_PRECHECK',delivery({...d,approvedCaption:false})],['no authority','HOLD_PRECHECK',delivery({...d,authorized:false})],['native without actor','HOLD_VERIFY',delivery({...d,nativeExact:true,expectedActor:undefined,nativeActor:undefined})],['native receipt ID missing','HOLD_VERIFY',delivery({...d,nativeExact:true,nativePostId:null})]
];
for(const [name,expected,actual] of cases) assert.equal(actual,expected,name);
const cold=JSON.parse(JSON.stringify(x));assert.equal(retain(cold),retain(x));assert.equal(retain({...cold,sourceVerified:false}),'HOLD_UNKNOWN');
console.log(`${cases.length}/${cases.length} fictional checks passed; two cold-context assertions; no platform action`);
