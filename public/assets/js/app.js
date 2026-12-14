/* Brix Try-On core behaviours. Everything is driven by data-* attributes in the PHP views.
   Page-specific scripts live in assets/js/modules/*.js (auto-loaded by the layout). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- Mobile nav -------------------------------------------------------
  var navBtn = $('[data-nav-toggle]');
  var navMenu = $('[data-nav-menu]');
  function setNav(open) {
    if (!navBtn || !navMenu) return;
    navMenu.hidden = !open;
    navBtn.setAttribute('aria-expanded', String(open));
    $('[data-nav-icon-open]', navBtn).classList.toggle('hidden', open);
    $('[data-nav-icon-close]', navBtn).classList.toggle('hidden', !open);
  }
  if (navBtn) {
    navBtn.addEventListener('click', function () { setNav(navMenu.hidden); });
    $$('a', navMenu).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  }

  // ---- Access modal -----------------------------------------------------
  var modal = $('[data-access-modal]');
  function openModal() {
    if (!modal) return;
    var form = $('[data-access-form]', modal), done = $('[data-access-done]', modal);
    form.hidden = false; done.hidden = true; $('[data-access-error]', modal).hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var first = $('input:not([type=hidden])', form); if (first) first.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true; document.body.style.overflow = '';
  }
  window.openAccess = openModal;
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-access]')) { e.preventDefault(); setNav(false); openModal(); return; }
    if (modal && !modal.hidden && (e.target === modal || e.target.closest('[data-access-close]'))) closeModal();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  function postForm(form) {
    return fetch('/api/lead', { method: 'POST', body: new FormData(form) }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      return r.json();
    });
  }
  var accessForm = $('[data-access-form]');
  if (accessForm) accessForm.addEventListener('submit', function (e) {
    e.preventDefault();
    postForm(accessForm).then(function () {
      accessForm.hidden = true; $('[data-access-done]', modal).hidden = false; accessForm.reset();
    }).catch(function () { $('[data-access-error]', modal).hidden = false; });
  });
  var nl = $('[data-newsletter]');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    postForm(nl).then(function () { nl.hidden = true; $('[data-newsletter-done]').hidden = false; });
  });

  // ---- Accordion (one open at a time) ----------------------------------
  $$('[data-accordion]').forEach(function (acc) {
    var items = $$('[data-accordion-item]', acc);
    function set(item, open) {
      $('[data-accordion-trigger]', item).setAttribute('aria-expanded', String(open));
      $('[data-accordion-panel]', item).hidden = !open;
      $('[data-acc-plus]', item).classList.toggle('hidden', open);
      $('[data-acc-minus]', item).classList.toggle('hidden', !open);
      var t = $('[data-accordion-title]', item);
      t.classList.toggle('text-[#FFFFFF]', open); t.classList.toggle('text-[#F5F5F5]', !open);
    }
    items.forEach(function (item) {
      $('[data-accordion-trigger]', item).addEventListener('click', function () {
        var wasOpen = this.getAttribute('aria-expanded') === 'true';
        items.forEach(function (i) { set(i, false); });
        if (!wasOpen) set(item, true);
      });
    });
  });

  // ---- Before/after slider ---------------------------------------------
  $$('[data-ba-slider]').forEach(function (el) {
    var range = $('[data-ba-range]', el), after = $('[data-ba-after]', el), line = $('[data-ba-line]', el);
    function upd() { after.style.clipPath = 'inset(0 ' + (100 - range.value) + '% 0 0)'; line.style.left = range.value + '%'; }
    range.addEventListener('input', upd); upd();
  });

  // ---- Toggle switches (fires 'brix:toggle' with detail {name, checked}) -
  $$('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      b.classList.toggle('bg-[#FFFFFF]', on); b.classList.toggle('bg-[#F5F5F5]/20', !on);
      var knob = b.firstElementChild; knob.classList.toggle('left-6', on); knob.classList.toggle('left-1', !on);
      b.dispatchEvent(new CustomEvent('brix:toggle', { bubbles: true, detail: { name: b.dataset.name || '', checked: on } }));
    });
  });

  // ---- Scroll reveal (replaces framer-motion whileInView) --------------
  var rev = $$('[data-reveal]');
  if (rev.length) {
    if (!('IntersectionObserver' in window)) { rev.forEach(function (r) { r.classList.add('is-visible'); }); }
    else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      rev.forEach(function (r) {
        var d = r.getAttribute('data-reveal-delay'); if (d) r.style.setProperty('--reveal-delay', d + 'ms');
        io.observe(r);
      });
    }
  }

  // ---- Count-up numbers: <span data-count-to="1200" data-count-suffix="+"> ----
  $$('[data-count-to]').forEach(function (el) {
    var to = parseFloat(el.dataset.countTo), dec = parseInt(el.dataset.countDecimals || '0', 10);
    var pre = el.dataset.countPrefix || '', suf = el.dataset.countSuffix || '';
    var fmt = function (v) { return pre + v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; };
    el.textContent = fmt(0);
    var io2 = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io2.disconnect();
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * eased);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.4 });
    io2.observe(el);
  });

  // ---- Deep-link scroll for /#anchor ------------------------------------
  if (location.hash && location.hash.length > 1) {
    setTimeout(function () { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 0);
  }
})();
