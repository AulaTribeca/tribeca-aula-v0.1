/* Pique shares the authenticated sidebar used by desktop and the mobile drawer. */
(() => {
  'use strict';
  if (document.getElementById('pique-menu-style')) return;
  const style = document.createElement('style');
  style.id = 'pique-menu-style';
  style.textContent = `
    #ta276-sidebar #ta276-nav a#pique-menu {
      display:grid!important;grid-template-columns:20px minmax(0,1fr) 16px;
      align-items:center;gap:9px;min-height:44px;width:100%;padding:9px 10px;
      background:#e2f79c!important;color:#163b2d!important;
      border:1px solid #e8f7bc!important;border-radius:7px;
      font:750 14px/1.35 system-ui,sans-serif;letter-spacing:.01em;
      text-decoration:none!important;touch-action:manipulation;
    }
    #ta276-sidebar #ta276-nav a#pique-menu svg{display:block;color:inherit}
    #ta276-sidebar #ta276-nav a#pique-menu:hover{background:#f0ffbc!important}
    #ta276-sidebar #ta276-nav a#pique-menu:focus-visible{outline:2px solid #ffe6a3!important;outline-offset:2px}
    @media(max-width:900px){#ta276-sidebar #ta276-nav a#pique-menu{min-height:46px}}
  `;
  document.head.append(style);

  function place() {
    const home = nav?.querySelector('[data-ta276-route="home"]');
    if (!home || nav.querySelector('#pique-menu')) return;
    const link = document.createElement('a');
    link.className = 'ta276-nav-item';
    link.id = 'pique-menu';
    link.href = './pique.html';
    link.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12.6 1.8 3.9 13c-.55.72-.11 1.55.79 1.55h5.72l-1.6 7.07c-.21.92.86 1.3 1.44.63l10.13-12.4c.52-.65.12-1.54-.71-1.54h-6.15l.72-6c.11-.88-1.09-1.21-1.64-.51Z"/>
      <path d="m19.4 1 .8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8Z"/>
    </svg><span>Pique</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>`;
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
