/* ============================================================
   header.js — Dynamic Navigation Injection
   All HTML files must live in the same directory.
   Edit NAV_LINKS here to update navigation site-wide.
   ============================================================ */

(function () {
  'use strict';

  const NAV_LINKS = [
    { href: 'index.html',        label: 'Home' },
    { href: 'about.html',        label: 'About' },
    { href: 'resume.html',       label: 'Résumé' },
    { href: 'performances.html', label: 'Performances' },
    { href: 'book.html',         label: 'Book' },
  ];

  const CONTACT_LINKS = [
    { href: 'mailto:contact@hannahschweiger.com', label: 'Email' },
    { href: 'https://instagram.com',              label: 'Instagram' },
  ];

  function getActivePage() {
    const file = window.location.pathname.split('/').pop();
    return (!file || file === '') ? 'index.html' : file;
  }

  function buildItems(links, activePage) {
    return links.map(({ href, label }) => {
      const active = href === activePage ? ' nav-active' : '';
      return `<li><a href="${href}" class="${active.trim()}">${label}</a></li>`;
    }).join('');
  }

  function buildHeader() {
    const active = getActivePage();
    return `
      <header id="site-header">
        <nav class="nav-inner" role="navigation" aria-label="Main navigation">
          <a href="index.html" class="nav-logo">Hannah Schweiger</a>
          <ul class="nav-links" role="list">${buildItems(NAV_LINKS, active)}</ul>
          <button class="nav-burger" aria-label="Open menu" aria-expanded="false" aria-controls="nav-mobile">
            <span></span><span></span><span></span>
          </button>
        </nav>
      </header>

      <div id="nav-mobile" class="nav-mobile" role="dialog" aria-modal="true">
        <button class="nav-mobile-close" aria-label="Close menu">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="1" y1="1" x2="21" y2="21" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            <line x1="21" y1="1" x2="1" y2="21" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          </svg>
        </button>
        <ul class="nav-mobile-links" role="list">${buildItems(NAV_LINKS, active)}</ul>
        <div class="nav-mobile-bottom">
          ${CONTACT_LINKS.map(c => `<a href="${c.href}">${c.label}</a>`).join('')}
        </div>
      </div>`;
  }

  function inject() {
    const mount = document.getElementById('header-mount');
    if (mount) {
      mount.outerHTML = buildHeader();
    } else {
      document.body.insertAdjacentHTML('afterbegin', buildHeader());
    }
  }

  function initScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const update = () => header.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initMobileMenu() {
    const burger = document.querySelector('.nav-burger');
    const menu   = document.getElementById('nav-mobile');
    if (!burger || !menu) return;

    let open = false;
    const toggle = () => {
      open = !open;
      burger.classList.toggle('is-open', open);
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    const closeBtn = menu.querySelector('.nav-mobile-close');

    burger.addEventListener('click', toggle);
    if (closeBtn) closeBtn.addEventListener('click', toggle);
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      if (open) toggle();
    }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggle(); });
  }

  function init() {
    inject();
    initScroll();
    initMobileMenu();
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();

})();