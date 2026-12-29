// The Tea House · decode one image in an isolated local worker, then discard it.
// The caller supplies bytes. No URLs, cookies, auth tokens or external services.
self.onmessage = async ({data: bytes}) => {
  let heif, decoder, images;
  try {
    if (!(bytes instanceof ArrayBuffer) || bytes.byteLength > 8_000_000) throw Error('Invalid HEIF size');
    heif = buildLibheif();
    decoder = new heif.HeifDecoder();
    images = decoder.decode(bytes);
    const primary = images?.find(i => i.is_primary()) || images?.[0];
    if (!primary) throw Error('No HEIF image');
    const w = primary.get_width(), h = primary.get_height();
    if (w < 1 || h < 1 || w > 16384 || h > 16384 || w * h > 50000000) throw Error('HEIF dimensions too large');
    const pixels = new ImageData(w, h);
    for (let i=3; i < pixels.data.length; i+=4) pixels.data[i]=255;
    const img = await new Promise((resolve, reject) => {
      primary.display(pixels, out => out ? resolve(out) : reject(Error('HEIF not decoded')));
    });
    self.postMessage({img}, [img.data.buffer]);
  } catch {
    self.postMessage({error:true});
  } finally {
    for (const image of images || []) image.free();
    if (decoder?.decoder) heif.heif_context_free(decoder.decoder);
  }
};
