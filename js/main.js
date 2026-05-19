/* ============================================================
   main.js — Page Init Coordinator
   ============================================================ */

(function () {
  'use strict';

  function init() {
    const page   = document.body.dataset.page || 'default';
    const isHome = page === 'home';

    // ── Animations ────────────────────────────────────────
    if (window.SiteAnimations) {
      SiteAnimations.init({ hero: isHome });
    }

    // ── Three.js (homepage only) ───────────────────────────
    if (isHome && window.ThreeScene) {
      requestAnimationFrame(() => ThreeScene.init('hero-canvas'));
    }

    // ── Ticker duplication ─────────────────────────────────
    const ticker = document.querySelector('.ticker-track');
    if (ticker) {
      const inner = ticker.innerHTML;
      ticker.innerHTML = inner + inner;
    }

    // ── Anchor smooth scroll ───────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id  = a.getAttribute('href').slice(1);
        const el  = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        const top = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });

    // ── Lazy image fade-in ─────────────────────────────────
    if ('IntersectionObserver' in window) {
      const imgs = document.querySelectorAll('img[data-src]');
      const obs  = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          img.src   = img.dataset.src;
          img.removeAttribute('data-src');
          img.addEventListener('load', () => { img.style.opacity = '1'; });
          obs.unobserve(img);
        });
      }, { rootMargin: '100px' });

      imgs.forEach(img => {
        img.style.opacity    = '0';
        img.style.transition = 'opacity 0.7s ease';
        obs.observe(img);
      });
    }

    // ── Back to top ────────────────────────────────────────
    const backTop = document.querySelector('.back-top');
    if (backTop) {
      backTop.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: 'smooth' })
      );
    }

    // ── Resume PDF download ────────────────────────────────
    const pdfBtn = document.getElementById('download-resume');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        // Replace with actual PDF link, e.g.:
        // window.open('assets/HannahSchweiger_CV.pdf', '_blank');
        alert('Replace this handler with the actual PDF path in main.js');
      });
    }
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();

})();