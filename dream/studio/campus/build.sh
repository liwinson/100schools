#!/usr/bin/env bash
set -euo pipefail
node campus/routes.mjs
npm ci --no-audit --no-fund
ref=ee5542a5524eb5e5e74c1a7a26de01930ca2b86e
git fetch --quiet --depth=1 origin "$ref"
git diff --quiet "$ref" -- scene.js layout.js studio-light.js studio-service.js surfaces.js
for f in site/studio-{light,table,counter,finishes}.webp site/studio-uv.gz site/tea-service.glb; do
  git show "$ref:dream/studio/$f" > "$f"
done
test "$(git hash-object site/campus-v7.png)" = e48e7349af2969fee7d567d091dedd48689795a3
node build.mjs
node --input-type=module <<'EOF'
import {readFile,writeFile} from 'node:fs/promises';
const file=await readFile('Tea-House.html','utf8');
const wasm=await readFile('site/campus.wasm'),map=await readFile('site/campus-v7.png');
if(file.split('./campus-v7.png').length!==2)throw Error('Campus map must have a single offline source.');
const walk=file.replace('<body>','<body><script type="application/octet-stream" id="campus-bytes">'+wasm.toString('base64')+'</script>').replace('./campus-v7.png','data:image/png;base64,'+map.toString('base64'));
await writeFile('Dream-Campus.html',walk);
const middle=Math.ceil(map.length/2);
const dest=i=>'site/campus-map-e48e7349-'+i+'.bin';
await writeFile(dest('a'),map.subarray(0,middle));
await writeFile(dest('b'),map.subarray(middle));
if(!Buffer.concat([await readFile(dest('a')),await readFile(dest('b'))]).equals(map))throw Error('Campus map assembly mismatch');
EOF
wc -c site/campus.wasm site/campus-v7.png site/app.js Dream-Campus.html
