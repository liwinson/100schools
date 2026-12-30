// Verify and freeze public links only. The live /library-api/ reader takes priority.
// node tools/academy-index.mjs <directory with public source pages> [--save]
import {racks,collect,publicLink} from '../library/catalog.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file=x=>readFileSync(process.argv[2]+'/'+x,'utf8');
const aliases={main:'english',history:'readall',portraits:'companions',archives:'textarchives'};
const registry={};
for(const id of Object.keys(racks)){
 const source=id==='textbooks'?readFileSync('library/textbooks.json','utf8'):file(aliases[id]||id);
 const data=collect(id,source,1,id==='quad'?file('third'):'');
 registry[id]=data;
 for(let page=2;page<=data.pages;page++)registry[id+'/'+page]=collect(id,file('all'+page),page);
 const shelf=Object.values(registry).filter(d=>d.id===id);
 const links=shelf.flatMap(d=>d.list).map(e=>e.url);
 assert.equal(links.length,data.total);assert.equal(new Set(links).size,data.total);
 assert(links.every(publicLink));assert(shelf.every(d=>d.list.every(e=>(!e.edition||publicLink(e.edition))&&(!e.plain||publicLink(e.plain)))));
 console.log(id,data.total,data.pages,'pages',data.list[0]?.name,shelf.at(-1).list.at(-1)?.name);
}
if(process.argv.includes('--save'))writeFileSync('site/registry.json',JSON.stringify(registry)+'\n');
