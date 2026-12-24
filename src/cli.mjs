import {readFile} from 'node:fs/promises';
import {config,readCatalog,writeImport,backup} from './store.mjs';
import {loadBatches} from './adapters.mjs';
const path=process.env.BOARD_DATA??'data/catalog.json';
const cmd=process.argv[2],now=new Date().toISOString();
try{
 const c=await config();
 if(cmd==='demo'){
  if(!c.demo)throw Error('Demo seed requires demo:true');
  if((await readCatalog(path)).revision)throw Error('Catalog exists; demo never overwrites it');
  const records=JSON.parse(await readFile('examples/jobs.json','utf8')).map(x=>({...x,checkedAt:now}));
  if(c.sources.length!==1||c.sources[0].id!=='example-employers')throw Error('Use the fictional example configuration');
  console.log(await writeImport(path,[{source:c.sources[0],records}],now).then(x=>({changed:x.changed,revision:x.catalog.revision})));
 }else if(cmd==='import'){
  if(c.demo)throw Error('Use npm run demo for the fictional board');
  const batches=await loadBatches(c);console.log(await writeImport(path,batches,now).then(x=>({changed:x.changed,revision:x.catalog.revision})));
 }else if(cmd==='backup'){
  if(!process.argv[3])throw Error('Specify backup filename');
  console.log({backedUpRevision:await backup(path,process.argv[3])});
 }else throw Error('Use demo, import, or backup');
}catch(e){console.error('HOLD: '+e.message);process.exitCode=1}
