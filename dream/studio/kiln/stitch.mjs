// Build self-contained HTML. The shipped page does not require Node or a connection.
import {build} from 'esbuild'
import {readFileSync as read,existsSync,writeFileSync as save} from 'node:fs'
import {createHash} from 'node:crypto'
const text=p=>read(p,'utf8'),bin=p=>read(p).toString('base64')
const dir='build/',room=dir+'room/'
const test=process.argv.includes('--test')
const templates={ferry:['Ferry','river','Ferry'],table:['Kiln','hills','kiln'],bench:['Inspect','hills',null],wheel:['Wheel','hills',null]}
const mode=process.argv[2]||'ferry'
const [title,landscape,model]=templates[mode]
let css=''
for(const k of ['Roman','Italic','Sans','Bold']){
  if(existsSync(room+k+'.woff'))css+='@font-face{font-family:'+k+';font-display:swap;src:url("data:font/woff;base64,'+bin(room+k+'.woff')+'") format("woff")}\n'
}
css+=':root{--hills:url("data:image/jpeg;base64,'+bin(room+landscape+'.jpg')+'")}\n'
let notices=['Three','DM-Sans','Cormorant',...(mode==='table'?['Apache-2.0']:[])].map(s=>text('licenses/'+s+'.txt')).join('\n\n')
notices='Hundred Schools • Kiln.\nWebGL viewer built with Three.js. Type subsets derived from Cormorant Garamond and DM Sans when available.'+(mode==='table'?'\nPlacement uses Rapier 3D under Apache 2.0.':'')+'\n\n'+notices
let data={}
if(model)data.model=bin(dir+model+'.glb')
function poster(k){return 'data:image/jpeg;base64,'+bin(dir+'proofs/'+k+'.jpg')}
if(mode==='wheel'||mode==='table'){
  data.paper=Object.fromEntries(['River','Wings','Plum','Bare'].map(k=>[k,bin(dir+'paper/'+k+'.jpg')]))
}
if(mode==='ferry'){
  data.paint='data:image/jpeg;base64,'+bin('art/Homecoming.jpg')
  data.stops=['bridge','moon','ferry','windows'].map(k=>poster('Ferry-'+k))
}else if(mode==='table'){
  data.catalogue=JSON.parse(text('catalogue.json'))
  data.lamp=bin(dir+'Ferry.glb')
  data.ferry=poster('Ferry-bridge')
  data.sound=Object.fromEntries(['lid','drop','tea'].map(k=>[k,'data:audio/wav;base64,'+bin('art/'+k+'.wav')]))
  for(const k of ['lacquer','edge'])data[k]='data:image/jpeg;base64,'+bin(room+k+'.jpg')
  data.lift=Object.fromEntries(['Crane','Tide'].map(k=>[k,poster(k+'-lift')]))
  data.reverse=poster('Moon-reverse')
  data.sole=poster('Tide-mark')
  for(const [k,v] of Object.entries(data.catalogue)){
    v.image=poster(k)
    v.thumb='data:image/webp;base64,'+bin(dir+'proofs/icon-'+k+'.webp')
    if(existsSync(dir+'proofs/'+k+'-macro.jpg'))v.macro=poster(k+'-macro')
  }
  data.poster=poster('kiln')
  if(process.argv.includes('--comparison')){
    const edition=JSON.parse(text(dir+'comparison/room.json')).edition
    const stats=JSON.parse(text(dir+'study/'+edition+'.json'))
    data.roomStats=['baseline',edition].map(k=>[stats[k].draws,stats[k].submitted,stats[k].bytes])
    data.tea=['doorway','seat','service','across'].map(k=>['before','after'].map(x=>poster(x+'-'+k)))
  }
}else if(mode==='bench'){
  const rows=JSON.parse(text('build/bench.json'))
  const full=process.argv.includes('--study')
  const plots=JSON.parse(text('build/plots.json'))
  if(full&&rows.length!==8)throw Error('Run measure.py --study and depths.py before bundling the private comparison.')
  data.plots=Object.fromEntries(rows.filter(e=>full||!e.vendor).map(e=>[e.label,plots[e.label]]))
  data.editions=rows.filter(e=>full||!e.vendor).map(e=>({...e,model:bin('build/'+e.path)}))
}
const script=(await build({entryPoints:[mode+'.mjs'],bundle:true,platform:'browser',format:'iife',write:false,
  charset:'utf8',target:'es2022',minify:true,define:{__TEST__:test?'true':'false'}})).outputFiles[0].text
const html=text(mode+'.html').replace('/*css*/',()=>css+text('shared.css')+text(mode+'.css'))
  .replace('/*data*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
  .replace('/*terms*/',()=>notices.replaceAll('&','&amp;').replaceAll('<','&lt;'))
  .replace('/*app*/',()=>script.replace(/<\/script/gi,'<\\/script'))
const path=dir+title+(test?'-test':'')+'.html'
save(path,html)
console.log(path,Buffer.byteLength(html),'bytes',createHash('sha256').update(html).digest('hex'))
