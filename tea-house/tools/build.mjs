import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as save,mkdirSync,copyFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
mkdirSync('dist',{recursive:true})
await build({entryPoints:['src/main.mjs'],bundle:true,format:'esm',target:'es2022',platform:'browser',outfile:'dist/worker.mjs',external:['cloudflare:workers','./tea.wasm','./heic.bin'],minify:true,keepNames:true,loader:{'.svg':'text','.md':'text'},plugins:[{name:'rawbrowser',setup(b){b.onLoad({filter:/media\/(preview\.mjs|zip-client\.js)$/},({path})=>({contents:read(path,'utf8'),loader:'text'}))}}]})
copyFileSync('blood/tea.wasm','dist/tea.wasm')
save('dist/heic.bin',gzipSync(read('media/heic-worker.js'),{level:9}))
let manifest={}
for(const p of ['worker.mjs','tea.wasm','heic.bin']){
 let b=read('dist/'+p)
 manifest[p]={size:b.length,gz:gzipSync(b).length,sha256:createHash('sha256').update(b).digest('hex')}
}
console.log(manifest)
save('dist/manifest.json',JSON.stringify(manifest,null,2))

