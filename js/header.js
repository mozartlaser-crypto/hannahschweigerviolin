/* ============================================================
   header.js — Dynamic Navigation Injection
   Edit nav links here; all pages update automatically.
   ============================================================ */

(function () {
  'use strict';

  // ── Navigation Data ──────────────────────────────────────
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

  // ── Detect active page ───────────────────────────────────
  function getActivePage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path === '' ? 'index.html' : path;
  }

  // ── Build nav link items ─────────────────────────────────
  function buildNavItems(links, activePage, mobile = false) {
    return links.map(({ href, label }) => {
      const isActive = href === activePage ? ' nav-active' : '';
      return `<li><a href="${href}" class="${isActive.trim()}">${label}</a></li>`;
    }).join('\n');
  }

  // ── Resolve relative path ────────────────────────────────
  // Allows header.js to be dropped into subdirs if needed
  function resolve(href) {
    const depth = window.location.pathname.split('/').length - 2;
    const prefix = depth > 0 ? '../'.repeat(depth) : '';
    return href.startsWith('http') ? href : prefix + href;
  }

  function resolvedLinks(links) {
    return links.map(l => ({ ...l, href: resolve(l.href) }));
  }

  // ── Build full header HTML ───────────────────────────────
  function buildHeader() {
    const active   = getActivePage();
    const links    = resolvedLinks(NAV_LINKS);
    const contacts = resolvedLinks(CONTACT_LINKS);

    return `
      <header id="site-header">
        <nav class="nav-inner" role="navigation" aria-label="Main navigation">

          <!-- Logo / Name -->
          <a href="${resolve('index.html')}" class="nav-logo" aria-label="Hannah Schweiger — Home">
            Hannah Schweiger
          </a>

          <!-- Desktop Links -->
          <ul class="nav-links" role="list">
            ${buildNavItems(links, active)}
          </ul>

          <!-- Hamburger Button -->
          <button class="nav-burger" aria-label="Toggle navigation" aria-expanded="false" aria-controls="nav-mobile">
            <span></span>
            <span></span>
            <span></span>
          </button>

        </nav>
      </header>

      <!-- Mobile Menu Overlay -->
      <div id="nav-mobile" class="nav-mobile" role="dialog" aria-modal="true" aria-label="Mobile navigation">
        <ul class="nav-mobile-links" role="list">
          ${buildNavItems(links, active, true)}
        </ul>
        <div class="nav-mobile-bottom">
          ${contacts.map(c => `<a href="${c.href}">${c.label}</a>`).join('')}
        </div>
      </div>
    `;
  }

  // ── Inject into DOM ──────────────────────────────────────
  function inject() {
    const container = document.getElementById('header-mount');
    if (container) {
      container.innerHTML = buildHeader();
    } else {
      document.body.insertAdjacentHTML('afterbegin', buildHeader());
    }
  }

  // ── Scroll behavior ──────────────────────────────────────
  function initScrollBehavior() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const THRESHOLD = 60;

    function update() {
      const scrolled = window.scrollY > THRESHOLD;
      header.classList.toggle('scrolled', scrolled);
    }

    window.addEventListener('scroll', update, { passive: true });
    update(); // run on load
  }

  // ── Mobile menu toggle ───────────────────────────────────
  function initMobileMenu() {
    const burger = document.querySelector('.nav-burger');
    const menu   = document.getElementById('nav-mobile');
    if (!burger || !menu) return;

    let isOpen = false;

    function open() {
      isOpen = true;
      burger.classList.add('is-open');
      menu.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      isOpen = false;
      burger.classList.remove('is-open');
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    burger.addEventListener('click', () => isOpen ? close() : open());

    // Close on link click
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', close);
    });

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) close();
    });
  }

  // ── Dark-logo pages (sub-pages that start non-dark bg) ──
  function initLogoColor() {
    const header = document.getElementById('site-header');
    if (!header) return;

    // If data-dark-nav attribute exists, make logo dark immediately
    const body = document.body;
    if (body.dataset.darkNav === 'true') {
      header.classList.add('scrolled');
    }
  }

  // ── Init ─────────────────────────────────────────────────
  function init() {
    inject();
    initScrollBehavior();
    initMobileMenu();
    initLogoColor();
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();