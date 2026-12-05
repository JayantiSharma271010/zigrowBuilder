(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('site-menu');

  function setMenu(open) {
    if (!header || !toggle) return;
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    var icon = toggle.querySelector('.bi');
    if (icon) {
      icon.classList.toggle('bi-list', !open);
      icon.classList.toggle('bi-x-lg', open);
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (header.classList.contains('menu-open') && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992) setMenu(false);
    });
  }

  // Back-to-top: visible after scrolling, hidden while the attribution row is on screen.
  var backToTop = document.querySelector('.back-to-top');
  var attribution = document.querySelector('.powered-by-zigrow-row');
  var attributionVisible = false;

  function updateBackToTop() {
    if (!backToTop) return;
    var show = window.scrollY > 600 && !attributionVisible;
    backToTop.classList.toggle('is-visible', show);
  }

  if (attribution && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      attributionVisible = entries[0].isIntersecting;
      updateBackToTop();
    }).observe(attribution);
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var top = document.getElementById('hero');
      if (top) {
        top.setAttribute('tabindex', '-1');
        top.focus({ preventScroll: true });
      }
    });
  }

  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
})();

// Minimal GSAP entrance animations.
// Runs only at 768px and wider, and only when the visitor has not asked for reduced motion.
// Below 768px (or if GSAP fails to load) every element simply stays in its normal, visible state.
(function () {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  var ease = 'power2.out';
  var cleanup = 'opacity,transform';

  // Fade a group of elements up into place once, when it scrolls into view.
  // Elements start partly visible (never fully hidden), so content stays readable
  // even if the page is saved or captured before a section has been scrolled to.
  function reveal(targets, trigger, options) {
    var items = gsap.utils.toArray(targets);
    if (!items.length) return;
    gsap.from(items, Object.assign({
      opacity: 0.35,
      y: 28,
      duration: 0.8,
      ease: ease,
      stagger: 0.12,
      clearProps: cleanup,
      scrollTrigger: {
        trigger: trigger || items[0],
        start: 'top 85%',
        once: true
      }
    }, options || {}));
  }

  var mm = gsap.matchMedia();

  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
    // Hero: a short, gentle intro on page load.
    gsap.from(['.hero-kicker', '.hero-header h1', '.hero-actions'], {
      opacity: 0,
      y: 24,
      duration: 0.9,
      ease: ease,
      stagger: 0.15,
      delay: 0.15,
      clearProps: cleanup
    });

    // Section headings.
    gsap.utils.toArray('.intro-header, .services-header, .testimonials-header, .expertise-header, .contact-header').forEach(function (header) {
      reveal(header.children, header);
    });

    // About: image and copy rise in together.
    reveal('.about-media', '.about-section', { y: 36, duration: 1 });
    reveal('.about-copy > *', '.about-section', { delay: 0.15 });

    // Repeated groups: a light stagger.
    reveal('.gallery-row > .clonable-card', '.gallery-row', { stagger: 0.1 });
    reveal('.service-row > .clonable-card', '.service-row');
    reveal('.testimonial', '.testimonial');
    reveal('.partner-row > .clonable-card', '.partner-row', { y: 12, duration: 0.6, stagger: 0.06 });
    reveal('.expertise-panel', '.expertise-row', { y: 32 });
    reveal('.expertise-card-row > .clonable-card', '.expertise-card-row', { delay: 0.1 });
    reveal('.contact-actions', '.contact-actions');

    // gsap.matchMedia reverts everything automatically when the viewport drops below 768px.
  });
})();
