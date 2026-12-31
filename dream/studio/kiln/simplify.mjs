// Local fork-free meshoptimizer pass. Input/output pipes hold arrays, no filenames.
import {MeshoptSimplifier as simplify} from 'meshoptimizer'
import {readFileSync} from 'node:fs'
await simplify.ready
const row=JSON.parse(readFileSync(0,'utf8'))
const xyz=new Float32Array(row.pos)
const tri=new Uint32Array(row.tri)
const uv=new Float32Array(row.uv)
const lock=new Uint8Array(row.lock)
// Hold the join loops where a collar will be fitted, plus all six bounds.
const [indices,error]=simplify.simplifyWithAttributes(tri,xyz,3,uv,2,[.32,.32],lock,3*row.target,.01,[])
process.stdout.write(JSON.stringify({indices:[...indices],error}))
