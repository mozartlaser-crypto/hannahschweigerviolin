/* ============================================================
   animations.js — GSAP & Lenis Animation System
   ============================================================ */

window.SiteAnimations = (function () {
  'use strict';

  let lenis;

  // ── Lenis Smooth Scroll ───────────────────────────────────
  function initLenis() {
    lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      mouseMultiplier: 1,
      touchMultiplier: 1.8,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync with GSAP ScrollTrigger if available
    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    return lenis;
  }

  // ── Page Entry Animation ──────────────────────────────────
  function pageEnter() {
    // Fade-in overlay lifts
    const overlay = document.getElementById('page-overlay');
    if (overlay) {
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.9,
        ease: 'power2.inOut',
        onComplete: () => overlay.remove(),
      });
    }
  }

  // ── Hero Animation (index.html) ───────────────────────────
  function heroAnimate() {
    const tl = gsap.timeline({ delay: 0.3 });

    tl.from('.hero-eyebrow', {
      y: 24, opacity: 0,
      duration: 1.0, ease: 'power3.out',
    })
    .from('.hero-name', {
      y: 60, opacity: 0, skewY: 1.5,
      duration: 1.4, ease: 'power4.out',
    }, '-=0.6')
    .from('.hero-title', {
      y: 30, opacity: 0,
      duration: 0.9, ease: 'power3.out',
    }, '-=0.8')
    .from('.hero-subtitle', {
      y: 20, opacity: 0,
      duration: 0.8, ease: 'power2.out',
    }, '-=0.7')
    .from('.hero-cta', {
      y: 16, opacity: 0,
      duration: 0.7, ease: 'power2.out',
    }, '-=0.6')
    .from('.hero-scroll-hint', {
      opacity: 0, duration: 0.6,
    }, '-=0.2');

    return tl;
  }

  // ── Scroll-Triggered Reveal Animations ───────────────────
  function initScrollReveals() {
    if (!window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // Generic reveal-up
    gsap.utils.toArray('.reveal-up').forEach(el => {
      gsap.to(el, {
        y: 0, opacity: 1,
        duration: 1.0, ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Generic reveal
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        duration: 1.1, ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });

    // Reveal left
    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.to(el, {
        x: 0, opacity: 1,
        duration: 1.0, ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
        },
      });
    });

    // Reveal right
    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.to(el, {
        x: 0, opacity: 1,
        duration: 1.0, ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
        },
      });
    });

    // Reveal scale
    gsap.utils.toArray('.reveal-scale').forEach(el => {
      gsap.to(el, {
        scale: 1, opacity: 1,
        duration: 1.0, ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
        },
      });
    });

    // Staggered children
    gsap.utils.toArray('.stagger-group').forEach(group => {
      const children = group.querySelectorAll('.stagger-child');
      gsap.to(children, {
        y: 0, opacity: 1,
        duration: 0.85, ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
        },
      });
    });

    // Add stagger-child defaults
    document.querySelectorAll('.stagger-child').forEach(el => {
      if (!el.style.opacity) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px)';
      }
    });

    // Parallax images
    gsap.utils.toArray('.parallax-img').forEach(img => {
      gsap.to(img, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.img-wrap') || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    // Section number counter animation
    gsap.utils.toArray('.count-up').forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate() {
          el.textContent = Math.round(obj.val) + (el.dataset.suffix || '');
        },
      });
    });

    // Horizontal line grow
    gsap.utils.toArray('.line-grow').forEach(el => {
      gsap.from(el, {
        scaleX: 0, transformOrigin: 'left',
        duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%' },
      });
    });

    // About page: image + text alternating
    gsap.utils.toArray('.about-split').forEach((split, i) => {
      const isReverse = split.classList.contains('reverse');
      const img  = split.querySelector('.about-img');
      const text = split.querySelector('.about-text');

      if (img) {
        gsap.from(img, {
          x: isReverse ? 40 : -40, opacity: 0,
          duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: split, start: 'top 82%' },
        });
      }

      if (text) {
        gsap.from(text, {
          x: isReverse ? -30 : 30, opacity: 0,
          duration: 1.0, ease: 'power3.out',
          delay: 0.15,
          scrollTrigger: { trigger: split, start: 'top 82%' },
        });
      }
    });

    // Performance cards stagger
    gsap.utils.toArray('.perf-grid').forEach(grid => {
      const cards = grid.querySelectorAll('.perf-card');
      gsap.from(cards, {
        y: 40, opacity: 0,
        duration: 0.9, ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: grid, start: 'top 85%' },
      });
    });

    // Resume items
    gsap.utils.toArray('.resume-item').forEach((item, i) => {
      gsap.from(item, {
        x: -20, opacity: 0,
        duration: 0.7, ease: 'power2.out',
        delay: (i % 6) * 0.05,
        scrollTrigger: { trigger: item, start: 'top 92%' },
      });
    });

    // Repertoire grid
    gsap.utils.toArray('.repertoire-item').forEach((item, i) => {
      gsap.from(item, {
        y: 20, opacity: 0,
        duration: 0.6, ease: 'power2.out',
        delay: (i % 8) * 0.04,
        scrollTrigger: { trigger: item, start: 'top 95%' },
      });
    });

    // Gallery items
    gsap.utils.toArray('.gallery-item').forEach((item, i) => {
      gsap.from(item, {
        opacity: 0, scale: 0.97,
        duration: 0.8, ease: 'power2.out',
        delay: (i % 5) * 0.06,
        scrollTrigger: { trigger: item, start: 'top 92%' },
      });
    });

    // Quote reveal
    gsap.utils.toArray('.quote-text').forEach(el => {
      gsap.from(el, {
        y: 30, opacity: 0,
        duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });

    // Book chapters
    gsap.utils.toArray('.book-chapter').forEach((ch, i) => {
      gsap.from(ch, {
        x: -24, opacity: 0,
        duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: ch, start: 'top 88%' },
      });
    });

    // Book excerpt
    gsap.utils.toArray('.book-excerpt').forEach(el => {
      gsap.from(el, {
        y: 24, opacity: 0,
        duration: 1.0, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });
  }

  // ── Nav underline on scroll position ─────────────────────
  function initNavHighlight() {
    const sections = document.querySelectorAll('[data-section]');
    if (!sections.length || !window.ScrollTrigger) return;

    sections.forEach(sec => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: self => {
          if (self.isActive) {
            const id = sec.dataset.section;
            document.querySelectorAll('.nav-links a').forEach(a => {
              a.classList.toggle('nav-active', a.href.includes(id));
            });
          }
        },
      });
    });
  }

  // ── Page transition out ───────────────────────────────────
  function pageExit(callback) {
    const overlay = document.createElement('div');
    overlay.id = 'page-overlay-exit';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0',
      background: 'var(--espresso)',
      zIndex: '9998',
      opacity: '0',
      pointerEvents: 'none',
    });
    document.body.appendChild(overlay);

    gsap.to(overlay, {
      opacity: 1,
      duration: 0.45,
      ease: 'power2.in',
      onComplete: callback,
    });
  }

  // ── Link transition intercept ─────────────────────────────
  function initPageTransitions() {
    // Intercept internal links for smooth page transitions
    document.addEventListener('click', e => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Only internal relative links
      if (
        href.startsWith('#')     ||
        href.startsWith('http')  ||
        href.startsWith('mailto') ||
        href.startsWith('tel')   ||
        anchor.target === '_blank'
      ) return;

      e.preventDefault();
      pageExit(() => {
        window.location.href = href;
      });
    });
  }

  // ── Cursor dot ────────────────────────────────────────────
  function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch

    const dot = document.createElement('div');
    Object.assign(dot.style, {
      position: 'fixed',
      width: '6px', height: '6px',
      background: 'var(--gold)',
      borderRadius: '50%',
      pointerEvents: 'none',
      zIndex: '9998',
      transform: 'translate(-50%, -50%)',
      transition: 'opacity 0.3s, transform 0.15s',
      opacity: '0',
    });
    document.body.appendChild(dot);

    const ring = document.createElement('div');
    Object.assign(ring.style, {
      position: 'fixed',
      width: '32px', height: '32px',
      border: '1px solid rgba(196, 160, 90, 0.35)',
      borderRadius: '50%',
      pointerEvents: 'none',
      zIndex: '9997',
      transform: 'translate(-50%, -50%)',
      transition: 'width 0.35s, height 0.35s, opacity 0.3s, transform 0.12s',
      opacity: '0',
    });
    document.body.appendChild(ring);

    let mx = 0, my = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });

    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });

    // Expand ring on hoverable elements
    document.addEventListener('mouseover', e => {
      const target = e.target.closest('a, button, .perf-card, .img-wrap');
      if (target) {
        ring.style.width   = '52px';
        ring.style.height  = '52px';
        ring.style.borderColor = 'rgba(196, 160, 90, 0.55)';
      } else {
        ring.style.width   = '32px';
        ring.style.height  = '32px';
        ring.style.borderColor = 'rgba(196, 160, 90, 0.35)';
      }
    });

    // Ring follows with lag
    function updateRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      dot.style.left  = mx + 'px';
      dot.style.top   = my + 'px';
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(updateRing);
    }
    updateRing();
  }

  // ── Hero scroll hint bounce ───────────────────────────────
  function initScrollHint() {
    const hint = document.querySelector('.hero-scroll-hint');
    if (!hint) return;

    gsap.to(hint, {
      y: 8,
      duration: 1.1,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });

    // Hide when scrolled
    window.addEventListener('scroll', () => {
      hint.style.opacity = window.scrollY > 80 ? '0' : '1';
    }, { passive: true });
  }

  // ── Public Init ───────────────────────────────────────────
  function init(options = {}) {
    initLenis();

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      initScrollReveals();
      initNavHighlight();
    }

    if (options.hero)        heroAnimate();
    if (options.transitions) initPageTransitions();
    if (options.cursor !== false) initCursor();

    initScrollHint();
    pageEnter();
  }

  return { init, heroAnimate, lenis: () => lenis };

})();