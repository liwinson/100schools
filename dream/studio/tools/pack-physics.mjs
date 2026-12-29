import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
const pkg=JSON.parse(await readFile('node_modules/@dimforge/rapier3d-compat/package.json','utf8'));
if(!pkg.module)throw Error('The pinned Rapier distribution has no ESM entry');
const entry='./node_modules/@dimforge/rapier3d-compat/'+pkg.module;
const contents='import * as api from '+JSON.stringify(entry)+';export default (typeof api.init==="function"?api:api.default);';
await build({stdin:{contents,resolveDir:process.cwd(),sourcefile:'rapier-entry.js'},outfile:'site/studio-rapier.js',bundle:true,format:'esm',target:'es2020',minify:true,legalComments:'inline'});
