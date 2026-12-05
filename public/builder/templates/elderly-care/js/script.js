/* Elderly Home interactions. Zigrow's approved form submission contract. */
(() => {
  "use strict";
  const menuToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".header-nav");
  if (menuToggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    };
    menuToggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(opened));
      menuToggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  }

  const topButton = document.querySelector(".back-to-top");
  const onScroll = () => {
    if (topButton) topButton.classList.toggle("is-visible", window.scrollY > 450);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  topButton?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  });
  document.querySelectorAll(".copyright-year").forEach(el => { el.textContent = String(new Date().getFullYear()); });

  function serializeForm(form) {
    const fields = new FormData(form);
    const raw = {};
    for (const [name, value] of fields.entries()) {
      const existing = raw[name];
      if (existing === undefined) raw[name] = value;
      else if (Array.isArray(existing)) existing.push(value === "" ? true : value);
      else raw[name] = [existing, value === "" ? true : value];
    }
    return raw;
  }
  function pickPrimaryValue(raw) {
    if (raw.email && String(raw.email).trim()) return String(raw.email).trim();
    if (raw.phone && String(raw.phone).trim()) return String(raw.phone).trim();
    const nameCombo = [raw.first_name, raw.last_name].filter(Boolean).join(" ").trim();
    if (raw.name && String(raw.name).trim()) return String(raw.name).trim();
    if (nameCombo) return nameCombo;
    if (raw.message && String(raw.message).trim()) return String(raw.message).trim();
    return "";
  }
  document.querySelectorAll("form[data-zigrow-form]").forEach(form => {
    const domain = form.querySelector('input[name="domain"]');
    const pageUrl = form.querySelector('input[name="page_url"]');
    if (domain) domain.value = window.location.host;
    if (pageUrl) pageUrl.value = window.location.href;
    let message = form.querySelector(".form-submit-message");
    if (!message) {
      message = document.createElement("div");
      message.className = "form-submit-message";
      message.setAttribute("role", "status");
      message.setAttribute("aria-live", "polite");
      form.appendChild(message);
    }
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const submit = form.querySelector(':scope > button[type="submit"]');
      const buttonLabel = submit?.textContent || "Submit";
      if (submit) { submit.disabled = true; submit.textContent = "Submitting..."; }
      message.textContent = "";
      message.removeAttribute("data-status");
      try {
        const raw = serializeForm(form);
        const data = new URLSearchParams();
        data.set("domain", domain?.value || window.location.host);
        data.set("form_key", form.querySelector('input[name="form_key"]')?.value || "contact");
        data.set("page_url", pageUrl?.value || window.location.href);
        data.set("payload", JSON.stringify(raw));
        const primary = pickPrimaryValue(raw);
        if (primary) data.set("value", primary);
        if (raw._company) data.set("_company", raw._company);
        const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: data });
        const json = await response.json().catch(() => ({}));
        if (response.ok && (json.ok ?? true)) {
          form.reset();
          message.textContent = "Thanks! Your request has been submitted.";
          message.dataset.status = "success";
        } else {
          message.textContent = json.message || "Unable to submit. Please try again.";
          message.dataset.status = "error";
        }
      } catch (error) {
        console.error(error);
        message.textContent = "Something went wrong. Please try again.";
        message.dataset.status = "error";
      } finally {
        if (submit) { submit.disabled = false; submit.textContent = buttonLabel; }
      }
    });
  });
})();