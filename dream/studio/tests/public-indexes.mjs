import assert from 'node:assert/strict';
import {paragraphs} from '../library/catalog.mjs';
const index='https://hundredschools.org/text/';
const url='https://raw.githubusercontent.com/liwinson/100schools/3768e10b67bc0b467aaf5aebea837fb9f37aacd5/text-archive/downloads/README.md';
const recaps='https://tea.hundredschools.org/api/v1/recaps';
const check=async target=>{
 const res=await fetch(target,{method:'GET',credentials:'omit',redirect:'manual',cache:'no-store',referrerPolicy:'no-referrer',headers:{'User-Agent':'HundredSchools-Dream/1.0 (+https://dream.hundredschools.org/)'}});
 console.log(target.split('/').slice(-1)[0], res.status,res.headers.get('Content-Type'),res.headers.get('Location')?.slice(0,110),res.headers.get('x-frame-options'));
 if(!res.ok)return;
 if(target===recaps){
   let response=await res.json();
   assert(Array.isArray(response.recaps)&&response.recaps.every(i=>typeof i.title==='string'&&typeof i.body==='string'));
   console.log('published index only',response.recaps.length,response.recaps.reduce((v,i)=>v+i.body.length,0));return;
 }
 const txt=await res.text();
 console.log('metadata',txt.length,txt.match(/<title>(.*?)<\/title>/)?.[1],txt.match(/<main[^>]*>/)?.[0]?.slice(0,90),txt.match(/<html[^>]*>/)?.[0]?.slice(0,90));
 try{console.log('Read',paragraphs(txt,target).length)}catch(e){console.log('Cannot open via text reader',e.message);}
};
for(const target of [index,url,recaps])await check(target);
