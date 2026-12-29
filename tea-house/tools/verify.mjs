import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const manifest = JSON.parse(readFileSync('release-manifest.json','utf8'))
for (const name of ['worker.mjs','tea.wasm','heic.bin']) {
  const data = readFileSync('dist/' + name)
  assert.equal(data.byteLength, manifest[name].size, name + ' size differs')
  const sha = createHash('sha256').update(data).digest('hex')
  assert.equal(sha, manifest[name].sha256, name + ' differs from the release')
  console.log(name, sha, 'matches the recorded release')
}
