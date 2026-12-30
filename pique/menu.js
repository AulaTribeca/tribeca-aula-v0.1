/* Pique shares the authenticated sidebar used by desktop and the mobile drawer. */
(() => {
  'use strict';
  if (window.tribecaPiqueNav) return;
  window.tribecaPiqueNav = true;

  function place() {
    const home = nav?.querySelector('[data-ta276-route="home"]');
    if (!home || nav.querySelector('#pique-menu')) return;
    const link = document.createElement('a');
    link.className = 'ta276-nav-item';
    link.id = 'pique-menu';
    link.href = './pique.html';
    link.setAttribute('aria-label','Pique');
    link.innerHTML = `<svg class="ta274-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7.5 5.5h9c2.6 0 3.9 1.8 4.5 4.5l1 5.2c.7 3.8-2.4 4.6-4.3 2.4l-2.2-2.5h-7l-2.2 2.5C4.4 19.8 1.3 19 2 15.2L3 10c.6-2.7 1.9-4.5 4.5-4.5Z"/>
      <path d="M6 10.4h4m-2-2v4m7-1.1h.1m2.5-2.2h.1"/>
    </svg><span class="ta-pique-wordmark" aria-hidden="true" translate="no">PIQUE</span>`;
    link.addEventListener('click', () => {
      if (document.body.classList.contains('ta276-drawer-open')) document.getElementById('ta276-close')?.click();
    });
    home.after(link);
  }

  // The host can replace the sidebar, the nav, or just its items on a role/language change.
  let rail, nav;
  const navChanges = new MutationObserver(place);
  const railChanges = new MutationObserver(bindNav);
  function bindNav() {
    const next = rail?.querySelector('#ta276-nav');
    if (nav === next) return;
    navChanges.disconnect();
    nav = next;
    if (nav) {
      navChanges.observe(nav, {childList:true});
      place();
    }
  }
  function bindRail() {
    const next = document.getElementById('ta276-sidebar');
    if (rail === next) return;
    railChanges.disconnect();
    rail = next;
    if (rail) railChanges.observe(rail, {childList:true});
    bindNav();
  }
  new MutationObserver(bindRail).observe(document.body, {childList:true});
  bindRail();
})();
