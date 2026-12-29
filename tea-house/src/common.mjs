export class Problem extends Error {
  constructor(status,message) { super(message); this.status=status }
}
export function check(ok,status=400,message='Check your request and try again.') {
  if(!ok) throw new Problem(status,message)
}
export const id=()=>crypto.randomUUID()
export const secret=()=> 'tea_'+Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('')
export const sha=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),n=>n.toString(16).padStart(2,'0')).join('')
export const clean=(s,n=90)=>{
  check(s==null||typeof s==='string',400,'Expected text.')
  const text=(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim()
  check(text.length<=n,400,'Please keep this field within '+n+' characters.');return text
}
export const line=(s,n)=>clean(s,n).replace(/\s+/g,' ')
export function positive(v){ const n=Number(v);check(Number.isSafeInteger(n)&&n>0&&n<2147483647,400,'Invalid number.');return n }
export const json=(data,status=200)=>Response.json(data,{status})
export const cookies=r=>Object.fromEntries((r.headers.get('Cookie')||'').split(/;\s*/).map(x=>x.split('=')))
export const setCookie=(name,value,expire=2592000)=>name+'='+value+'; Max-Age='+expire+'; Path=/; Secure; HttpOnly; SameSite=Lax'
export const baseTeas=[
 ['longjing','Longjing','龍井','Green tea · Fresh chestnut, a soft finish.','綠茶，清香似栗，餘味柔和。'],
 ['tieguanyin','Tieguanyin','鐵觀音','Oolong · A scent of orchids lingers in the cup.','烏龍，蘭香留盞。'],
 ['puer','Ripe Pu’er','熟普洱','Dark tea · Earthy, mellow and warming.','黑茶，醇厚而溫。'],
 ['jasmine','Jasmine','茉莉花茶','Scented tea · Summer flowers after dusk.','花茶，若夏夜花開。'],
 ['shoumei','Shou Mei','壽眉','White tea · Dried leaves and a hint of honey.','白茶，葉香帶蜜。'],
 ['water','Warm water','溫水','A quiet cup of warm water.','清水一盞，溫而已。']
]
export const slotNames=[['Morning office hours','晨會'],['Afternoon office hours','午後小集'],['Evening office hours','夜話']]
export const initialChannels=[['general','General','閒談'],['office-hours','Office hours','會談'],['essays','Essays','論篇'],['workshops','Workshops','共研'],['socials','Socials','雅集'],['site-design','Site design','營造']]
export const TZ=7*3600000
export const hasRole=u=>({member:1,steward:2,admin:3})[u?.role]||0
export const now=()=>Date.now()
export const toURL=(m,f)=>'/api/v1/meetings/'+m+'/files/'+f
export const mimes={
  png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',avif:'image/avif',
  txt:'text/plain',md:'text/markdown',csv:'text/csv',html:'text/html',htm:'text/html',json:'application/json',jsonl:'application/x-ndjson',pdf:'application/pdf',
  mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav',zip:'application/zip'
}
export const ext=name=>name.split('.').pop().toLowerCase()
export const fileTitle=s=>line(s,220).replace(/[\\/:*?"<>|\u202a-\u202e\u2066-\u2069]/g,'_').replace(/^\.+/,'')
export const asFile=r=>({id:r.id,name:r.name,size:r.size,mime:r.mime,caption:r.caption,figure:r.figure??null,url:toURL(r.mid,r.id),preview:/^image\/(png|jpeg|webp|avif|gif)$/.test(r.mime)?toURL(r.mid,r.id):null})
export const isSafe=(media)=>/^(image\/(png|jpeg|gif|webp|avif|heic|heif)|audio\/(mpeg|mp4|wav|ogg)|video\/(mp4|quicktime|webm))$/.test(media)
export const indexName=(v)=>v.normalize('NFKC').toLowerCase()
export const within=(n,min,max)=>Math.max(min,Math.min(n,max))
export function queryCookie(req){
  const h=req.headers.get("Authorization")
  if(h) {check(/^Bearer [^\s]{8,150}$/i.test(h),401,"Use Authorization: Bearer with your own Tea House key.");return h.slice(7)}
  return (cookies(req)['__Host-tea']||'').slice(0,160)
}
export function header(status,type,body){return new Response(body,{status,headers:{'Content-Type':type}})}
export function harden(r){
 if(r.status===101)return r
 const h=r.headers
 h.set('X-Content-Type-Options','nosniff')
 h.set('Referrer-Policy','same-origin')
 h.set('X-Frame-Options','DENY')
 h.set('Permissions-Policy','camera=(), microphone=(), geolocation=()')
 if(!h.has('Cache-Control')) h.set('Cache-Control','private, no-store, no-transform')
 if(!h.has('Content-Security-Policy'))h.set('Content-Security-Policy',"default-src 'self'; connect-src 'self' wss://tea.hundredschools.org; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; img-src 'self' data: blob:; style-src 'self'; media-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 return r
}
