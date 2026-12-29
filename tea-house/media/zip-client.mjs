import {exportMeeting} from './index.mjs';

let busy=false;
const zh=document.documentElement.lang.startsWith('lzh');
const t=(a,b)=>zh?b:a;
async function get(loc) {
  const url=new URL(loc,location.origin);
  if(url.origin!==location.origin || !url.pathname.startsWith('/') || !loc)throw Error('Unexpected attachment URL');
  const r=await fetch(url,{credentials:'same-origin',redirect:'error',cache:'no-store'});
  if(!r.ok)throw Error('Archive unavailable');
  return r;
}
async function save(link,u) {
  const id=u.pathname.split('/').at(-3).replace(/[^a-z0-9_-]/gi,'_');
  const filename='tea-'+id+'.zip';
  let handle;
  if(window.showSaveFilePicker) {
    try { handle=await window.showSaveFilePicker({suggestedName:filename,types:[{description:'Tea House ZIP',accept:{'application/zip':['.zip']}}]}); }
    catch(err){if(err.name==='AbortError')return}
  }
  if(document.querySelector('#tea-archive-status'))document.querySelector('#tea-archive-status').remove();
  const status=document.createElement('span');status.id='tea-archive-status';status.setAttribute('role','status');link.after(status);
  status.textContent=t(' Preparing archive…',' 正輯錄…');
  try {
    const raw=await (await get(u.pathname.replace(/\/export\/zip$/,'/archive-data'))).json();
    const data=raw.data ?? raw;
    const files=new Map(data.files.map(f=>[f.id,f]));
    let n=0;
    const archive=await exportMeeting(data,'zip',async fileId=>{
      status.textContent=' '+t('Saving','存檔')+' '+(++n)+' / '+files.size;
      return (await get(files.get(fileId).url)).arrayBuffer();
    });
    if(handle) {
      await archive.body.pipeTo(await handle.createWritable());
    } else {
      const file=await archive.blob();
      const href=URL.createObjectURL(file);
      const a=document.createElement('a');
      a.download=filename;a.href=href;
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(href),120000);
    }
    status.textContent=t(' Archive ready.',' 錄已成。');
  } catch {
    status.textContent=t(' Could not save all files. Check your access and try again.',' 諸檔未能盡存，請察所許而再試。');
  }
}

document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.shiftKey||event.altKey||event.ctrlKey)return;
  const link=event.target.closest?.('a[href]');
  if(!link)return;
  const u=new URL(link.href,location.href);
  if(u.origin!==location.origin || !/^\/api\/v1\/meetings\/[^/]+\/export\/zip$/.test(u.pathname))return;
  event.preventDefault();
  if(!busy){busy=true;save(link,u).finally(()=>{busy=false;});}
});
