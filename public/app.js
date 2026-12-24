const $=s=>document.querySelector(s),form=$('#filters'),cards=$('#cards');
let cfg,page=1,latest=0;
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n}
function optionList(id,values){const select=$('#'+id),current=select.value,all=select.options[0];select.replaceChildren(all,...values.map(x=>new Option(x,x)));select.value=values.includes(current)?current:''}
function date(s){return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:cfg.timezone}).format(new Date(s))}
function card(j){
 const a=el('article',undefined,'card');a.append(el('h3',j.title),el('p',j.employer,'employer'));
 const chips=el('div',undefined,'chips');for(const x of [j.location,j.type,j.workMode,j.category])chips.append(el('span',x,'chip'));a.append(chips);
 if(j.pay)a.append(el('p',j.pay,'pay'));a.append(el('p',j.description));
 a.append(el('p','Checked '+date(j.checkedAt)+' · '+j.source,'verified'));
 if(j.demo)a.append(el('p','Fictional example — apply disabled','demo-label'));
 else {const u=new URL(j.url);if(u.protocol==='https:'&&!u.username&&!u.password){const link=el('a','Apply on employer site');link.href=u.href;link.rel='noopener noreferrer';a.append(link)}}
 return a;
}
async function load(){
 const v=++latest;$('#count').textContent='Loading…';const p=new URLSearchParams(new FormData(form));p.set('page',page);
 try{
  const r=await fetch('/api/jobs?'+p);if(!r.ok)throw Error('unavailable');
  const x=await r.json();if(v!==latest)return;
  for(const [id,key] of [['location','locations'],['category','categories'],['type','types']])optionList(id,x.facets[key]);
  $('#count').textContent=x.total+' matching '+(x.total===1?'job':'jobs');
  cards.replaceChildren(...x.jobs.map(card));if(!x.jobs.length)cards.append(el('p','No currently verified jobs match these filters. Try broadening your search.','empty'));
  const pages=Math.max(1,Math.ceil(x.total/x.pageSize));$('#pagination').hidden=pages<=1;$('#page-label').textContent='Page '+page+' of '+pages;$('#prev').disabled=page<=1;$('#next').disabled=page>=pages;
  $('#updated').textContent=x.updatedAt?'Catalog updated '+date(x.updatedAt):'No catalog has been imported yet.';
 }catch{if(v!==latest)return;$('#count').textContent='Board unavailable';cards.replaceChildren(el('p','Listings could not be loaded. Please try again later.','empty'));$('#pagination').hidden=true;$('#updated').textContent=''}
}
form.addEventListener('submit',e=>{e.preventDefault();page=1;load()});
form.addEventListener('change',()=>{page=1;load()});
$('#prev').addEventListener('click',()=>{if(page>1){page--;load()}});$('#next').addEventListener('click',()=>{page++;load()});
try {const r=await fetch('/api/config');if(!r.ok)throw Error();cfg=await r.json();document.title=cfg.name;$('#brand-name').textContent=cfg.name;$('#region').textContent=cfg.region;$('#tagline').textContent=cfg.tagline;$('#demo').hidden=!cfg.demo;document.documentElement.style.setProperty('--accent',cfg.accent);await load()}catch{$('#count').textContent='Board unavailable';cards.replaceChildren(el('p','Configuration unavailable. Please try again later.','empty'))}
