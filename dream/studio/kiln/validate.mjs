// Revalidate final files, not the generator's in-memory meshes.
import validator from 'gltf-validator'
import {readFileSync as read,writeFileSync as write,existsSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const report={}
const files=process.argv.slice(2)
if(!files.length)for (const dir of ['','master/','play/','relay/','external/','study/']) {
  if(!existsSync('build/'+dir))continue
  for(const file of readdirSync('build/'+dir))if(file.endsWith('.glb'))files.push(dir+file)
}
for(const file of files.sort()){
  if(file.includes('..') || !file.endsWith('.glb')) throw new Error(file)
  const bytes=read('build/'+file)
  const r=await validator.validateBytes(new Uint8Array(bytes),{uri:file,maxIssues:150,writeTimestamp:false})
  const {numErrors:errors,numWarnings:warnings,numInfos:info,messages}=r.issues
  const tri=r.info?.totalTriangleCount, draws=r.info?.drawCallCount
  const summary={},examples={}
  for(const a of messages){
    summary[a.code]=(summary[a.code]||0)+1
    if(a.severity<2) examples[a.code]??={message:a.message,pointer:a.pointer}
  }
  console.log(file,tri,draws,errors,warnings,info,Object.keys(summary).join(','))
  report[file]={errors,warnings,info,tri,draws,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,summary,examples}
  if((errors||warnings)&&!['external/Meshy.glb','external/Tripo.glb'].includes(file))process.exitCode=1
}
write(process.argv.length>2?'build/single-validation.json':'build/validation.json',JSON.stringify({validator:validator.version(),files:report},null,2)+'\n')
