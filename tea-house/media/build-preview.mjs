import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
const read = p => readFileSync(new URL(p,import.meta.url),'utf8');
const upstream = read('./node_modules/heic-to/src/lib/libheif-without-unsafe-eval.js');
if (!upstream.startsWith('// Build from libheif 1.23.7') || !upstream.includes('export default buildLibheif')) throw Error('Unexpected HEIF module');
const license = [
  'Tea House HEIC preview decoder. Library sources and build scripts:',
  'heic-to v1.6.7 (LGPL 3.0): https://github.com/hoppergee/heic-to/tree/v1.6.7',
  'https://registry.npmjs.org/heic-to/-/heic-to-1.6.7.tgz',
  'libheif v1.23.7 (LGPL 3.0): https://github.com/strukturag/libheif/tree/v1.23.7',
  'libde265 v1.0.16 (LGPL 3.0): https://github.com/strukturag/libde265/tree/v1.0.16',
  'Original compiled library distributed with heic-to. Adaptation: default export removed for a classic Worker.',
  'The library may be replaced by changing buildLibheif. See below for full license terms.',
  read('./node_modules/heic-to/LICENSE'),
  read('./GPL-3.txt'),
].join('\n');
const code = '/*!\n' + license.replaceAll('*/','* /') + '\n*/\n' +
 upstream.replace('export default buildLibheif', '') + '\n' + read('./heic-handler.js');
writeFileSync(fileURLToPath(new URL('./heic-worker.js',import.meta.url)), code);
console.log('HEIF Worker bytes',Buffer.byteLength(code),'gzip',gzipSync(code).length);
