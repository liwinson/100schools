// Detached tour with the atlas, catalogue snapshot, music and both WASM
// kernels. Run after node build.mjs. Static packaging never reads a profile.
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {pieces} from '../social/score.js';
const site=n=>'site/'+n;
const map=await readFile(site('campus-v7.png'));
const blobId=createHash('sha1').update('blob '+map.length+'\0').update(map).digest('hex');
assert.equal(blobId,'e48e7349af2969fee7d567d091dedd48689795a3');
const cut=Math.ceil(map.length/2);
for(const [i,b]of [['a',map.subarray(0,cut)],['b',map.subarray(cut)]]){
 const p=site('campus-map-e48e7349-'+i+'.bin');
 await writeFile(p,b);assert.deepEqual(await readFile(p),b);
}
const registry=JSON.parse(await readFile(site('registry.json'),'utf8'));
const data={},all=await readdir('site');
const webp='peaks shore views surfaces boughs herbarium invitation ridge-light ginkgo-inlay petal-path seal-inscriptions long-shadows garden-study facade-matter paintings-v837 school-album rain-materials rain-lake textiles-and-walnut-23f333e17a74 lotus-lacquer studio-finishes'.split(' ').map(n=>n+'.webp');
const rooms=all.filter(p=>/^lantern-[a-z]+\.webp$/.test(p)).sort();
assert.equal(rooms.length,21);
const costumes=(await readFile('campus/manifest.txt','utf8')).split(/\r?\n/).filter(p=>/^cast-[a-z0-9-]+\.bin$/.test(p)&&p!=='cast-old-null.bin');
assert.equal(costumes.length,50);
for(const file of [...webp,...rooms,...costumes,...Object.keys(pieces).map(n=>'song-'+n+'.mp3'),'dream-ink.woff2','ridge-shade.bin','campus-v7.png']){
 const mime={webp:'image/webp',png:'image/png',woff2:'font/woff2',bin:'application/octet-stream',mp3:'audio/mpeg'}[file.split('.').at(-1)];
 assert(mime);
 data[file]=[mime,(await readFile(site(file))).toString('base64')];
}
const wasm=(await readFile(site('campus.wasm'))).toString('base64');
const safe=a=>JSON.stringify(a).replaceAll('<','\\u003c');
function reader(files){
 const urls=new Map();
 globalThis.DreamOffline=name=>{
   if(urls.has(name))return urls.get(name);
   if(!Object.hasOwn(files,name))throw Error('Asset missing: '+name);
   const [type,b64]=files[name],s=atob(b64),a=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
   const link=URL.createObjectURL(new Blob([a],{type}));
   urls.set(name,link);delete files[name];return link;
 };
}
const intro='<script type="application/octet-stream" id="campus-bytes">'+wasm+'</script><script>globalThis.DreamRegistry='+safe(registry)+';('+reader.toString()+')('+safe(data)+');document.currentScript.remove()</script>';
const page=await readFile('Tea-House.html','utf8');
assert(page.includes('<body>')&&page.includes('id="world-bytes"'));
const html=page.replace('<body>',()=>'<body>'+intro);
await writeFile('Dream-Campus.html',html);
console.log('Detached preview · '+Object.keys(data).length+' local assets · '+Buffer.byteLength(html)+' bytes');
