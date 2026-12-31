// The learning exercise needs only Node. Run this from any folder.
import {strict as assert} from 'node:assert'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync as read,existsSync,writeFileSync as write,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {recover,forms,turn} from './turn.mjs'
import {imprint} from './postmark.mjs'

const here=fileURLToPath(new URL('.',import.meta.url))
const scratch=mkdtempSync(join(tmpdir(),'kiln-test-'))
const code='0Q6W-4YSX-MFA4'
const sha='87ff73fead44f8b3f593af82c1ab35602cb9048be83389906061a977b15a1f8f'
function call(input,out,fail=''){
  const v=spawnSync(process.execPath,[join(here,'throw.mjs'),input,out],{cwd:scratch,encoding:'utf8'})
  if(fail){assert.equal(v.status,1);assert(v.stderr.includes(fail),v.stderr);return}
  assert.equal(v.status,0,v.stderr)
}
try{
  const refs=join(here,'examples','Traveller.json')
  const got=f=>read(join(scratch,f))
  call(code,'with space/Test.glb')
  const glb=got('with space/Test.glb')
  assert.equal(glb.length,197596)
  assert.equal(createHash('sha256').update(glb).digest('hex'),sha)
  assert.equal(imprint(recover(glb)),code)
  assert.deepEqual(got('with space/Test.json'),read(refs))
  for(const input of [refs,code.toLowerCase().replaceAll('-',''),'with space/Test.glb','with space/Test.json']){
    call(input,'copy.glb')
    assert.deepEqual(got('copy.glb'),glb)
  }
  for(const key of Object.keys(forms)){
    call(key,key+'.glb')
    const m=turn(recover(got(key+'.glb')))
    assert(m.index.length>0)
  }
  call('copy.json','copy.glb','different output')
  call('copy.glb','copy.glb','different output')
  call('Cup','copy.glb','Would replace')
  call(code.slice(0,-1)+'5','wrong.glb','Check all twelve')
  assert(!existsSync(join(scratch,'wrong.glb')))
  write(join(scratch,'old.json'),'hand-edited')
  call('Moon','old.glb','Would replace')
  assert(!existsSync(join(scratch,'old.glb')))
  assert.equal(got('old.json').toString(),'hand-edited')
  assert.deepEqual(got('copy.glb'),glb)
  console.log('PASS',Object.keys(forms).length,'shapes · code · JSON · GLB · refusal to overwrite ·',sha)
}finally{rmSync(scratch,{recursive:true})}
