/* Party Planner — template interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Close the mobile menu after a same-page link is chosen */
  var collapseEl = document.querySelector('.site-navbar-collapse');
  if (collapseEl) {
    collapseEl.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link || !collapseEl.classList.contains('show')) return;
      if (window.bootstrap && window.bootstrap.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).hide();
      } else {
        collapseEl.classList.remove('show');
        var toggler = document.querySelector('.site-navbar-toggler');
        if (toggler) toggler.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Highlight the nav link for the section in view */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-navbar-menu .nav-link[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      if (id) byId[id] = link;
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var current = byId[entry.target.id];
        if (!current) return;
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        });
        current.classList.add('active');
        current.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* Back-to-top control */
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    var toggleBackToTop = function () {
      backToTop.classList.toggle('is-visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      var brand = document.querySelector('[data-logo="navbar"]');
      if (brand) brand.focus({ preventScroll: true });
    });
  }
})();
