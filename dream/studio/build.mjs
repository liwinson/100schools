import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
await import('./tools/pack-physics.mjs');
const version=data=>createHash('sha256').update(data).digest('hex').slice(0,12);
const kernel=async name=>JSON.stringify('./'+name+'.wasm?v='+version(await readFile('site/'+name+'.wasm')));
await build({define:{__CAMPUS_WASM__:await kernel('campus'),__ROOM_WASM__:await kernel('world')},external:['./studio-rapier.js'],absWorkingDir:process.cwd(),entryPoints:['app.js'],outfile:'site/app.js',bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline'});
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
const license=(await Promise.all(['LICENSE-Three.txt','LICENSE-BVH.txt','LICENSE-Rapier.txt','CREDITS-Chong-Xi.txt'].map(p=>readFile(p,'utf8')))).join('\n\n');
await writeFile('site/licenses.txt',license+'\n\n'+await readFile('blood/LICENSE-Blood','utf8'));
const offlineShell=html.replaceAll('./rain-lake.webp','data:image/webp;base64,'+(await readFile('site/rain-lake.webp')).toString('base64'));
await writeFile('Tea-House.html',offlineShell.replace('</body>',()=>'<script type="text/plain" id="three-license">'+license+'</script></body>').replace('<link rel="stylesheet" href="./room.css">',()=>'<style>'+css+'</style>')
.replace('<script type="module" src="./app.js"></script>',()=>'<script id="world-bytes" type="application/octet-stream">'+wasm.toString('base64')+'</script><script>'+embedded.replace(/<\/script/gi,'<\\/script')+'</script>'));
