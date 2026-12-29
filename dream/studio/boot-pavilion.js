// One checkpoint per completed resource group, followed by the first art-ready frame.
const checkpoints = new Map([
  ['world', 'Loading the room layout'],
  ['geometry', 'Preparing the pavilion'],
  ['garden', 'Loading the lakeshore'],
  ['wood', 'Loading timber and textiles'],
  ['lacquer', 'Loading the lacquerwork'],
  ['labels', 'Loading the tea caddies'],
  ['rainMaterials', 'Loading the wet stone'],
  ['studio', 'Setting the porcelain in the lamplight']
]);

export function installOpening(parent) {
  const doc = parent.ownerDocument;
  const overlay = parent.querySelector('.dream-opening');
  if (!overlay) return {mark(){}, finish(){}, fail(){}};
  const image = overlay.querySelector('img');
  const stage = overlay.querySelector('.dream-opening__stage');
  const count = overlay.querySelector('.dream-opening__count');
  const meter = overlay.querySelector('progress');
  const completed = new Set();
  let ending = false;
  let cleanupTimer;

  meter.max = checkpoints.size + 1;
  function showProgress(framesReady) {
    const value = framesReady ? meter.max : completed.size;
    const pending = Array.from(checkpoints).find(([key]) => !completed.has(key));
    const message = framesReady ? 'The room is ready' : pending?.[1] || 'Rendering the room';
    meter.value = value;
    count.textContent = value + ' / ' + meter.max;
    if (stage.textContent !== message) stage.textContent = message;
  }
  function remove() {
    ending = true;
    clearTimeout(cleanupTimer);
    overlay.remove();
  }

  showProgress(false);
  image.decoding = 'async';
  image.fetchPriority = 'high';
  image.addEventListener('error', remove, { once: true });
  // build.mjs embeds this literal in the offline edition.
  image.src = './rain-lake.webp';
  parent.append(overlay);

  return {
    mark(key) {
      if (ending || !checkpoints.has(key) || completed.has(key)) return;
      completed.add(key);
      showProgress(false);
    },
    finish() {
      if (ending) return;
      ending = true;
      showProgress(true);
      if (doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        remove();
        return;
      }
      overlay.addEventListener('transitionend', event => {
        if (event.target === overlay && event.propertyName === 'opacity') remove();
      });
      overlay.classList.add('dream-opening--ready');
      // Also remove when a background tab or a browser override skips transitionend.
      cleanupTimer = setTimeout(remove, 240);
    },
    fail: remove
  };
}
