import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
await build({absWorkingDir:root,entryPoints:['zip-client.mjs'],bundle:true,minify:true,format:'iife',platform:'browser',target:'es2022',outfile:'zip-client.js',
  banner:{js:'/*!\n'+readFileSync(root+'../node_modules/fflate/LICENSE','utf8')+'\n*/'}});
