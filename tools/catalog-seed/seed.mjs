import { readFile, open, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root=fileURLToPath(new URL('.',import.meta.url));
const args=process.argv.slice(2);
const apply=args.includes('--apply');
const baseIndex=args.indexOf('--base-url');
const base=(baseIndex>=0 ? args[baseIndex+1] : 'http://localhost:5170')?.replace(/\/$/,'');
if(!base) throw Error('Provide a base URL.');
const normalize=s=>String(s||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
const products=JSON.parse((await readFile(join(root,'catalog.json'),'utf8')).replace(/^\uFEFF/,''));
const categories=['Electronics','Fashion','Home & Living','Accessories'];
const renameCandidates=new Map([['Patched Name','Electronics'],['new cat','Fashion']]);

async function request(path,options={}){
  const r=await fetch(base+'/api'+path,{...options,signal:AbortSignal.timeout(30000)});
  if(!r.ok) throw Error(path.split('?')[0]+' returned HTTP '+r.status);
  return r.status===204?null:await r.json();
}
async function all(path){
  const rows=[];
  const seen=new Set();
  for(let page=1;;page++){
    const batch=await request(path+'?page.Page='+page+'&page.PageSize=100');
    if(!Array.isArray(batch)) throw Error(path+' did not return a list.');
    for(const row of batch){
      if(seen.has(row.id)) throw Error(path+' returned a repeated record; pagination could not be verified.');
      seen.add(row.id);
    }
    rows.push(...batch);
    if(batch.length<100)return rows;
  }
}
async function main(){
  const images=new Map();
  const names=new Set();
  for(const product of products){
    if(!categories.includes(product.category)||!(product.price>0)) throw Error('Invalid catalog entry.');
    const key=normalize(product.name);
    if(names.has(key))throw Error('Duplicate seed product: '+product.name);
    names.add(key);
    const id=product.photo.match(/(\d+)$/)?.[1];
    if(!id)throw Error('Invalid photo reference.');
    const bytes=await readFile(join(root,'images',id+'.jpg'));
    if(bytes[0]!==255||bytes[1]!==216||bytes.length<5000)throw Error('Invalid JPEG for '+product.name);
    images.set(key,{bytes,id});
  }
  // A complete read is required before any write, including inactive products.
  const existingCategories=await all('/Categories');
  const existingProducts=await all('/Items');
  const byCategory=new Map();
  for(const c of existingCategories){
    const key=normalize(c.name);
    if(byCategory.has(key))throw Error('Duplicate existing category name: '+c.name);
    byCategory.set(key,c);
  }
  const actions=[];
  const usedIds=new Set(existingProducts.map(p=>p.categoryId));
  for(const name of categories){
    if(byCategory.has(normalize(name)))continue;
    const candidate=[...renameCandidates].find(([old,target])=>target===name &&
      byCategory.has(normalize(old)) && !usedIds.has(byCategory.get(normalize(old)).id));
    if(candidate){
      const old=byCategory.get(normalize(candidate[0]));
      actions.push({type:'rename',id:old.id,name,oldName:old.name,notes:old.notes});
      byCategory.delete(normalize(candidate[0]));
      byCategory.set(normalize(name),{...old,name});
    } else {
      actions.push({type:'category',name});
      byCategory.set(normalize(name),{id:null,name});
    }
  }
  const present=new Set(existingProducts.map(p=>normalize(p.name)));
  for(const product of products){
    if(present.has(normalize(product.name)))continue;
    actions.push({type:'product',product});
  }
  for(const a of actions) console.log(a.type==='product'?'Create product: '+a.product.name:
    a.type==='rename'?'Rename empty category: '+a.oldName+' → '+a.name:'Create category: '+a.name);
  console.log('Planned writes:',actions.length,'| Existing products:',existingProducts.length);
  if(!apply){console.log('Dry run only. Use --apply to write this plan.');return;}
  const actual=new Map(existingCategories.map(c=>[normalize(c.name),c]));
  for(const a of actions){
    if(a.type==='rename'){
      const updated=await request('/Categories',{method:'PUT',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id:a.id,name:a.name,notes:a.notes??null})});
      actual.delete(normalize(a.oldName));actual.set(normalize(a.name),updated);
    }else if(a.type==='category'){
      const created=await request('/Categories?category='+encodeURIComponent(a.name),{method:'POST'});
      actual.set(normalize(a.name),created);
    }else{
      const p=a.product, category=actual.get(normalize(p.category));
      if(!category?.id)throw Error('Missing category for '+p.name);
      const {bytes,id}=images.get(normalize(p.name));
      const form=new FormData();
      for(const [k,v] of Object.entries({Name:p.name,Price:p.price.toFixed(2),Notes:p.notes,CategoryId:String(category.id),isActive:'true'}))form.append(k,v);
      form.append('Image',new Blob([bytes],{type:'image/jpeg'}),id+'.jpg');
      const created=await request('/Items',{method:'POST',body:form});
      const saved=await request('/Items/'+created.id);
      if(saved.categoryId!==category.id||!saved.isActive||!saved.image)throw Error('Verification failed for '+p.name);
      console.log('Verified:',p.name);
    }
  }
  const finalCategories=await all('/Categories');
  const finalProducts=await all('/Items');
  console.log('Verified totals:',finalCategories.length,'categories,',finalProducts.length,'products.');
}
let lock;
const lockPath=join(root,'.seed.lock');
try{
  if(apply)lock=await open(lockPath,'wx');
  await main();
}catch(e){console.error('Seed stopped:',e.message);process.exitCode=1;}
finally{if(lock){await lock.close();await unlink(lockPath);}}
