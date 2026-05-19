/* ============================================================
   footer.js — Dynamic Footer Injection
   ============================================================ */

(function () {
  'use strict';

  const YEAR = new Date().getFullYear();

  const NAV_LINKS = [
    { href: 'index.html',        label: 'Home' },
    { href: 'about.html',        label: 'About' },
    { href: 'resume.html',       label: 'Résumé' },
    { href: 'performances.html', label: 'Performances' },
    { href: 'book.html',         label: 'Book' },
  ];

  function resolve(href) {
    const depth = window.location.pathname.split('/').length - 2;
    const prefix = depth > 0 ? '../'.repeat(depth) : '';
    return href.startsWith('http') ? href : prefix + href;
  }

  function buildFooter() {
    const navItems = NAV_LINKS.map(({ href, label }) =>
      `<li><a href="${resolve(href)}">${label}</a></li>`
    ).join('\n');

    return `
      <footer id="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-top">

            <!-- Brand Column -->
            <div class="footer-brand">
              <p class="footer-brand-name">Hannah Schweiger</p>
              <p class="footer-brand-sub">Violinist</p>
              <p class="footer-brand-p">
                Rooted in classical tradition, reaching toward new artistic horizons.
                Upcoming student at the San Francisco Conservatory of Music.
              </p>
            </div>

            <!-- Navigation Column -->
            <div>
              <span class="footer-col-label">Navigate</span>
              <ul class="footer-col-links" role="list">
                ${navItems}
              </ul>
            </div>

            <!-- Contact Column -->
            <div>
              <span class="footer-col-label">Connect</span>
              <ul class="footer-col-links" role="list">
                <li><a href="mailto:contact@hannahschweiger.com">Email</a></li>
                <li><a href="https://instagram.com" target="_blank" rel="noopener">Instagram</a></li>
                <li><a href="https://youtube.com" target="_blank" rel="noopener">YouTube</a></li>
              </ul>
            </div>

          </div>

          <div class="footer-bottom">
            <p class="footer-copy">&copy; ${YEAR} Hannah Schweiger &mdash; All rights reserved</p>
            <p class="footer-sfcm">San Francisco Conservatory of Music &mdash; Incoming</p>
          </div>
        </div>
      </footer>
    `;
  }

  function inject() {
    const mount = document.getElementById('footer-mount');
    if (mount) {
      mount.innerHTML = buildFooter();
    } else {
      document.body.insertAdjacentHTML('beforeend', buildFooter());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }

})();