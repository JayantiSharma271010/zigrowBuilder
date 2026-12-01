/* =========================================================
   Martial Arts School – template scripts
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Same-page navigation + mobile menu close ---------- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    var target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', hash);

    var openMenu = document.querySelector('.site-nav-collapse.show');
    if (openMenu && window.bootstrap && window.bootstrap.Collapse) {
      window.bootstrap.Collapse.getOrCreateInstance(openMenu).hide();
    }
  });

  /* ---------- Back to top ---------- */
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    var toggleBackToTop = function () {
      backToTop.classList.toggle('is-visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- GSAP ScrollTrigger reveal animations ---------- */
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    var revealSelectors = [
      '.hero-content',
      '.about-media',
      '.about-content',
      '.programs-header',
      '.program-card',
      '.founder-intro',
      '.founder-quote-col',
      '.instructors-header',
      '.instructor-card',
      '.testimonial-row',
      '.review-card',
      '.join-title',
      '.join-content',
      '.footer-row'
    ];

    window.gsap.utils.toArray(revealSelectors.join(',')).forEach(function (el) {
      window.gsap.from(el, {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }
})();

/* =========================================================
   Zigrow form integration (works for any number of forms)
   ========================================================= */
(function () {
  // Find ALL Zigrow forms
  const forms = Array.from(document.querySelectorAll('[data-zigrow-form]'));
  if (!forms.length) return;

  // Helper: turn FormData into a plain object
  function serializeForm(form) {
    const fd = new FormData(form);
    const raw = {};
    for (const [name, value] of fd.entries()) {
      const el = form.elements[name];
      const isGroup = el && (el.length && el[0] && el[0].type === 'checkbox');
      if (isGroup) {
        if (!raw[name]) raw[name] = [];
        raw[name].push(value === '' ? true : value);
      } else {
        raw[name] = value;
      }
    }
    return raw;
  }

  // Helper: pick primary value for quick list view
  function pickPrimaryValue(raw) {
    if (raw.email && String(raw.email).trim()) return String(raw.email).trim();
    if (raw.phone && String(raw.phone).trim()) return String(raw.phone).trim();
    const nameCombo = [raw.firstName, raw.lastName].filter(Boolean).join(' ').trim();
    if (raw.name && String(raw.name).trim()) return String(raw.name).trim();
    if (nameCombo) return nameCombo;
    if (raw.message && String(raw.message).trim()) return String(raw.message).trim();
    return '';
  }

  forms.forEach((form) => {
    // Ensure hidden fields are filled
    const domainInput = form.querySelector('input[name="domain"]');
    const pageUrlInput = form.querySelector('input[name="page_url"]');
    if (domainInput) domainInput.value = location.host;
    if (pageUrlInput) pageUrlInput.value = location.href;

    // Create a container for messages if not already exists
    let msgContainer = form.querySelector('.form-submit-message');
    if (!msgContainer) {
      msgContainer = document.createElement('div');
      msgContainer.className = 'form-submit-message mt-2 text-sm';
      form.appendChild(msgContainer);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset._oldText = submitBtn.innerText;
        submitBtn.innerText = 'Submitting...';
      }

      // Clear previous message
      msgContainer.innerText = '';
      msgContainer.style.color = '';

      try {
        const raw = serializeForm(form);
        const body = new URLSearchParams();
        body.set('domain', (form.querySelector('input[name="domain"]')?.value || location.host));
        body.set('form_key', (form.querySelector('input[name="form_key"]')?.value || 'contact'));
        body.set('page_url', (form.querySelector('input[name="page_url"]')?.value || location.href));
        body.set('payload', JSON.stringify(raw));
        const primary = pickPrimaryValue(raw);
        if (primary) body.set('value', primary);
        if (raw._company) body.set('_company', raw._company);

        const res = await fetch(form.action, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.ok ?? true)) {
          form.reset();
          msgContainer.innerText = '✅ Thanks! Your request has been submitted.';
          msgContainer.style.color = '#28a745';
        } else {
          msgContainer.innerText = `❌ ${data.message || `Failed (HTTP ${res.status})`}`;
          msgContainer.style.color = '#dc3545';
        }
      } catch (err) {
        console.error(err);
        msgContainer.innerText = '❌ Something went wrong. Please try again.';
        msgContainer.style.color = '#dc3545';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = submitBtn.dataset._oldText || 'Send';
        }
      }
    });
  });
})();
