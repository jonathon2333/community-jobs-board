import assert from 'node:assert/strict';
const t = v => typeof v === 'string' && v.trim().length > 0;
const same = (expected, observed) => t(expected) && expected === observed;
const digest = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);

// Explicit ISO date-time only. Verify wall-clock calendar fields before Date.parse,
// which can silently roll an impossible date forward. Elapsed time, not calendar days.
function instant(v) {
  if (!t(v)) return NaN;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(v);
  if (!m) return NaN;
  const [,ys,ms,ds,hs,mins,ss,zone] = m;
  const [y,mo,day,h,min,sec] = [ys,ms,ds,hs,mins,ss].map(Number);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = [31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if (mo<1 || mo>12 || day<1 || day>days[mo-1] || h>23 || min>59 || sec>59) return NaN;
  if (zone !== 'Z' && (Number(zone.slice(1,3))>23 || Number(zone.slice(4,6))>59)) return NaN;
  return Date.parse(v);
}
const actors=x=>same(x.expectedActor,x.nativeActor)&&same(x.expectedAccountId,x.nativeAccountId);
const platform=x=>['facebook','tiktok'].includes(x.platform)&&same(x.platform,x.nativePlatform);
const editionScope=x=>same(x.editionId,x.nativeEditionId)&&same(x.occurrenceId,x.nativeOccurrenceId);
function retain(x) {
  if (!actors(x)||!platform(x)||x.ownerSession!==true) return 'HOLD_ACTOR';
  if (!same(x.itemId,x.nativeItemId)||x.sourceVerified!==true||x.coverageVerified!==true) return 'HOLD_UNKNOWN';
  if (!['dated-job','evergreen','unrelated'].includes(x.classification)||typeof x.pinned!=='boolean') return 'HOLD_UNKNOWN';
  if (x.pinned||x.classification!=='dated-job') return 'KEEP';
  const posted=instant(x.postedAt),now=instant(x.now);
  if (!Number.isFinite(posted)||!Number.isFinite(now)||posted>now) return 'HOLD_UNKNOWN';
  if (now-posted<=7*864e5) return 'KEEP';
  if (x.priorPending!==false) return 'HOLD_VERIFY';
  if (x.authorized!==true||!((x.platform==='facebook'&&x.action==='archive')||(x.platform==='tiktok'&&x.action==='only-you'))) return 'HOLD_ACTION';
  return 'REVERSIBLE_CANDIDATE';
}
function retained(x) {
  if (!actors(x)||!platform(x)||!same(x.itemId,x.nativeItemId)||x.nativeExact!==true||x.nativeOwnerOnly!==true) return 'HOLD_VERIFY';
  return x.publicAbsent === true && same(x.itemId,x.publicItemId) && same(x.platform,x.publicPlatform) && same(x.expectedAccountId,x.publicAccountId) ? 'VERIFIED_PRIVATE' : 'PRIVATE_PUBLIC_UNVERIFIED';
}
function delivery(x) {
  const exactAsset = digest(x.expectedAssetDigest)&&same(x.expectedAssetDigest,x.nativeAssetDigest);
  const exactCaption = digest(x.expectedCaptionDigest)&&same(x.expectedCaptionDigest,x.nativeCaptionDigest);
  const basics = actors(x)&&platform(x)&&editionScope(x)&&x.approvedAsset===true&&x.approvedCaption===true&&x.formatVerified===true;
  if (x.nativeExact===true&&basics&&t(x.nativePostId)&&exactAsset&&exactCaption) return 'LIVE';
  if (x.pending!==false||x.providerAccepted!==false||x.nativeExact!==false) return 'HOLD_VERIFY';
  if (!basics||x.authorized!==true||x.sourceCurrent!==true||!digest(x.expectedAssetDigest)||!digest(x.expectedCaptionDigest)) return 'HOLD_PRECHECK';
  return x.absenceVerified===true?'MISSING_QUALIFIED':'HOLD_VERIFY';
}
const x={expectedActor:'fictional-brand',nativeActor:'fictional-brand',expectedAccountId:'fictional-account-1',nativeAccountId:'fictional-account-1',ownerSession:true,itemId:'fixture-1',nativeItemId:'fixture-1',priorPending:false,sourceVerified:true,coverageVerified:true,classification:'dated-job',pinned:false,postedAt:'2026-01-01T00:00:00Z',now:'2026-01-08T00:00:01Z',authorized:true,platform:'facebook',nativePlatform:'facebook',action:'archive'};
const d={expectedActor:'fictional-brand',nativeActor:'fictional-brand',expectedAccountId:'fictional-account-1',nativeAccountId:'fictional-account-1',platform:'facebook',nativePlatform:'facebook',editionId:'fixture-edition',nativeEditionId:'fixture-edition',occurrenceId:'fictional-occurrence-1',nativeOccurrenceId:'fictional-occurrence-1',expectedAssetDigest:'a'.repeat(64),nativeAssetDigest:'a'.repeat(64),expectedCaptionDigest:'b'.repeat(64),nativeCaptionDigest:'b'.repeat(64),pending:false,providerAccepted:false,nativeExact:false,nativePostId:'fixture-post',authorized:true,approvedAsset:true,approvedCaption:true,formatVerified:true,sourceCurrent:true,absenceVerified:true};
const q={expectedActor:'fictional-brand',nativeActor:'fictional-brand',expectedAccountId:'fictional-account-1',nativeAccountId:'fictional-account-1',platform:'facebook',nativePlatform:'facebook',itemId:'fixture-1',nativeItemId:'fixture-1',nativeExact:true,nativeOwnerOnly:true,publicAbsent:true,publicItemId:'fixture-1',publicPlatform:'facebook',publicAccountId:'fictional-account-1'};
const cases=[
 ['strict boundary','KEEP',retain({...x,now:'2026-01-08T00:00:00Z'})],['one second over','REVERSIBLE_CANDIDATE',retain(x)],['wrong actor','HOLD_ACTOR',retain({...x,nativeActor:'personal'})],['public visitor','HOLD_ACTOR',retain({...x,ownerSession:false})],['unknown classification','HOLD_UNKNOWN',retain({...x,classification:'unknown'})],['missing classification','HOLD_UNKNOWN',retain({...x,classification:undefined})],['unverified evidence','HOLD_UNKNOWN',retain({...x,sourceVerified:false})],['incomplete coverage','HOLD_UNKNOWN',retain({...x,coverageVerified:false})],['pinned','KEEP',retain({...x,pinned:true})],['missing pin state','HOLD_UNKNOWN',retain({...x,pinned:undefined})],['evergreen','KEEP',retain({...x,classification:'evergreen'})],['unrelated','KEEP',retain({...x,classification:'unrelated'})],['invalid timestamp','HOLD_UNKNOWN',retain({...x,postedAt:'unknown'})],['no timezone','HOLD_UNKNOWN',retain({...x,postedAt:'2026-01-01T00:00:00'})],['future date','HOLD_UNKNOWN',retain({...x,postedAt:'2026-02-01T00:00:00Z'})],['no action authority','HOLD_ACTION',retain({...x,authorized:false})],['delete rejected','HOLD_ACTION',retain({...x,action:'delete'})],['wrong platform action','HOLD_ACTION',retain({...x,platform:'tiktok',nativePlatform:'tiktok'})],['correct TikTok scope','REVERSIBLE_CANDIDATE',retain({...x,platform:'tiktok',nativePlatform:'tiktok',action:'only-you'})],['prior pending','HOLD_VERIFY',retain({...x,priorPending:true})],
 ['native+public proof','VERIFIED_PRIVATE',retained(q)],['public absence alone','HOLD_VERIFY',retained({publicAbsent:true})],['wrong actor after-action','HOLD_VERIFY',retained({...q,nativeActor:'personal'})],['missing item after-action','HOLD_VERIFY',retained({...q,itemId:null})],['native private only','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicAbsent:undefined})],
 ['exact native live','LIVE',delivery({...d,nativeExact:true})],['provider only','HOLD_VERIFY',delivery({...d,providerAccepted:true})],['missing verified','MISSING_QUALIFIED',delivery(d)],['unknown absence','HOLD_VERIFY',delivery({...d,absenceVerified:false})],['format invalid','HOLD_PRECHECK',delivery({...d,formatVerified:false})],['wrong actor','HOLD_PRECHECK',delivery({...d,nativeActor:'personal'})],['stale source','HOLD_PRECHECK',delivery({...d,sourceCurrent:false})],['asset changed','HOLD_PRECHECK',delivery({...d,approvedAsset:false})],['native wrong actor','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeActor:'personal'})],['caption changed','HOLD_PRECHECK',delivery({...d,approvedCaption:false})],['no authority','HOLD_PRECHECK',delivery({...d,authorized:false})],['native without actor','HOLD_VERIFY',delivery({...d,nativeExact:true,expectedActor:undefined,nativeActor:undefined})],['native receipt ID missing','HOLD_VERIFY',delivery({...d,nativeExact:true,nativePostId:null})],
 // Independent audit regressions and positive time controls.
 ['impossible Feb 30','HOLD_UNKNOWN',retain({...x,postedAt:'2027-02-30T12:00:00Z',now:'2027-03-10T12:00:00Z'})],
 ['unknown prior pending','HOLD_VERIFY',retain({...x,priorPending:undefined})],
 ['same actor cross-platform receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativePlatform:'tiktok'})],
 ['different item after-action','HOLD_VERIFY',retained({...q,nativeItemId:'fixture-2'})],
 ['valid leap day','REVERSIBLE_CANDIDATE',retain({...x,postedAt:'2028-02-29T12:00:00Z',now:'2028-03-08T12:00:00Z'})],
 ['Pacific spring-forward 167h','KEEP',retain({...x,postedAt:'2027-03-07T12:00:00-08:00',now:'2027-03-14T12:00:00-07:00'})],
 ['same actor label wrong account','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeAccountId:'fictional-account-2'})],
 ['missing immutable account evidence','HOLD_ACTOR',retain({...x,nativeAccountId:undefined})],
 ['wrong edition receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeEditionId:'another-edition'})],
 ['wrong occurrence receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeOccurrenceId:'another-occurrence'})],
 ['wrong asset receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeAssetDigest:'c'.repeat(64)})],
 ['wrong caption receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativeCaptionDigest:'c'.repeat(64)})],
 ['unknown pending publication','HOLD_VERIFY',delivery({...d,pending:undefined})],
 ['unknown accepted publication','HOLD_VERIFY',delivery({...d,providerAccepted:undefined})],
 ['unknown native publication state','HOLD_VERIFY',delivery({...d,nativeExact:undefined})],
 ['wrong native item pre-action','HOLD_UNKNOWN',retain({...x,nativeItemId:'fixture-2'})],
 ['wrong platform after-action','HOLD_VERIFY',retained({...q,nativePlatform:'tiktok'})],
 ['missing platform receipt','HOLD_VERIFY',delivery({...d,nativeExact:true,nativePlatform:undefined})],
 ['non-leap Feb 29','HOLD_UNKNOWN',retain({...x,postedAt:'2027-02-29T12:00:00Z',now:'2027-03-10T12:00:00Z'})],
 ['invalid month day','HOLD_UNKNOWN',retain({...x,postedAt:'2026-04-31T00:00:00Z',now:'2026-05-10T00:00:00Z'})],
 ['invalid zone','HOLD_UNKNOWN',retain({...x,postedAt:'2026-01-01T00:00:00+24:00'})],
 ['invalid time 24:00','HOLD_UNKNOWN',retain({...x,postedAt:'2026-01-01T24:00:00Z'})],
 ['invalid now calendar','HOLD_UNKNOWN',retain({...x,now:'2026-02-30T12:00:00Z'})],
 ['explicit equal elapsed offset boundary','KEEP',retain({...x,postedAt:'2027-01-01T00:00:00-08:00',now:'2027-01-08T08:00:00Z'})],
 ['valid fractional timestamp','REVERSIBLE_CANDIDATE',retain({...x,postedAt:'2026-01-01T00:00:00.001Z',now:'2026-01-08T00:00:00.002Z'})],
 ['wrong public item','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicItemId:'fixture-2'})],
 ['wrong public platform','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicPlatform:'tiktok'})],
 ['wrong public account','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicAccountId:'fictional-account-2'})],
 ['missing public scope','PRIVATE_PUBLIC_UNVERIFIED',retained({...q,publicItemId:undefined})]
];
for(const [name,expected,actual] of cases) assert.equal(actual,expected,name);
const cold=JSON.parse(JSON.stringify(x));assert.equal(retain(cold),retain(x));assert.equal(retain({...cold,sourceVerified:false}),'HOLD_UNKNOWN');
console.log(`${cases.length}/${cases.length} fictional checks passed; two cold-context assertions; no platform action`);
