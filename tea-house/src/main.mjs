import {harden,header} from './common.mjs'
import {css,client} from '../ui/index.mjs'
import icon from './icon.svg'
import preview from '../media/preview.mjs'
import zip from '../media/zip-client.js'
import heic from './heic.bin'
import guide from '../participation.md'
export {TeaHouse,TeaFiles} from './house.mjs'
const js='application/javascript', txt='text/plain'
const assets=new Map([
 ['/school-icon.svg',['image/svg+xml',icon]],['/favicon.ico',['image/svg+xml',icon]],['/favicon.svg',['image/svg+xml',icon]],
 ['/style.css',['text/css',css]],['/app.js',[js,client]],['/preview.js',[js,preview]],['/zip-client.js',[js,zip]],
 ['/participation.md',[txt,guide]],['/robots.txt',[txt,'User-agent: *\nDisallow: /\n']]
])
export default {
 async fetch(req,env){
   const url=new URL(req.url)
   if(url.origin!=='https://tea.hundredschools.org'&&!(env.LOCAL&&['localhost','127.0.0.1'].includes(url.hostname)))return new Response('Unknown host.',{status:403})
   if(['GET','HEAD'].includes(req.method)){
    const a=assets.get(url.pathname)
    if(a||url.pathname==='/heic-worker.js'){
     const [type,body]=a||[js,null]
     const resp=header(200,type+'; charset=utf-8',req.method==='HEAD'?null:a?body:new Blob([heic]).stream().pipeThrough(new DecompressionStream('gzip')))
     resp.headers.set('Cache-Control','public, max-age='+(a?120:86400))
     return harden(resp)
    }
   }
   try {return await env.HALL.getByName('school').fetch(req)}
   catch(e){
    if(env.LOCAL)console.error(String(e),e.stack)
    return harden(header(503,'text/plain; charset=utf-8','The Tea House is resting. Please try again later. · 茶館暫歇，請稍後再來。'))
   }
 }
}
