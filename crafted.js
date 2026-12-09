/* Small, optional perspective effect on the working project index. No animation until direct pointer input. */
(() => {
 const folio = document.querySelector('[data-folio]');
 if (!folio) return;
 const fine = matchMedia('(hover:hover) and (pointer:fine)');
 const reduce = matchMedia('(prefers-reduced-motion:reduce)');
 const reset = () => { folio.style.setProperty('--folio-x','0deg'); folio.style.setProperty('--folio-y','0deg'); };
 folio.addEventListener('pointermove', e => {
  if (!fine.matches || reduce.matches || e.pointerType !== 'mouse') return;
  const r=folio.getBoundingClientRect();
  folio.style.setProperty('--folio-y', `${((e.clientX-r.left)/r.width-.5)*7}deg`);
  folio.style.setProperty('--folio-x', `${(.5-(e.clientY-r.top)/r.height)*7}deg`);
 });
 folio.addEventListener('pointerleave',reset);
 folio.addEventListener('focusin',reset);
 reduce.addEventListener('change',reset);
 fine.addEventListener('change',reset);
})();
