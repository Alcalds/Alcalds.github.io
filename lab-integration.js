/* Let the browser own URL history. Reopen the mobile directory on Back. */
(() => {
  const index = document.getElementById('experiment-index');
  const menu = document.getElementById('menuButton');
  const nav = document.getElementById('navMenu');
  const wide = matchMedia('(min-width:881px)');
  function syncIndex() {
    if (location.hash === '#experiment-index' || wide.matches) index.open = true;
    index.querySelectorAll('a').forEach(link => {
      if (link.hash === location.hash) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  syncIndex();
  wide.addEventListener('change', syncIndex);
  window.addEventListener('hashchange', syncIndex);
  document.addEventListener('focusin', e => {
    if (menu.getAttribute('aria-expanded') === 'true' && e.target !== menu && !nav.contains(e.target)) menu.click();
  });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const link = e.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (target === index) {
      index.open = true;
      index.querySelector('summary').focus({preventScroll:true});
    } else if (target.hasAttribute('tabindex')) target.focus({preventScroll:true});
  });
})();
