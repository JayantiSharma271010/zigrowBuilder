(() => {
  'use strict';
  const nav = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-links');
  const navActions = document.querySelector('.nav-actions');
  const navActionsHome = navActions ? {
    parent: navActions.parentNode,
    next: navActions.nextSibling
  } : null;
  const toTop = document.querySelector('.back-top');
  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const restoreNavActions = () => {
    if (!navActions || !navActionsHome || navActions.parentNode === navActionsHome.parent) return;
    navActionsHome.parent.insertBefore(navActions, navActionsHome.next);
  };
  const closeMenu = () => {
    if (!menu || !toggle) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    const icon = toggle.querySelector('i');
    if (icon) { icon.className = 'bi bi-list'; icon.setAttribute('data-icon','menu'); }
    restoreNavActions();
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const opened = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(opened));
      toggle.setAttribute('aria-label', opened ? 'Close navigation menu' : 'Open navigation menu');
      const icon = toggle.querySelector('i');
      if (icon) { icon.className = opened ? 'bi bi-x-lg' : 'bi bi-list'; icon.setAttribute('data-icon', opened ? 'x-lg' : 'menu'); }
      if (opened && navActions && window.matchMedia('(max-width: 991.98px)').matches) menu.append(navActions);
      else restoreNavActions();
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click',closeMenu));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', () => {
      if (!menu.classList.contains('is-open')) return;
      if (window.matchMedia('(max-width: 991.98px)').matches && navActions) menu.append(navActions);
      else restoreNavActions();
    });
  }
  const navlinks = [...document.querySelectorAll('.nav-link-custom')];
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled',window.scrollY>55);
    if (toTop) toTop.classList.toggle('is-visible',window.scrollY>500);
  };
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if (toTop) toTop.addEventListener('click',() => window.scrollTo({top:0,behavior:isReduced.matches?'auto':'smooth'}));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navlinks.forEach(link => link.classList.toggle('is-current',link.getAttribute('href')==='#'+entry.target.id));
    }), {rootMargin:'-23% 0px -65% 0px'});
    document.querySelectorAll('main section[id]').forEach(s => observer.observe(s));
  }
  // Optional graceful GSAP reveal. Page remains fully visible without GSAP/CDN access.
  window.addEventListener('load', () => {
    if (isReduced.matches || !window.gsap || !window.ScrollTrigger) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.utils.toArray('.section-head, .experience-intro, .paradise-copy').forEach(el => {
      window.gsap.fromTo(el,{opacity:.65,y:24},{opacity:1,y:0,duration:.7,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
    });
  });
})();
