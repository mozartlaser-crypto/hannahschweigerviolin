/* ============================================================
   main.js — Page Init Coordinator
   ============================================================ */

(function () {
  'use strict';

  function init() {
    const page = document.body.dataset.page || 'default';
    const isHome = page === 'home';

    // ── Lenis + GSAP animations ────────────────────────────
    if (window.SiteAnimations) {
      SiteAnimations.init({
        hero: isHome,
        transitions: true,
        cursor: true,
      });
    }

    // ── Three.js (homepage only) ───────────────────────────
    if (isHome && window.ThreeScene) {
      // Short delay so canvas is in DOM
      requestAnimationFrame(() => {
        ThreeScene.init('hero-canvas');
      });
    }

    // ── Ticker duplication (for seamless loop) ─────────────
    const ticker = document.querySelector('.ticker-track');
    if (ticker) {
      const clone = ticker.innerHTML;
      ticker.innerHTML = clone + clone; // duplicate for seamless loop
    }

    // ── Smooth anchor scrolling ────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (target && window.SiteAnimations) {
          e.preventDefault();
          const lenis = SiteAnimations.lenis();
          if (lenis) lenis.scrollTo(target, { offset: -80, duration: 1.4 });
        }
      });
    });

    // ── Lazy image fade in ─────────────────────────────────
    if ('IntersectionObserver' in window) {
      const imgs = document.querySelectorAll('img[data-src]');
      const obs  = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.addEventListener('load', () => {
              img.style.opacity = '1';
            });
            obs.unobserve(img);
          }
        });
      }, { rootMargin: '100px' });

      imgs.forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.6s ease';
        obs.observe(img);
      });
    }

    // ── Back to top button ─────────────────────────────────
    const backTop = document.querySelector('.back-top');
    if (backTop) {
      backTop.addEventListener('click', () => {
        const lenis = window.SiteAnimations?.lenis?.();
        if (lenis) {
          lenis.scrollTo(0, { duration: 1.6 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // ── Resume: PDF download placeholder ──────────────────
    const pdfBtn = document.getElementById('download-resume');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        // Replace with actual PDF path when available
        alert('Resume PDF — coming soon. Replace this handler with your actual PDF path.');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();