/* Draw fixed vector details once. Only the existing group transforms move. */
(() => {
  const get = id => document.getElementById(id);
  const view = get('sceneView');
  const svg = get('sceneArt');
  const ns = 'http://www.w3.org/2000/svg';
  let seed = 341;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function path(parent, d, fill, opacity = 1) {
    const shape = document.createElementNS(ns, 'path');
    shape.setAttribute('d', d);
    shape.setAttribute('fill', fill);
    shape.setAttribute('opacity', opacity);
    parent.append(shape);
    return shape;
  }
  // Interpolate the horizon and break up the crest with progressively finer detail.
  function silhouette(points) {
    let d = 'M-80 311';
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1];
      const [end, height] = points[i];
      for (let u = x; u < end; u += 3) {
        const v = (u - x) / (end - x);
        const eased = v * v * (3 - 2 * v);
        d += 'L' + u + ' ' + Math.round(y + (height - y) * eased - random() * 9);
      }
    }
    return d + 'L1040 311Z';
  }
  const ridge = get('ridge');
  ridge.children[0].setAttribute('d', silhouette([[-80,150],[100,185],[165,110],[207,137],[249,201],[308,168],[365,206],[400,197],[505,257],[565,238],[624,250],[700,180],[737,190],[803,121],[925,173],[1040,115]]));
  ridge.children[1].setAttribute('d', silhouette([[-80,98],[73,152],[120,146],[173,230],[257,192],[319,249],[375,241],[485,287],[642,278],[705,239],[757,230],[850,171],[914,211],[1040,150]]));
  ridge.children[2].remove();
  const grove = svg.querySelector('.ss-canopy');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 80; i++) {
      const distance = random() * 262;
      const x = side === 1 ? distance : 960 - distance;
      const y = 214 + distance * .28 + random() * 45;
      const size = 12 + random() * 21;
      const foliage = 'M' + x + ' ' + y + 'q-' + size + ' -9 0 -20q12 -24 25 0q19 18 -2 25Z';
      path(grove, foliage, i % 4 ? 'var(--canopy)' : 'var(--bank)', .85);
    }
  }
  const water = get('ripples');
  for (let i = 0; i < 310; i++) {
    const y = 311 + random() * 245;
    const lit = i < 105;
    const x = lit ? 595 + (random() - .5) * (y - 210) * .52 : random() * 960;
    const length = 3 + random() * (y - 270) / 6;
    path(water, 'M' + x + ' ' + y + 'l' + length + ' -1l-' + length * .65 + ' 2Z',
      lit ? 'var(--light)' : i % 2 ? '#fff' : '#102f30', lit ? random() * .83 : random() * .3);
  }
  // Palm fronds share a curved spine and taper toward the tips.
  function palm(x, y, scale, flip) {
    const group = document.createElementNS(ns, 'g');
    group.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + scale * flip + ' ' + scale + ')');
    get('palms').append(group);
    path(group, 'M-122 440Q-94 185 -3 0L4 0Q-76 190 -91 440Z', 'var(--fore)');
    for (let i = 0; i < 11; i++) {
      const dx = (i % 2 ? -1 : 1) * (84 + random() * 156);
      const dy = -80 + i * 25;
      const arc = 100 + random() * 240;
      let blades = '';
      for (let j = 0; j < 37; j++) {
        const t = j / 37;
        const a = t * dx, b = t * dy - arc * t * (1 - t);
        const tip = 8 + Math.sin(t * Math.PI) * (25 + random() * 38);
        blades += 'M' + a + ' ' + b + 'q' + dx * .11 + ' 6 ' + dx * .14 + ' ' + tip + 'Q' + (a + dx * .06) + ' ' + (b + 6) + ' ' + (a - dx * .03) + ' ' + b;
      }
      path(group, blades, i % 3 ? 'var(--fore)' : 'var(--leaf)');
    }
  }
  palm(102, 92, .97, 1);
  palm(895, 149, .76, -1);
  const birds = path(svg.querySelector('.ss-far'), 'M355 115q12 -6 21 3q8 -12 20 -10M395 135q8 -5 14 1q4 -8 14 -8M422 100q7 -3 13 2q4 -7 11 -6', 'none');
  birds.setAttribute('stroke','var(--fore)');
  birds.setAttribute('stroke-width','2.6');
  const slider = get('sceneViewpoint');
  let drag = null;
  view.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || get('scenePointer').checked) return;
    drag = { x:event.clientX, value:Number(slider.value) };
    view.setPointerCapture(event.pointerId);
  });
  view.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    slider.value = drag.value + (event.clientX - drag.x) * 240 / view.clientWidth;
    slider.dispatchEvent(new Event('input'));
  });
  view.addEventListener('lostpointercapture', () => { drag = null; });
  get('depth').addEventListener('change', event => view.classList.toggle('flat', !event.target.checked));
  get('sceneReset').addEventListener('click', () => {
    get('depth').checked = true;
    view.classList.remove('flat');
  });
  const index = get('experiment-index');
  index.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    if (matchMedia("(max-width:880px)").matches) index.open = false;
  }));
  document.querySelectorAll('a[href="#experiment-index"]').forEach(link =>
    link.addEventListener('click', () => { index.open = true; }));
  if (location.hash === '#experiment-index') index.open = true;
})();
