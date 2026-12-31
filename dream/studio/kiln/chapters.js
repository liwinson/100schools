// Same-origin, release-pinned chapters only. The parent supplies a method to a
// trusted srcdoc. No message event, arbitrary path, guest HTML or member API.
const manifest=typeof __KILN_PAGES__==='undefined'?null:__KILN_PAGES__;
const readers=['Home','Wheel','Kiln','Ferry','Inspect'];
export const hasKiln=Boolean(manifest?.Home);
export async function loadEdition(key,signal,progress=()=>{}){
  if(!hasKiln||!Object.hasOwn(manifest,key))throw Error('Unknown edition');
  const [hash,size,...parts]=manifest[key];
  const data=new Uint8Array(size);
  let next=0,total=0;
  async function fetchPart(){
    while(next<parts.length){
      const i=next++;
      const r=await fetch('./kiln-'+parts[i]+'.bin',{signal,credentials:'omit',mode:'same-origin',redirect:'error',cache:'force-cache'});
      if(!r.ok)throw Error('Could not open part of '+key);
      const p=new Uint8Array(await r.arrayBuffer());
      if(p.length!==Math.min(262144,size-i*262144))throw Error('Incomplete page');
      data.set(p,i*262144);
      total+=p.length;progress(total,size);
    }
  }
  await Promise.all(Array.from({length:Math.min(6,parts.length)},fetchPart));
  const sum=await crypto.subtle.digest('SHA-256',data);
  if(Array.from(new Uint8Array(sum),b=>b.toString(16).padStart(2,'0')).join('')!==hash)throw Error('Page does not match this edition');
  return data;
}
export async function chapter(key,signal,progress){
  if(!readers.includes(key))throw Error('Unknown chapter');
  return loadEdition(key,signal,progress);
}
