import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root=fileURLToPath(new URL('.',import.meta.url));
const products=JSON.parse((await readFile(join(root,'catalog.json'),'utf8')).replace(/^\uFEFF/,''));
await mkdir(join(root,'images'),{recursive:true});
let cursor=0, failures=0;
async function worker(){
  while(cursor<products.length){
    const p=products[cursor++];
    const id=p.photo.match(/(\d+)$/)[1];
    const url='https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w=900';
    try {
      let response;
      for(let attempt=0;attempt<3;attempt++){
        try { response=await fetch(url,{signal:AbortSignal.timeout(120000)}); if(response.ok) break; }
        catch(e){if(attempt===2)throw e;}
        await new Promise(r=>setTimeout(r,1500));
      }
      if(!response?.ok) throw Error('HTTP '+response?.status);
      const bytes=Buffer.from(await response.arrayBuffer());
      if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes.length<5000) throw Error('Not a JPEG photograph');
      await writeFile(join(root,'images',id+'.jpg'),bytes);
      console.log('Downloaded',p.name,bytes.length);
    } catch(e){ failures++; console.error('Failed',p.name,e.message); }
  }
}
await Promise.all(Array.from({length:3},worker));
if(failures) process.exitCode=1;
