// Shared by the authenticated Worker endpoint and the in-browser ZIP exporter.
import {Zip, ZipPassThrough} from 'fflate/browser';

const enc = new TextEncoder();
const esc = x => String(x ?? '').replace(/[<>&"']/g, c => ({
  '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;'
})[c]);
const md = x => String(x ?? '').replace(/[\\`*_{}\[\]<>()#+.!|~&=-]/g, '\\$&').replace(/\r?\n/g, '  \n');
const iso = n => n == null || !Number.isFinite(+n) ? '' : new Date(+n).toISOString();
const control = /[\p{Cc}\p{Cf}]+/gu;
const slug = x => String(x ?? '').replace(/[^A-Za-z0-9_-]+/g,'_').slice(0,56) || 'item';
const safeName = x => {
  const s = String(x ?? 'attachment').normalize('NFC').replace(control,'')
    .replace(/[^\p{L}\p{M}\p{N}_.-]+/gu,'_').replace(/\.{2,}/g,'_').replace(/^\.+|\.+$/g,'');
  const name = [...s].slice(-48).join('') || 'attachment';
  // Keep active content inert even after extraction. The manifest retains the original filename.
  return /\.(?:png|jpe?g|gif|webp|heic|heif|avif|bmp|tiff?|txt|md|csv|tsv|jsonl?|pdf|mp4|m4v|mov|webm|mp3|wav|ogg|m4a|flac|zip)$/i.test(name)
    ? name : name + '.download';
};
const image = f => /^image\/(?:png|jpe?g|gif|webp|avif|heic|heif)$/i.test(f.mime) && /\.(?:png|jpe?g|gif|webp|avif|heic|heif)$/i.test(f.path);
const ref = f => f.figure == null ? f.name : 'Fig. '+f.figure+' · '+f.name;

function prepare({meeting:m, messages, files=[], edits=[], attendance=[], recap}) {
  const paths = new Set();
  const filesById = new Map();
  function attach(f) {
    if (filesById.has(f.id)) return filesById.get(f.id);
    const name = safeName(f.name);
    const key = slug(f.id);
    let path = 'files/'+key+'-'+name, j=1;
    while (paths.has(path.toLowerCase())) path='files/'+key+'-'+(++j)+'-'+name;
    paths.add(path.toLowerCase());
    const record={id:f.id,name:f.name,mime:f.mime,size:f.size,caption:f.caption,figure:f.figure??null,path};
    filesById.set(f.id,record);
    return record;
  }
  for (const file of files) attach(file);
  const history = new Map();
  for (const e of edits) {
    if (!history.has(e.id)) history.set(e.id,[]);
    history.get(e.id).push({at:e.at,text:e.text});
  }
  const rows = messages.map(x=>({
    meeting:m.id,id:x.id,user:x.user,name:x.name,tea:x.tea,at:x.at,time:iso(x.at),
    text:x.text,reply:x.reply??null,edited:x.edited??null,history:history.get(x.id)??[],
    files:(x.files??[]).map(attach)
  }));
  const meta={
    schema:'tea-house-1',times:'UTC milliseconds since Unix epoch',
    meeting:{id:m.id,title:m.title,zh:m.zh,channel:m.channel,scope:m.scope,owner:m.owner,phase:m.phase,start:m.start,end:m.end},
    attendance:attendance.map(a=>({id:a.id,name:a.name,state:a.state,at:a.at})),
    recap:recap?{published:!!recap.published}:null,
    files:[...filesById.values()]
  };
  return {meta,rows,recap};
}
function jsonl({rows}) {
  return rows.map(r=>JSON.stringify(r)+'\n').join('');
}
function markdown({meta,rows},withFiles) {
  const m=meta.meeting;
  let out='# '+md(m.title)+(m.zh && m.zh!==m.title?' · '+md(m.zh):'')+'\n\n'+md(m.channel)+' · '+iso(m.start)+'\n\n';
  for (const r of rows) {
    out += '## '+r.id+' · '+md(r.name)+' · '+r.time+(r.edited?' (edited)':'')+'\n\n';
    if (r.reply!=null) out+='↳ #'+r.reply+'\n\n';
    if (r.text) out+=md(r.text)+'\n\n';
    for(const f of r.files) {
      const name=md(ref(f));
      out+='- '+(withFiles?'['+name+']('+encodeURI(f.path)+')':name+' · '+slug(f.id))+(f.caption?' · '+md(f.caption):'')+'\n';
    }
    if (r.files.length) out+='\n';
  }
  return out;
}
function recapMd(recap) {
  return '# Recap · 茶記\n\n'+(recap?(recap.published?'Published':'Draft')+'\n\n'+md(recap.body):'No recap recorded.')+'\n';
}
function offlinePage({meta,rows,recap}) {
  const m=meta.meeting;
  let out='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src \'self\' file:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(m.title)+' · 茶館</title>'+
    '<style>*{box-sizing:border-box}body{margin:0 auto;max-width:48rem;padding:2em 5%;font:17px/1.72 Georgia,serif;background:#132126;color:#eee1ce;overflow-wrap:anywhere}h1,h2,small,p{margin:.42em 0}h1{font-size:2rem;font-weight:400}h2{font-size:1.08rem}small,nav,figcaption{font: .85rem/1.6 system-ui,sans-serif;color:#bfcec6}nav,a{color:#f5b475}article,section{border-top:1px solid #496063;padding:1.15rem 0}figure{margin:1em 0}img{display:block;max-width:100%;max-height:70vh;margin:.5em 0}a{text-underline-offset:.18em}a:focus,:target{outline:2px solid #daa466;outline-offset:5px}p{white-space:pre-wrap}header{padding-bottom:2rem}details{margin-top:1em}</style></head><body>'+
    '<header><small>百 · HUNDRED SCHOOLS  /  <span lang="zh-Hant">茶館</span>  /  TEA HOUSE</small><h1>'+esc(m.title)+(m.zh && m.zh!==m.title?' · <span lang="lzh">'+esc(m.zh)+'</span>':'')+'</h1><p>'+
    esc(m.channel)+' · '+esc(iso(m.start))+' · '+rows.length+' messages</p>'+
    '<nav><a href="transcript.md">Markdown</a> · <a href="transcript.jsonl">JSONL</a> · <a href="meeting.json">Meeting details</a> · <a href="recap.md">Recap</a></nav></header><main>';
  if (recap) out+='<section><h2>'+(recap.published?'Recap':'Draft recap')+'</h2><p dir="auto">'+esc(recap.body)+'</p></section>';
  for (const r of rows) {
    out += '<article id="m'+slug(r.id)+'"><small><a href="#m'+slug(r.id)+'">#'+esc(r.id)+'</a> · '+r.time+(r.tea?' · '+esc(r.tea):'')+'</small>'+
      '<h2 dir="auto">'+esc(r.name)+'</h2>';
    if (r.reply!=null) out+='<small><a href="#m'+slug(r.reply)+'">↳ #'+esc(r.reply)+'</a></small>';
    if (r.text) out+='<p dir="auto">'+esc(r.text)+'</p>';
    for(const f of r.files) {
      const path=esc(encodeURI(f.path));
      out+='<figure>'+(image(f)?'<img loading="lazy" src="'+path+'" alt="'+esc(f.caption||ref(f))+'">':'')+
        '<figcaption><a download href="'+path+'">'+esc(ref(f))+'</a>'+(f.caption?' · '+esc(f.caption):'')+'</figcaption></figure>';
    }
    if (r.edited) out+='<details><summary>Edited '+iso(r.edited)+'</summary>'+r.history.map(h=>'<small>'+iso(h.at)+'</small><p dir="auto">'+esc(h.text)+'</p>').join('')+'</details>';
    out+='</article>';
  }
  return out+'</main></body></html>';
}

// Produce one file per pull, keeping attachment memory independent of total archive size.
async function* entries(data,readFile) {
  const {meta,recap}=data;
  yield ['meeting.json',enc.encode(JSON.stringify(meta,null,2)+'\n')];
  yield ['index.html',enc.encode(offlinePage(data))];
  yield ['transcript.md',enc.encode(markdown(data,true))];
  yield ['transcript.jsonl',enc.encode(jsonl(data))];
  yield ['recap.md',enc.encode(recapMd(recap))];
  for(const f of meta.files) {
    const raw=await readFile(f.id);
    if (!raw || raw.byteLength!==f.size) throw Error('Missing or changed attachment');
    yield [f.path,raw instanceof Uint8Array ? raw : new Uint8Array(raw)];
  }
}
function zipResponse(data,readFile) {
  const iter=entries(data,readFile);
  if(data.meta.files.length>65529 || data.meta.files.reduce((a,f)=>a+f.size,0)>3900000000) throw RangeError('Meeting exceeds ZIP32 size');
  let sink, cancelled=false;
  const zip=new Zip((err,chunk,final)=>{
    if(cancelled)return;
    if(err)throw err;
    if(chunk?.length)sink.enqueue(chunk);
    if(final)sink.close();
  });
  return new ReadableStream({
    async pull(controller) {
      sink=controller;
      const res=await iter.next();
      if(cancelled)return;
      if(res.done){zip.end();return;}
      const [name,bytes]=res.value,entry=new ZipPassThrough(name);
      zip.add(entry);
      entry.push(bytes,true);
    },
    cancel(){cancelled=true;zip.terminate();return iter.return();}
  });
}

export async function exportMeeting(data,format,readFile){
  const types={jsonl:'application/x-ndjson; charset=utf-8',md:'text/markdown; charset=utf-8',zip:'application/zip'};
  if(!Object.hasOwn(types,format))return new Response('Unknown format',{status:400});
  const safe=prepare(data);
  const body=format==='zip'?zipResponse(safe,readFile):format==='md'?markdown(safe,false):jsonl(safe);
  return new Response(body,{headers:{
    'Content-Type':types[format],
    'Content-Disposition':'attachment; filename="tea-'+slug(safe.meta.meeting.id)+'.'+format+'"',
    'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'
  }});
}

