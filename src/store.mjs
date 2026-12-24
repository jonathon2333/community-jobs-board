import {readFile,mkdir,open,rename,unlink,copyFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {empty,loadConfig,merge} from './model.mjs';
export async function config(path=process.env.BOARD_CONFIG??'config/board.example.json'){
 return loadConfig(JSON.parse(await readFile(path,'utf8')));
}
export async function readCatalog(path){
 try{const x=JSON.parse(await readFile(path,'utf8'));if(x.schema!==1||!Array.isArray(x.jobs)||!Number.isSafeInteger(x.revision))throw Error('Corrupt store');return x}
 catch(e){if(e.code==='ENOENT')return empty();throw e}
}
export async function writeImport(path,batches,now,expectedRevision=null){
 path=resolve(path);await mkdir(dirname(path),{recursive:true});
 const lock=path+'.lock';let handle;try{handle=await open(lock,'wx',0o600)}catch(e){if(e.code==='EEXIST')throw Error('Writer lock present; investigate before retrying');throw e}
 const temp=path+'.tmp-'+process.pid;
 try{
  const old=await readCatalog(path);if(expectedRevision!==null&&old.revision!==expectedRevision)throw Error('Catalog revision changed since before-image; hold');const next=merge(old,batches,now);
  if(!next.changed)return next;
  if(old.revision>0)await copyFile(path,path+'.previous');
  const dst=await open(temp,'wx',0o600);try{await dst.writeFile(JSON.stringify(next.catalog,null,2)+'\n');await dst.sync()}finally{await dst.close()}
  await rename(temp,path);return next;
 }finally{await unlink(temp).catch(e=>{if(e.code!=='ENOENT')throw e});await handle.close();await unlink(lock)}
}
export async function backup(path,dest){const x=await readCatalog(path);if(!x.revision)throw Error('No committed catalog to back up');await copyFile(path,dest,1);return x.revision}
