(()=>{
  const $=id=>document.getElementById(id)
  const chapters={Ferry:'The ferryman’s lantern',Wheel:'The potter’s wheel',Kiln:'Old Null’s table',Inspect:'One pot, many editions'}
  const title=document.title
  let generation=0,timer,selected,prevY=0,book
  const e=$('interim')
  const cover=$('cover'),reader=$('reader')
  function home(){
    generation++
    clearTimeout(timer)
    reader.hidden=e.hidden=true
    reader.replaceChildren()
    document.title=title
    cover.hidden=false
    window.scrollTo(0,prevY)
    selected?.focus({preventScroll:true})
    if(book.recipe){
      $('begin').firstElementChild.textContent='Back to the wheel'
      $('invitation').textContent=book.cup?
        'Your cup is waiting on Old Null’s table. You can change its shape on the wheel or send it to a friend on a postcard.':
        'Your work is still on the wheel. Take it to Old Null’s table or send a postcard to a friend.'
    }
    if(book.tasks[2]){
      $('weather').textContent='After the crossing'
      $('invitation').textContent='“You made it,” says Old Null. Long after the boat has gone, there is still a light in the pavilion.'
    }
  }
  async function go(k,start=''){
    if(!Object.hasOwn(chapters,k))return
    const ticket=++generation
    function fail(){
      if(ticket!==generation)return
      reader.replaceChildren()
      $('loading').textContent=book.readChapter?'Couldn’t load this chapter. Return to the cover and try again.':'The chapter did not open. Try a current desktop browser or open '+k+'.html from the kit.'
    }
    if(!cover.hidden){
      prevY=window.scrollY;selected=document.activeElement
    }
    e.hidden=false
    $('loading').textContent='Opening '+chapters[k]+'…'
    reader.replaceChildren()
    cover.hidden=true
    $('cancel').focus({preventScroll:true})
    document.title=chapters[k]+' · Dream'
    try{
      const data=$('page'+k)?.textContent
      const bytes=data?(typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(data):decode(data)):await book.readChapter(k)
      const text=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
      if(ticket!==generation)return
      book.start=start
      const f=document.createElement('iframe')
      f.id='book';f.title=chapters[k];f.allowFullscreen=true
      f.addEventListener('load',()=>{
        if(ticket!==generation||!f.contentDocument?.getElementById('toCover'))return
        clearTimeout(timer)
        e.hidden=true
        book.didOpen?.(f)
        if(!f.contentDocument.querySelector('dialog[open]'))f.contentWindow.focus()
      })
      timer=setTimeout(fail,55000)
      f.srcdoc=text
      reader.hidden=false
      reader.append(f)
    }catch{fail()}
  }
  function decode(s){
    const b=atob(s),a=new Uint8Array(b.length)
    for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i)
    return a
  }
  book=window.kilnShelf={go,home,recipe:null,cup:null,tasks:[false,false,false]}
  $('info').onclick=()=>$('about').showModal()
  $('close').onclick=()=>$('about').close()
  $('cancel').onclick=home
  $('openGift').onclick=()=>go('Wheel','gift')
  $('begin').onclick=()=>go('Wheel')
  for(const b of document.querySelectorAll('[data-page]'))b.onclick=()=>go(b.dataset.page)
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!e.hidden)home()
  })
  const glints=[[38,69],[45,76],[46,72],[52,63],[55,70],[59,71],[68,64],[70,68],[75,71],[78,65],[81,69],[83,72]]
  glints.forEach(([x,y],i)=>{
    const n=document.createElement('i')
    n.style.cssText=`--x:${x}%;--y:${y}%;--span:${5+(9*i%13)*.37}s;--lag:-${(7*i%17)*.84}s`
    document.querySelector('.sparks').append(n)
  })
  document.documentElement.dataset.ready='menu'
})()
