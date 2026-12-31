// A small, dependency-free command line for the same wheel as the book.
import {turn,pack,string,recover,preset,forms,recipe} from './turn.mjs'
import {readMark,imprint} from './postmark.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync,lstatSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

const help=`Make one GLB and its JSON recipe. The packaged reference wraps are the default.
  node throw.mjs Cup build/MyCup.glb
  node throw.mjs 0Q6W-4YSX-MFA4 build/Traveller.glb
  node throw.mjs examples/Traveller.json build/Preview.glb build/paper
Inputs: ${Object.keys(forms).join(' · ')}, a postcard code, or a Kiln JSON, PNG or GLB.
Choose a fresh output name. Repeating a build with identical bytes is safe.`
function main(){
  const args=process.argv.slice(2)
  if(args[0]==='--help'||args[0]==='-h'){console.log(help);return}
  if(args.length<2||args.length>3)throw Error(help)
  const [src,out,library=fileURLToPath(new URL('art/wrap/',import.meta.url))]=args
  if(!/\.glb$/i.test(out))throw Error('Choose a .glb output.')
  const json=out.replace(/\.glb$/i,'.json')
  let r
  if(Object.hasOwn(forms,src))r=preset(src)
  else if(/^[a-z0-9]{4}[-. ]?[a-z0-9]{4}[-. ]?[a-z0-9]{4}$/i.test(src))r=recipe(readMark(src))
  else{
    if([json,out].some(f=>resolve(f)===resolve(src)))throw Error('Keep the original. Choose a different output name.')
    const st=lstatSync(src)
    if(!st.isFile()||st.size>4*1024*1024)throw Error('Use a regular Kiln recipe, wheel GLB or postcard up to 4 MiB.')
    r=recover(read(src))
  }
  const paint=join(library,r.paint+'.jpg')
  if(!existsSync(paint))throw Error('Missing '+paint+'. Use the supplied art/wrap folder, or run python papers.py and pass build/paper.')
  const model=turn(r),bytes=Buffer.from(pack(model,read(paint)))
  const pairs=[[out,bytes],[json,Buffer.from(string(r))]]
  const todo=pairs.filter(([path,b])=>{
    const st=lstatSync(path,{throwIfNoEntry:false})
    if(!st)return true
    if(!st.isFile()||st.size!==b.length||!b.equals(read(path)))throw Error('Would replace '+path+'. Choose a fresh name.')
    return false
  })
  mkdirSync(dirname(out),{recursive:true})
  for(const [path,b] of todo)write(path,b,{flag:'wx'})
  console.log(out,model.index.length/3,'triangles',bytes.length,'bytes',createHash('sha256').update(bytes).digest('hex'))
  console.log(json,imprint(r))
}
try{main()}catch(error){console.error(error.message);process.exitCode=1}
