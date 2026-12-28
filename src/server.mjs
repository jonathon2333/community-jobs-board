import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {config,readCatalog} from './store.mjs';
import {browse,detail,requireCurrentClock} from './model.mjs';
const publicDir=new URL('../public/',import.meta.url);
const files=new Map([['/','index.html'],['/styles.css','styles.css'],['/app.js','app.js']]);
const mime={'index.html':'text/html; charset=utf-8','styles.css':'text/css; charset=utf-8','app.js':'text/javascript; charset=utf-8'};
export function app({cfg,data,clock=()=>new Date().toISOString()}){
 return createServer(async(req,res)=>{
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
  const send=(status,content,type='application/json; charset=utf-8')=>{res.writeHead(status,{'content-type':type});res.end(req.method==='HEAD'?undefined:(type.startsWith('application/json')?JSON.stringify(content):content))};
  try{
   if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return send(405,{error:'Read-only public board'})}
   const url=new URL(req.url,'http://localhost');
   if(files.has(url.pathname)){let f=files.get(url.pathname);return send(200,await readFile(new URL(f,publicDir)),mime[f])}
   if(url.pathname==='/robots.txt')return send(200,'User-agent: *\nDisallow: /\n','text/plain; charset=utf-8');
   if(url.pathname==='/api/config'){const {sources,...v}=cfg;return send(200,v)}
   if(url.pathname==='/health'){const catalog=await readCatalog(data);requireCurrentClock(catalog,clock());return send(200,{ok:true,revision:catalog.revision})}
   if(url.pathname==='/api/jobs'){const catalog=await readCatalog(data);return send(200,browse(catalog,cfg,Object.fromEntries(url.searchParams),clock()))}
   if(url.pathname.startsWith('/api/jobs/')){
    let id;try{id=decodeURIComponent(url.pathname.slice(10))}catch{return send(400,{error:'Malformed id'})}
    const catalog=await readCatalog(data),r=detail(catalog,cfg,id,clock());return send(r.status,r.job??{error:r.status===410?'Listing not available':'Not found'})
   }
   return send(404,{error:'Not found'});
  }catch(e){return send(503,{error:'Board temporarily unavailable'})}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const cfg=await config(),data=process.env.BOARD_DATA??'data/catalog.json';
 const host=process.env.HOST??'127.0.0.1',port=Number(process.env.PORT??3000);
 app({cfg,data}).listen(port,host,()=>console.log('Board listening at http://'+host+':'+port));
}
