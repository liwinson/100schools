import {strict as assert} from 'node:assert'
import {imprint,readMark,isCard,readCard,markCard} from './postmark.mjs'
import {recipe,fields,preset,paints,glazes,qualities,recover} from './turn.mjs'
import {readFileSync} from 'node:fs'
const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXY'
const visit=recipe(JSON.parse(readFileSync('examples/Traveller.json')))
const mark=imprint(visit)
assert.deepEqual(recipe(readMark(mark)),visit)
let seen=0
const good=mark.replaceAll('-','').split('')
for(let i=0;i<12;i++){
  for(const ch of alphabet)if(ch!==good[i]){
    const copy=good.slice();copy[i]=ch
    assert.throws(()=>readMark(copy.join('')));seen++
  }
  for(let j=0;j<i;j++)if(good[i]!==good[j]){
    const copy=good.slice();[copy[i],copy[j]]=[copy[j],copy[i]]
    assert.throws(()=>readMark(copy.join('')));seen++
  }
}
let count=0
const saved=new Set()
for(let bits=0;bits<64;bits++){
  const r=preset('Cup')
  Object.entries(fields).forEach(([k,v],i)=>r[k]=v[(bits>>i)&1])
  for(const paint of paints)for(const glaze of Object.keys(glazes))for(const lobes of [0,6,8,10])for(const quality of Object.keys(qualities)){
    const rw={...r,paint,glaze,lobes,quality},c=imprint(rw)
    assert.deepEqual(recipe(readMark(c.toLowerCase().replaceAll('-',' '))),rw)
    assert(!saved.has(c));saved.add(c);count++
  }
}
// A single opaque pixel. The wheel never attempts to decode uploaded pixel data.
const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'))
const yes=markCard(png,visit)
assert(isCard(yes))
assert.deepEqual(recipe(readCard(yes)),visit)
assert.deepEqual(recover(yes),visit)
assert.throws(()=>readCard(yes.subarray(0,yes.length-3)))
assert.throws(()=>readCard(png))
const broken=yes.slice()
broken[55]^=1;assert.throws(()=>recover(broken))
const long=yes.slice()
long[33]=255;assert.throws(()=>recover(long))
console.log(count,'round trips,',seen,'substitutions or swaps rejected. Traveller',mark)
