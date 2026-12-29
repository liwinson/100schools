import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import {mkdirSync,readFileSync as read,existsSync,writeFileSync as save,watchFile} from 'node:fs'
import {randomBytes,createHash} from 'node:crypto'
import {resolve} from 'node:path'
mkdirSync('private',{recursive:true,mode:0o700})
const port=Number(process.env.PORT||8794), dir='private/state-'+port, url='http://127.0.0.1:'+port
const key=port===8794?'private/test-user':'private/test-'+port
const code='tea_'+randomBytes(24).toString('hex')
const options=()=>({...convertV4MiniflareOptions({workers:[{name:'tea',modules:[['ESModule','worker.mjs'],['CompiledWasm','tea.wasm'],['Data','heic.bin']].map(([type,name])=>({type,path:resolve('dist/'+name),contents:read('dist/'+name)})),durableObjects:{HALL:{className:'TeaHouse',useSQLite:true},FILES:{className:'TeaFiles',useSQLite:true}},bindings:{LOCAL:'1',FIRST_DIGEST:createHash('sha256').update(code).digest('hex')},compatibilityDate:'2026-07-30'}],cf:false,host:'127.0.0.1',port}),resourcePersistencePath:resolve(dir)})
const mf=new Miniflare(options())
await mf.ready
console.log('Ready at',url)
if(process.env.LOCAL_CLAIM==='1')save(key,code,{mode:0o600})
else if(!existsSync(key)||!(await fetch(url+'/api/v1/me',{headers:{Authorization:'Bearer '+read(key,'utf8')}})).ok){
 const r=await fetch(url+'/action',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({action:'login',code})})
 if(!r.ok)console.log('local admin error',r.status,(await r.text()).slice(0,300))
 else save(key,(await r.json()).secret,{mode:0o600})
}
watchFile('dist/manifest.json',{interval:500},async()=>{await mf.setOptions(options());console.log('reloaded')})

