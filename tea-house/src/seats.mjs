// A single authenticated onboarding for a new, empty house. The visible
// password and the private browser pairing together form the API key.
import {check,line,id,sha,indexName} from './common.mjs'
const encode=s=>new TextEncoder().encode(s)
const b64=a=>btoa(String.fromCharCode(...a))
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const pairing=()=>b64(random(16)).replaceAll('+','-').replaceAll('/','_').slice(0,22)
export const paired=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{22}$/.test(s)
const compact=s=>s.normalize('NFKC').replace(/[^\p{Letter}\p{Mark}\p{Number}]/gu,'')
async function envelope(code){
 const key=await crypto.subtle.digest('SHA-256',encode('Tea House / welcome cards / v1\0'+code))
 return crypto.subtle.importKey('raw',key,{name:'AES-GCM'},false,['encrypt','decrypt'])
}
export async function openCards(code,data){
 const {iv,box}=JSON.parse(data)
 const message=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv)},await envelope(code),bytes(box))
 return JSON.parse(new TextDecoder().decode(message))
}
export async function group(f){
 check(Array.isArray(f.seats)&&f.seats.length>0&&f.seats.length<=40)
 const prefix=line(f.prefix??'Welcome',42),owner=compact(line(f.ownerName,40))
 check(owner&&prefix&&prefix===compact(prefix))
 const used=new Set([indexName(owner),indexName('The Patron').replaceAll(' ','')])
 // Authenticated setup tools can pre-generate and save a random browser
 // pairing before committing, in case the success response is interrupted.
 if(f.ownerPairing!==undefined)check(paired(f.ownerPairing))
 const welcome=prefix+owner+'!'+(f.ownerPairing||pairing())
 const cards=[],seats=[]
 for(const item of f.seats){
  const name=line(item?.name,50),slug=compact(name),role=item?.role
  check(slug&&slug.length<=50&&['member','steward'].includes(role))
  check(!used.has(indexName(slug)),409,'Duplicate seat.')
  used.add(indexName(slug))
  const code=prefix+slug+'!'+pairing()
  const ident=id()
  cards.push({name,code,id:ident})
  seats.push({name,role,id:ident,digest:await sha(code)})
 }
 const iv=random(12)
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await envelope(welcome),encode(JSON.stringify(cards)))
 return {welcome,digest:await sha(welcome),seats,packet:JSON.stringify({iv:b64(iv),box:b64(new Uint8Array(cipher))})}
}
