(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Back-to-top utility control
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    var toggleBackToTop = function () {
      if (window.scrollY > 300) {
        backToTop.classList.add('is-visible');
      } else {
        backToTop.classList.remove('is-visible');
      }
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      var header = document.getElementById('header');
      var brand = header ? header.querySelector('[data-logo="navbar"]') : null;
      if (brand) {
        brand.focus({ preventScroll: true });
      }
    });
  }

  // Close the mobile navigation after choosing a same-page link
  var navCollapse = document.getElementById('primaryNav');
  if (navCollapse) {
    navCollapse.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link || !navCollapse.classList.contains('show')) {
        return;
      }
      if (window.bootstrap && window.bootstrap.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  }
})();
