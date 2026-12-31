/* A quiet invitation. Draw the user's actual vessel, at a standard lens setting.
 * A visitor's optional line of text goes only to pixels. The sole metadata field
 * we add to the PNG holds the same twelve symbols that we print along the foot. */
import {imprint,markCard,readMark} from './postmark.mjs'
import {tableCheck} from './guest.mjs'
import {recipe} from './turn.mjs'
import {$} from './common.mjs'
const captions={
  River:['Across the','water','The last boat has a place for you.'],
  Wings:['Follow the','swallows','The river turns. The birds remember.'],
  Plum:['After the','snow','One warm branch is enough for spring.'],
  Bare:['Room for','light','The part I saved for you is empty.']
}
function track(ctx,s,x,y,gap){
  for(const c of s){ctx.fillText(c,x,y);x+=ctx.measureText(c).width+gap}
}
function fit(d,s,x,y,w,size,family,colour){
  d.fillStyle=colour
  d.font=size+'px '+family
  if(d.measureText(s).width>w)d.font=Math.floor(size*w/d.measureText(s).width)+'px '+family
  d.fillText(s,x,y,w)
}
function stamp(d,x,y,s){
  d.save();d.translate(x,y);d.scale(s,s)
  d.lineWidth=1.5;d.strokeStyle='#efcb8d'
  d.lineJoin=d.lineCap='round'
  d.stroke(new Path2D('M3 3h34v34H3zM7 26l9-13 6 8 4-5 7 10M8 30h24M14 33h12'))
  d.beginPath();d.arc(10.3,10.4,3.1,0,Math.PI*2);d.stroke();d.restore()
}
function face(c,p,plate,text){
  const w=c.width,h=c.height,d=c.getContext('2d'),r=p.r
  const gold='#f3cf8e',cream='#ffefd1',mist='#d0e4d9',roman='Roman, Georgia, serif',italic='Italic, Georgia, serif',body='Sans, Arial, sans-serif'
  const [intro,name,line]=captions[r.paint]
  d.fillStyle='#0c2323';d.fillRect(0,0,w,h)
  if(plate.naturalWidth){
    const k=Math.max(w/plate.width,h/plate.height)
    d.drawImage(plate,(w-k*plate.width)*.5,(h-k*plate.height)*.5,k*plate.width,k*plate.height)
  }
  const wash=d.createLinearGradient(0,h,w,.7*h)
  for(const [a,b] of [[0,'#081d20e8'],[.35,'#0b2329db'],[.74,'#1f403348'],[1,'#0916245c']])wash.addColorStop(a,b)
  d.fillStyle=wash;d.fillRect(0,0,w,h)
  const light=d.createRadialGradient(952,388,21,963,378,534)
  light.addColorStop(0,'#ffdc9290');light.addColorStop(.52,'#ffe8a326');light.addColorStop(1,'#ffe8a300')
  d.fillStyle=light;d.fillRect(0,0,w,h)
  const shade=d.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'#07182466');shade.addColorStop(.28,'#162c2500')
  shade.addColorStop(.57,'#162c2500');shade.addColorStop(.85,'#061b20ac');shade.addColorStop(1,'#061b20')
  d.fillStyle=shade;d.fillRect(0,0,w,h)
  const size=p.flat?664:793
  d.save()
  d.shadowColor='#051e1fba';d.shadowOffsetY=20;d.shadowBlur=35
  d.drawImage(p.view,959-size/2,429-size/2,size,size)
  d.restore()
  d.strokeStyle='#ebc080a6';d.lineWidth=1.4;d.strokeRect(27,27,w-54,h-54)
  d.strokeStyle='#ebc08070';d.lineWidth=1;d.strokeRect(34,34,w-68,h-68)
  for(const i of [0,1])for(const j of [0,1]){
    d.save();d.translate(i?w-27:27,j?h-27:27);d.scale(i?-1:1,j?-1:1)
    d.strokeStyle='#e9c88a';d.lineWidth=2
    d.stroke(new Path2D('M0 43H16V16H43V26H26V0M7 28H0'))
    d.restore()
  }
  stamp(d,87,78,1.34)
  d.fillStyle=cream;d.font='42px '+roman;d.fillText('Dream',155,119)
  d.font='16px Bold, Arial';d.fillStyle=gold;track(d,'HUNDRED SCHOOLS',298,113,4.4)
  d.strokeStyle='#ffdfa191';d.beginPath();d.moveTo(94,220);d.lineTo(155,220);d.stroke()
  d.font='17px Bold, Arial';d.fillStyle=gold
  track(d,tableCheck(p.model)?'FROM MY WHEEL':'AN INVITATION TO TEA',173,226,4.6)
  fit(d,intro,82,353,501,113,roman,cream)
  fit(d,name,86,462,491,121,italic,gold)
  fit(d,line,95,558,534,29,body,cream)
  d.strokeStyle='#f8db9b85';d.beginPath();d.moveTo(94,613);d.lineTo(142,613);d.stroke()
  fit(d,text.trim()||'From the potter’s wheel',94,680,506,39,italic,cream)
  d.beginPath();d.moveTo(94,766);d.lineTo(w-94,766);d.stroke()
  d.fillStyle=gold;d.font='16px Bold, Arial';track(d,'WHEEL CODE',94,812,3.8)
  d.font='35px monospace';d.fillStyle=cream;track(d,imprint(r),93,873,3.4)
  d.textAlign='right'
  fit(d,r.paint+' on '+r.glaze.toLowerCase()+'    /    '+r.height+' mm',w-94,819,675,38,roman,cream)
  fit(d,'Open this PNG on the Dream wheel to turn it again.',w-94,869,750,24,body,mist)
  d.textAlign='left'
}
function suggestCopy(input,feedback){
  input.select()
  feedback.textContent='The code is selected. Copy it to share your shape.'
}
export function postOffice(snap,receive){
  const bg=new Image()
  const url=getComputedStyle(document.documentElement).getPropertyValue('--hills').trim()
  bg.src=url.slice(5,-2)
  const card=$('postcard'),canvas=$('cardFace'),words=$('greeting'),mark=$('mark')
  const log=$('postalStatus'),mail=$('sendCard')
  let p=null
  function paint(){if(p)face(canvas,p,bg,words.value)}
  $('post').onclick=async()=>{
    log.textContent='';mail.disabled=true
    card.showModal();card.scrollTop=0
    try{
      await Promise.all([bg.decode().catch(()=>{}),document.fonts.ready])
      if(!card.open)return
      p=snap()
      paint()
      mark.value=imprint(p.r);mail.disabled=false
    }catch(e){log.textContent='The postcard could not be drawn. Your recipe is still on the wheel.'}
  }
  card.addEventListener('close',()=>{p=null})
  words.oninput=paint
  mail.onclick=()=>{
    if(!p)return
    const r=p.r
    mail.disabled=true
    canvas.toBlob(async b=>{
      try{
        if(!b)throw Error('The browser could not encode this postcard.')
        const bytes=markCard(new Uint8Array(await b.arrayBuffer()),r)
        if(bytes.length>4*1024*1024)throw Error('This picture is too large. Use the printed code instead.')
        const a=document.createElement('a')
        a.download='Dream-'+r.paint+'-'+imprint(r)+'.png'
        a.href=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
        document.body.append(a);a.click();a.remove()
        setTimeout(()=>URL.revokeObjectURL(a.href),60000)
        log.textContent='Send the original PNG or just the code. Both carry your shape.'
      }catch(e){log.textContent=e.message}
      finally{mail.disabled=false}
    },'image/png')
  }
  $('copyMark').onclick=async()=>{
    try{await navigator.clipboard.writeText(mark.value);log.textContent='Copied. Share this code to send your shape.'}
    catch{suggestCopy(mark,log)}
  }
  $('open').onclick=()=>{
    $('openStatus').textContent='';$('openCard').showModal();$('openCard').scrollTop=0
  }
  $('localFile').onclick=()=>{$('openCard').close();$('file').click()}
  $('markForm').onsubmit=e=>{
    e.preventDefault()
    try{
      const v=recipe(readMark($('enterMark').value))
      $('openCard').close();receive(v)
    }catch(e){$('openStatus').textContent=e.message}
  }
}
