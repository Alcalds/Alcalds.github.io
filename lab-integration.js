/* Local navigation only; independent experiment state is never reset here. */
(() => {
  'use strict';
  const menu = document.getElementById('menuButton');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      menu.click();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target || !target.hasAttribute('tabindex')) return;
    // Preserve the native URL fragment, scrolling and history behavior.
    target.focus({preventScroll:true});
  });
})();
