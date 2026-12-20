/* Scene study: independent lighting and viewpoint state. No remote services. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const view = el('sceneView');
  if (!view) return;
  const buttons = [...el('sceneButtons').querySelectorAll('button')];
  const duration = el('duration'), slider = el('sceneViewpoint'), pointer = el('scenePointer');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const labels = {day:'Daylight', gold:'Golden hour', night:'After dark'};
  let scene = 'day', frame = 0, pending = 0;
  const clamp = n => Math.max(-100, Math.min(100, n));
  const describe = n => n === 0 ? 'Centered' : `${Math.abs(n)}% ${n < 0 ? 'left' : 'right'}`;
  function announce() { el('sceneStatus').textContent = `${labels[scene]} selected. View ${describe(Number(slider.value)).toLowerCase()}.`; }
  function setScene(next) {
    if (!Object.hasOwn(labels,next)) return;
    scene = next; view.dataset.scene = next; el('sceneTitle').textContent = labels[next];
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === next)));
    announce();
  }
  function setDuration() {
    view.style.setProperty('--duration', `${duration.value}ms`);
    el('durationOut').textContent = motion.matches ? `${duration.value} ms (off)` : `${duration.value} ms`;
  }
  function renderView(n) {
    const v = clamp(n); view.style.setProperty('--view', String(v / 100));
    el('viewLabel').textContent = `View: ${describe(Math.round(v)).toLowerCase()}`;
  }
  function manualView() { const n=Number(slider.value); renderView(n); el('viewpointOut').textContent=describe(n); announce(); }
  function stopTracking() {
    if (frame) cancelAnimationFrame(frame); frame=0; view.classList.remove('is-tracking'); renderView(Number(slider.value));
  }
  function updateAvailability() {
    const available = !motion.matches && fine.matches;
    pointer.disabled = !available;
    if (!available) pointer.checked = false;
    if (!pointer.checked) stopTracking();
    el('sceneMotionNote').textContent = motion.matches ? 'Reduced motion is active. Transitions and pointer tracking are off; the manual slider works instantly.' : !fine.matches ? 'Pointer tracking is unavailable on this device. Use the viewpoint slider.' : 'Use the viewpoint slider on any device. Pointer tracking is optional.';
    setDuration();
  }
  buttons.forEach(b=>b.addEventListener('click',()=>setScene(b.dataset.scene)));
  duration.addEventListener('input',setDuration);
  slider.addEventListener('input',()=>{stopTracking();manualView();});
  pointer.addEventListener('change',()=>{if(!pointer.checked)stopTracking();});
  view.addEventListener('pointermove',e=>{
    if(!pointer.checked||pointer.disabled||e.pointerType==='touch')return;
    const r=view.getBoundingClientRect(); if(!r.width)return;
    pending=clamp(((e.clientX-r.left)/r.width-.5)*200);
    if(!frame) frame=requestAnimationFrame(()=>{frame=0;view.classList.add('is-tracking');renderView(pending);});
  });
  view.addEventListener('pointerleave',stopTracking);
  el('sceneReset').addEventListener('click',()=>{pointer.checked=false;duration.value=600;slider.value=0;stopTracking();setScene('day');setDuration();manualView();});
  motion.addEventListener('change',updateAvailability); fine.addEventListener('change',updateAvailability);
  updateAvailability(); setScene('day'); manualView();
})();
