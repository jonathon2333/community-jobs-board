import {readFile,stat} from 'node:fs/promises';
const MAX_BYTES=5*1024*1024;
// Local explicit inputs only. Adapters normalize first-party, permitted feeds into the documented schema.
// No hidden scraping, network calls, credential storage, or public write endpoints.
export const adapters={
 'json-file':async(source)=>{
  const s=await stat(source.file);if(s.size>MAX_BYTES)throw Error('Input exceeds 5 MiB');
  const x=JSON.parse(await readFile(source.file,'utf8'));if(!Array.isArray(x)||x.length>10000)throw Error('Feed must contain at most 10,000 records');return x;
 }
};
export async function loadBatches(config,adapterMap=adapters){return Promise.all(config.sources.map(async source=>({source,records:await adapterMap[source.adapter](source)})))}
