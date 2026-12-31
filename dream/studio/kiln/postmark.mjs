// An uncompressed PNG text field and a visible fallback. Only a short code
// crosses this boundary. Never open an image from a visitor on the GPU.
const chars='0123456789ABCDEFGHJKMNPQRSTVWXY' // prime radix, no look-alike I L O
const radix=31n
// Part of dream.throw/1. If ranges or enum order change, introduce a new edition.
// The 11 digits contain one mixed-radix index. The last digit checks the first 11.
const keys={
  height:[53,320],rim:[31,222],neck:[31,219],shoulder:[54,230],belly:[52,232],foot:[32,131],
  paint:['River','Wings','Plum','Bare'],glaze:['Porcelain','Celadon','Dawn','Ochre','Stone','Clay'],
  lobes:[0,6,8,10],quality:['Light','Fine']
}
const axes=Object.entries(keys).map(([k,a])=>{
  const range=typeof a[0]==='number'&&a.length===2
  const n=BigInt(range?a[1]-a[0]+1:a.length)
  return {k,n,read:v=>range?v-a[0]:a.indexOf(v),get:i=>range?i+a[0]:a[i]}
})
export function imprint(v){
  if(v?.version!=='dream.throw/1')throw Error('Unsupported wheel edition.')
  let x=0n
  for(const {k,n,read} of axes){
    const z=read(v[k])
    if(!(Number.isInteger(z)&&z>=0&&BigInt(z)<n))throw Error('Check '+k+' on the wheel.')
    x=n*x+BigInt(z)
  }
  let answer='',s=0
  for(let i=0;i<11;i++){
    const d=Number(x%radix)
    answer=chars[d]+answer;s+=d*(11-i)
    x/=radix
  }
  if(x)throw Error('Postmark capacity exceeded')
  // 12^-1 = 13 mod 31. A single substitution or any two different
  // characters exchanged will change the check sum.
  answer+=chars[(31-s*13%31)%31]
  return answer.match(/.{4}/g).join('-')
}
export function readMark(str){
  const code=str.toUpperCase().replace(/[\s.-]/g,'')
  const fail=()=>{throw Error('Check all twelve letters and numbers on the postcard.')}
  if(code.length!==12)fail()
  let x=0n,s=0
  for(let i=0;i<12;i++){
    const d=chars.indexOf(code[i])
    if(d<0)fail()
    s+=d*(i+1)
    if(i<11)x=x*radix+BigInt(d)
  }
  if(s%31)fail()
  const out={version:'dream.throw/1'}
  for(let i=axes.length-1;i>=0;i--){
    const {k,n,get}=axes[i]
    out[k]=get(Number(x%n));x/=n
  }
  if(x)fail()
  return out
}
const enc=new TextEncoder()
const word=enc.encode('Dream wheel\0')
const signature=new Uint8Array([137,80,78,71,13,10,26,10])
export function isCard(arr){return signature.every((v,i)=>arr[i]===v)}
function crc(bytes){
  let sum=0xffffffff
  for(const c of bytes){
    sum^=c
    for(let k=0;k<8;k++)sum=(sum>>>1)^((sum&1)?0xedb88320:0)
  }
  return (~sum)>>>0
}
export function markCard(arr,r){
  if(!isCard(arr)||arr.length<45)throw Error('Could not create the postcard.')
  const code=enc.encode(imprint(r))
  const size=word.length+code.length,chunk=new Uint8Array(12+size)
  const d=new DataView(chunk.buffer)
  d.setUint32(0,size);chunk.set(enc.encode('tEXt'),4);chunk.set(word,8);chunk.set(code,8+word.length)
  d.setUint32(8+size,crc(chunk.subarray(4,8+size)))
  const bytes=new Uint8Array(arr.length+chunk.length)
  // A valid canvas PNG always starts with a 13-byte IHDR.
  bytes.set(arr.subarray(0,33));bytes.set(chunk,33);bytes.set(arr.subarray(33),33+chunk.length)
  return bytes
}
export function readCard(arr){
  const missing=()=>{throw Error('No wheel recipe in this picture. Try the printed postcard code.')}
  if(!isCard(arr)||arr.length>4*1024*1024||arr.length<45)missing()
  const d=new DataView(arr.buffer,arr.byteOffset,arr.byteLength)
  if(d.getUint32(8)!==13||d.getUint32(12)!==0x49484452)missing()
  let i=33,out=null
  while(i+12<=arr.length){
    const n=d.getUint32(i),k=d.getUint32(i+4)
    if(i+12+n>arr.length)missing()
    if(k===0x74455874&&n===word.length+14&&word.every((v,j)=>v===arr[i+8+j])){
      if(out||crc(arr.subarray(i+4,i+n+8))!==d.getUint32(i+n+8))missing()
      out=readMark(new TextDecoder().decode(arr.subarray(i+8+word.length,i+8+n)))
    }
    i+=n+12
    if(k===0x49454e44){
      if(out&&n===0&&i===arr.length)return out
      break
    }
  }
  return missing()
}
