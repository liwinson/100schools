// Import only for HEIF photos. Never transmit or modify the original.
const LIMIT = 8_000_000;
const longestSide = 1600;
function decode(bytes) {
  return new Promise((resolve,reject) => {
    const worker = new Worker('/heic-worker.js');
    const finish = (error, img) => {
      clearTimeout(timeout);
      worker.terminate();
      if (error || !img) reject(new Error('Preview unavailable. Use the original file.'));
      else resolve(img);
    };
    const timeout = setTimeout(() => finish(true), 30000);
    worker.onerror = () => finish(true);
    worker.onmessageerror = () => finish(true);
    worker.onmessage = ({data}) => finish(data.error,data.img);
    worker.postMessage(bytes, [bytes]);
  });
}
async function render(file) {
  if (!(file instanceof Blob) || file.size > LIMIT) throw new Error('Invalid file size');
  let source;
  if (typeof createImageBitmap === 'function') {
    try { source = await createImageBitmap(file); } catch {}
  }
  if (!source) {
    const pixels = await decode(await file.arrayBuffer());
    if (typeof createImageBitmap === 'function') source = await createImageBitmap(pixels);
    else {
      source = document.createElement('canvas');
      source.width=pixels.width; source.height=pixels.height;
      source.getContext('2d').putImageData(pixels,0,0);
    }
  }
  const canvas = document.createElement('canvas');
  try {
    const scale = Math.min(1,longestSide / Math.max(source.width, source.height));
    canvas.width = Math.max(1,Math.round(source.width * scale));
    canvas.height = Math.max(1,Math.round(source.height * scale));
    const ctx = canvas.getContext('2d', {alpha:false});
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    const rendered = await new Promise(done => canvas.toBlob(done,'image/jpeg',0.8));
    if (!rendered) throw Error('Preview unavailable');
    return rendered;
  } finally {
    source.close?.();
    canvas.width=canvas.height=1;
  }
}
// Queue previews so multiple uploads never decode full-resolution images simultaneously.
let queue = Promise.resolve();
export function preview(file) {
  const next = queue.then(() => render(file));
  queue = next.then(() => {}, () => {});
  return next;
}
