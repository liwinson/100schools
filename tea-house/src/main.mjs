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
    // Serve only the School's shared display face. No visitor headers or
    // query parameters pass to the School. Retain the local CSS fallback.
    if(url.pathname==='/fonts/archive-condensed.otf'){
     const font=await fetch('https://hundredschools.org/fonts/archive-condensed.otf',{method:req.method,redirect:'manual'}).catch(()=>null)
     if(font?.status!==200||!font.headers.get('Content-Type')?.startsWith('font/otf'))return harden(header(503,'text/plain','Font unavailable.'))
     const resp=header(200,'font/otf',font.body)
     resp.headers.set('Cache-Control','public, max-age=604800')
     return harden(resp)
    }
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
    return harden(header(503,'text/plain; charset=utf-8','The Tea House is resting. Please try again later.'))
   }
 }
}
