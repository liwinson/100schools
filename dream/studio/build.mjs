import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
await import('./tools/pack-physics.mjs');
const version=data=>createHash('sha256').update(data).digest('hex').slice(0,12);
const kernel=async name=>JSON.stringify('./'+name+'.wasm?v='+version(await readFile('site/'+name+'.wasm')));
const pages=JSON.parse(await readFile('kiln/edition.json','utf8'));
const wanted=['Home','Wheel','Kiln','Ferry','Inspect','River','Wings','Plum','Bare'];
const parts=new Set();
if(Object.keys(pages).sort().join()!==wanted.sort().join())throw Error('Incomplete kiln edition');
for(const [name,[digest,bytes,...chunks]] of Object.entries(pages)){
    const h=createHash('sha256');let size=0;
    for(const id of chunks){
        if(!/^[a-f0-9]{20}$/.test(id))throw Error('Unexpected part id');
        const file='kiln-'+id+'.bin';
        const buf=await readFile('site/'+file);
        if(createHash('sha256').update(buf).digest('hex').slice(0,20)!==id||
            !buf.length||buf.length!==Math.min(262144,bytes-size))throw Error('Invalid part '+file);
        parts.add(file);h.update(buf);size+=buf.byteLength;
    }
    if(h.digest('hex')!==digest||size!==bytes||!size)throw Error('Check kiln/edition.json for '+name);
}
const kept=(await readFile('campus/manifest.txt','utf8')).split(/\r?\n/).filter(s=>s.startsWith('kiln-'));
if([...parts].sort().join()!==kept.sort().join())throw Error('Check the kiln parts in campus/manifest.txt');
// Always resolve Three against the campus. The optional author sandbox has a
// second npm install for its standalone chapters. Never bundle it into Dream.
const oneThree={name:'campus-three',setup(b){
    b.onResolve({filter:/^three(?:\/|$)/},args=>({path:fileURLToPath(import.meta.resolve(args.path))}));
}};
await build({plugins:[oneThree],define:{__KILN_PAGES__:JSON.stringify(pages),__CAMPUS_WASM__:await kernel('campus'),__ROOM_WASM__:await kernel('world')},external:['./studio-rapier.js'],absWorkingDir:process.cwd(),entryPoints:['app.js'],outfile:'site/app.js',bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline'});
// Embed the same compiled module and renderer for an offline, double-clickable edition.
const [sourceHTML, css, js, wasm] = await Promise.all([readFile('site/index.html','utf8'),readFile('site/room.css','utf8'),readFile('site/app.js','utf8'),readFile('site/world.wasm')]);
const html=sourceHTML.replace(/(\.\/app\.js|\.\/room\.css)\?v=[a-f0-9]+/g,'$1');
await writeFile('site/index.html', html.replace('./app.js"', './app.js?v='+version(js)+'"').replace('./room.css"', './room.css?v='+version(css)+'"'));
const host=(await readFile('site/cast-old-null.bin')).toString('base64');
let embedded = 'globalThis.DreamProprietor="data:application/octet-stream;base64,'+host+'";'+js;
for (const [name, type] of [['textiles-and-walnut-23f333e17a74.webp','image/webp'],['rain-lake.webp','image/webp'],['rain-materials.webp','image/webp'],['lotus-lacquer.webp','image/webp'],['caddy-labels.webp','image/webp'],['studio-light.webp','image/webp'],['studio-table.webp','image/webp'],['studio-counter.webp','image/webp'],['studio-finishes.webp','image/webp'],['tea-service.glb','model/gltf-binary'],['studio-uv.gz','application/octet-stream'],['studio-rapier.js','text/javascript']]) {
    const image = await readFile('site/'+name);
    embedded = embedded.replaceAll('./'+name, 'data:'+type+';base64,'+image.toString('base64'));
}
const license=(await Promise.all(['LICENSE-Three.txt','LICENSE-BVH.txt','LICENSE-Rapier.txt','CREDITS-Chong-Xi.txt','kiln/licenses/DM-Sans.txt','kiln/licenses/Cormorant.txt','kiln/licenses/Apache-2.0.txt'].map(p=>readFile(p,'utf8')))).join('\n\n');
await writeFile('site/licenses.txt',license+'\n\n'+await readFile('blood/LICENSE-Blood','utf8'));
const offlineShell=html.replaceAll('./rain-lake.webp','data:image/webp;base64,'+(await readFile('site/rain-lake.webp')).toString('base64'));
await writeFile('Tea-House.html',offlineShell.replace('</body>',()=>'<script type="text/plain" id="three-license">'+license+'</script></body>').replace('<link rel="stylesheet" href="./room.css">',()=>'<style>'+css+'</style>')
.replace('<script type="module" src="./app.js"></script>',()=>'<script id="world-bytes" type="application/octet-stream">'+wasm.toString('base64')+'</script><script>'+embedded.replace(/<\/script/gi,'<\\/script')+'</script>'));
