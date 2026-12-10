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

  // Template-specific targets; headings, card groups and button rows are found automatically.
  var config = {"hero":[".hero-copy > *"],"blocks":[".news-copy",".news-media",".solutions-media",".solutions-panel",".partners-section .section-title",".partners-slider",".join-copy"]};

  var ease = 'power2.out';
  var cleanup = 'opacity,transform';
  var claimed = [];

  // Each element is animated at most once: skip anything already animated (or inside it),
  // and split a block that contains animated pieces into its remaining children.
  function resolve(el) {
    for (var i = 0; i < claimed.length; i++) {
      if (claimed[i] === el || claimed[i].contains(el)) return [];
    }
    for (var j = 0; j < claimed.length; j++) {
      if (el.contains(claimed[j])) {
        return Array.prototype.concat.apply([], Array.prototype.map.call(el.children, resolve));
      }
    }
    return [el];
  }

  function claim(targets) {
    var items = [];
    gsap.utils.toArray(targets).forEach(function (el) {
      items = items.concat(resolve(el));
    });
    claimed = claimed.concat(items);
    return items;
  }

  // Fade a group of elements up into place once, when it scrolls into view.
  // Elements start partly visible (never fully hidden), so content stays readable
  // even if the page is saved or captured before a section has been scrolled to.
  function reveal(targets, trigger, options) {
    var items = claim(targets);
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

  function outsideHero(el) {
    return !el.closest('#hero');
  }

  var mm = gsap.matchMedia();

  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
    claimed = [];

    // Hero: a short, gentle intro on page load.
    var heroItems = claim(config.hero.join(', '));
    if (heroItems.length) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: ease,
        stagger: 0.15,
        delay: 0.15,
        clearProps: cleanup
      });
    }

    // Section headings.
    gsap.utils.toArray('main .section-header').filter(outsideHero).forEach(function (header) {
      reveal(header.children, header);
    });

    // Repeated card groups: a light stagger.
    gsap.utils.toArray('main .row').filter(outsideHero).forEach(function (row) {
      var cards = Array.prototype.filter.call(row.children, function (child) {
        return child.classList.contains('clonable-card');
      });
      if (cards.length) reveal(cards, row, { stagger: 0.1 });
    });

    // Button rows.
    gsap.utils.toArray('main .zg-align-center').filter(outsideHero).forEach(function (actions) {
      reveal(actions, actions);
    });

    // Remaining large blocks (images, copy, panels).
    config.blocks.forEach(function (selector) {
      gsap.utils.toArray(selector).forEach(function (block) {
        reveal(block, block, { stagger: 0.1 });
      });
    });

    // gsap.matchMedia reverts everything automatically when the viewport drops below 768px.
  });
})();

// Partners logo slider (Swiper). Navigation buttons sit outside .swiper.
(function () {
  function initPartners() {
    var el = document.querySelector('.partners-swiper');
    if (!el || typeof window.Swiper === 'undefined') return;
    new window.Swiper(el, {
      loop: true,
      slidesPerView: 2,
      spaceBetween: 24,
      speed: 500,
      navigation: {
        prevEl: '.partners-prev',
        nextEl: '.partners-next'
      },
      breakpoints: {
        768: { slidesPerView: 3, spaceBetween: 32 },
        992: { slidesPerView: 4, spaceBetween: 40 }
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPartners);
  } else {
    initPartners();
  }
})();
