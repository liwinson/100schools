// Local browser fixture. Serve a build, the actual WebSocket gateway and
// two local Workers. The meeting listing is a stub. No real rooms or secrets.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(new URL('../qa/emulator/package.json',import.meta.url));
const {Miniflare}=require('miniflare');
const api=readFileSync('dream-chat-worker.mjs','utf8').replace('return p.startsWith(\'/chat-api/\')',`if(p==='/chat-api/rooms') return Response.json({rooms:[],closedHall:false});
   if(p.startsWith('/chat-api/'))return new Response('Unauthorized',{status:401});
   return p.startsWith('/chat-api/')`);
const base={compatibilityDate:'2025-09-01',modules:true,modulesRules:[{type:'ESModule',include:['**/*.js','**/*.mjs'],fallthrough:true}]};
const mf=new Miniflare({host:'127.0.0.1',port:0,workers:[
 {...base,name:'app',modules:[{type:'ESModule',path:'dream-chat-worker.mjs',contents:api},{type:'ESModule',path:'library/catalog.mjs',contents:readFileSync('library/catalog.mjs','utf8')},...['academy/leaves-of-reading.js','academy/album.js'].map(path=>({type:'ESModule',path,contents:readFileSync(path,'utf8')}))],durableObjects:{WISPS:{className:'FireflyGarden',scriptName:'air',useSQLite:true}},
   serviceBindings:{ASSETS:async req=>{
     const u=new URL(req.url);
     const key=u.pathname==='/'?'index.html':u.pathname.slice(1);
     if(!/^[a-z0-9_][a-z0-9.\-_]*$/i.test(key))return new Response(null,{status:404});
     const ext=key.split('.').at(-1);
     const type={html:'text/html',wasm:'application/wasm',js:'text/javascript',css:'text/css',woff2:'font/woff2',mp3:'audio/mpeg',webp:'image/webp'}[ext]||'application/octet-stream';
     try{return new Response(readFileSync(resolve('site',key)),{headers:{'content-type':type}})}catch{return new Response(null,{status:404})}
   }}},
 {...base,name:'air',scriptPath:'social/firefly-worker.mjs'}]});
console.log((await mf.ready).origin);
process.on('SIGTERM',()=>mf.dispose().then(()=>process.exit(0)));
