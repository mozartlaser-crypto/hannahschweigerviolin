/* ============================================================
   animations.js — GSAP Animation System (no Lenis, no cursor)
   ============================================================ */

window.SiteAnimations = (function () {
  'use strict';

  // ── Page Fade-In ──────────────────────────────────────────
  function pageEnter() {
    document.body.style.opacity = '0';
    // Small rAF delay ensures repaint before transitioning
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.style.transition = 'opacity 0.55s ease';
        document.body.style.opacity    = '1';
      });
    });
  }

  // ── Page Transition Out ───────────────────────────────────
  function initPageTransitions() {
    document.addEventListener('click', e => {
      const a    = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href) return;

      // Skip: anchors, external, mail, tel, new tab
      if (
        href.startsWith('#')      ||
        href.startsWith('http')   ||
        href.startsWith('mailto') ||
        href.startsWith('tel')    ||
        href.startsWith('/')      ||
        a.target === '_blank'
      ) return;

      e.preventDefault();
      document.body.style.transition = 'opacity 0.3s ease';
      document.body.style.opacity    = '0';
      setTimeout(() => { window.location.href = href; }, 300);
    });
  }

  // ── Hero Animation (index.html only) ─────────────────────
  function heroAnimate() {
    if (!window.gsap) return;
    const tl = gsap.timeline({ delay: 0.2 });

    tl.from('.hero-eyebrow', {
      y: 28, opacity: 0,
      duration: 1.0, ease: 'power3.out',
    })
    .from('.hero-name', {
      y: 70, opacity: 0, skewY: 1.8,
      duration: 1.5, ease: 'power4.out',
    }, '-=0.65')
    .from('.hero-title', {
      y: 30, opacity: 0,
      duration: 0.9, ease: 'power3.out',
    }, '-=0.9')
    .from('.hero-subtitle', {
      y: 22, opacity: 0,
      duration: 0.85, ease: 'power2.out',
    }, '-=0.7')
    .from('.hero-cta > *', {
      y: 18, opacity: 0, stagger: 0.12,
      duration: 0.7, ease: 'power2.out',
    }, '-=0.6')
    .from('.hero-scroll-hint', {
      opacity: 0, y: 10,
      duration: 0.7, ease: 'power2.out',
    }, '-=0.3');

    return tl;
  }

  // ── 3D Card Tilt on Hover ─────────────────────────────────
  function init3DCardTilt() {
    const cards = document.querySelectorAll('.perf-card, .img-wrap, .about-img-inner');
    if (!window.gsap) return;

    cards.forEach(card => {
      card.style.transformStyle  = 'preserve-3d';
      card.style.perspective     = '800px';

      card.addEventListener('mousemove', e => {
        const rect   = card.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = (e.clientX - cx) / (rect.width  / 2);
        const dy     = (e.clientY - cy) / (rect.height / 2);
        const rotY   =  dx * 6;   // ±6°
        const rotX   = -dy * 4;   // ±4°

        gsap.to(card, {
          rotateX: rotX, rotateY: rotY,
          scale: 1.025,
          duration: 0.4, ease: 'power2.out',
          overwrite: 'auto',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0, rotateY: 0, scale: 1,
          duration: 0.6, ease: 'power3.out',
          overwrite: 'auto',
        });
      });
    });
  }

  // ── 3D Scroll Reveals ─────────────────────────────────────
  function init3DScrollReveals() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // ── Standard reveals ──────────────────────────────────
    gsap.utils.toArray('.reveal-up').forEach(el => {
      gsap.fromTo(el,
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        }
      );
    });

    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.1, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        }
      );
    });

    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.fromTo(el,
        { x: -36, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' } }
      );
    });

    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.fromTo(el,
        { x: 36, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' } }
      );
    });

    gsap.utils.toArray('.reveal-scale').forEach(el => {
      gsap.fromTo(el,
        { scale: 0.93, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' } }
      );
    });

    // ── 3D perspective flip-up for section headings ────────
    gsap.utils.toArray('h2.t-section, h2.t-sub').forEach(el => {
      gsap.fromTo(el,
        { rotateX: 18, y: 40, opacity: 0, transformOrigin: 'top center' },
        {
          rotateX: 0, y: 0, opacity: 1,
          duration: 1.2, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        }
      );
    });

    // ── Stagger children ───────────────────────────────────
    gsap.utils.toArray('.stagger-group').forEach(group => {
      const children = group.querySelectorAll('.stagger-child');
      gsap.fromTo(children,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.85, ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: { trigger: group, start: 'top 85%' },
        }
      );
    });

    // ── Parallax images ────────────────────────────────────
    gsap.utils.toArray('.parallax-img').forEach(img => {
      gsap.to(img, {
        yPercent: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.img-wrap') || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });
    });

    // ── 3D image reveal (tilt-in from angle) ───────────────
    gsap.utils.toArray('.about-img-inner, .featured-perf__img').forEach((el, i) => {
      gsap.fromTo(el,
        {
          rotateY: i % 2 === 0 ? -12 : 12,
          scale: 0.93,
          opacity: 0,
        },
        {
          rotateY: 0, scale: 1, opacity: 1,
          duration: 1.4, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        }
      );
    });

    // ── Performance card stagger ───────────────────────────
    gsap.utils.toArray('.perf-grid').forEach(grid => {
      gsap.fromTo(grid.querySelectorAll('.perf-card'),
        { y: 50, opacity: 0, rotateX: 8, transformOrigin: 'top center' },
        {
          y: 0, opacity: 1, rotateX: 0,
          duration: 0.9, ease: 'power3.out',
          stagger: 0.13,
          scrollTrigger: { trigger: grid, start: 'top 85%' },
        }
      );
    });

    // ── Resume items slide ─────────────────────────────────
    gsap.utils.toArray('.resume-item').forEach((item, i) => {
      gsap.fromTo(item,
        { x: -24, opacity: 0 },
        {
          x: 0, opacity: 1,
          duration: 0.75, ease: 'power2.out',
          delay: (i % 5) * 0.06,
          scrollTrigger: { trigger: item, start: 'top 92%' },
        }
      );
    });

    // ── Repertoire grid ────────────────────────────────────
    gsap.utils.toArray('.repertoire-item').forEach((item, i) => {
      gsap.fromTo(item,
        { y: 16, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.55, ease: 'power2.out',
          delay: (i % 10) * 0.03,
          scrollTrigger: { trigger: item, start: 'top 95%' },
        }
      );
    });

    // ── Quote text cinematic reveal ────────────────────────
    gsap.utils.toArray('.quote-text').forEach(el => {
      gsap.fromTo(el,
        { y: 36, opacity: 0, rotateX: 6, transformOrigin: 'bottom center' },
        {
          y: 0, opacity: 1, rotateX: 0,
          duration: 1.3, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        }
      );
    });

    // ── Book chapters ──────────────────────────────────────
    gsap.utils.toArray('.book-chapter').forEach(ch => {
      gsap.fromTo(ch,
        { x: -28, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: ch, start: 'top 88%' } }
      );
    });

    gsap.utils.toArray('.book-excerpt').forEach(el => {
      gsap.fromTo(el,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' } }
      );
    });

    // ── Line grow ──────────────────────────────────────────
    gsap.utils.toArray('.line-grow').forEach(el => {
      gsap.fromTo(el,
        { scaleX: 0, transformOrigin: 'left' },
        { scaleX: 1, duration: 1.4, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' } }
      );
    });

    // ── Count-up numbers ───────────────────────────────────
    gsap.utils.toArray('.count-up').forEach(el => {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const obj    = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 2.0, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate() { el.textContent = Math.round(obj.val) + suffix; },
      });
    });

    // ── Floating ambient elements (persistent) ────────────
    gsap.utils.toArray('.float-ambient').forEach((el, i) => {
      gsap.to(el, {
        y: -14 - i * 3,
        duration: 2.5 + i * 0.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: i * 0.3,
      });
    });

    // ── Sidebar blocks ────────────────────────────────────
    gsap.utils.toArray('.sidebar-block').forEach((el, i) => {
      gsap.fromTo(el,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          delay: i * 0.08,
          scrollTrigger: { trigger: el, start: 'top 90%' } }
      );
    });

    // ── Gallery items ─────────────────────────────────────
    gsap.utils.toArray('.gallery-item, .mosaic-item').forEach((el, i) => {
      gsap.fromTo(el,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out',
          delay: (i % 6) * 0.07,
          scrollTrigger: { trigger: el, start: 'top 92%' } }
      );
    });
  }

  // ── Scroll hint animation ─────────────────────────────────
  function initScrollHint() {
    const hint = document.querySelector('.hero-scroll-hint');
    if (!hint || !window.gsap) return;

    gsap.to(hint, {
      y: 10, duration: 1.15, ease: 'sine.inOut', yoyo: true, repeat: -1,
    });

    window.addEventListener('scroll', () => {
      hint.style.opacity = window.scrollY > 80 ? '0' : '1';
      hint.style.transition = 'opacity 0.4s';
    }, { passive: true });
  }

  // ── Public Init ───────────────────────────────────────────
  function init(options = {}) {
    pageEnter();
    initPageTransitions();

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      init3DScrollReveals();
      init3DCardTilt();
    }

    if (options.hero) heroAnimate();
    initScrollHint();
  }

  return { init, heroAnimate };

})();