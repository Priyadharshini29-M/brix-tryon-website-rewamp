/* Behaviours for: privacy section (tabs, journey line) and ROI calculator. No-ops when elements are absent. */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- Privacy: shopper / merchant tabs --------------------------------
  var ON = ['bg-gradient-to-r', 'from-[#FFFFFF]', 'to-[#8A8A8A]', 'text-white', 'shadow-[0_10px_24px_-10px_rgba(255,255,255,0.7)]'];
  var OFF = ['text-brix-muted', 'hover:text-brix-ink'];
  $$('[data-privacy-tabs]').forEach(function (root) {
    var tabs = $$('[data-tab]', root), panels = $$('[data-panel]', root);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          ON.forEach(function (c) { t.classList.toggle(c, on); });
          OFF.forEach(function (c) { t.classList.toggle(c, !on); });
        });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== key; });
      });
    });
  });

  // ---- Privacy: journey progress line grows when scrolled into view ----
  var lines = $$('[data-line-grow]');
  if (lines.length) {
    if (!('IntersectionObserver' in window)) {
      lines.forEach(function (l) { l.style.transform = 'scaleX(1)'; });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.style.transform = 'scaleX(1)'; io.unobserve(en.target); }
        });
      }, { threshold: 0.3 });
      lines.forEach(function (l) { io.observe(l); });
    }
  }

  // ---- ROI calculator ---------------------------------------------------
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  $$('[data-roi]').forEach(function (root) {
    var inputs = {};
    $$('[data-roi-input]', root).forEach(function (i) { inputs[i.getAttribute('data-roi-input')] = i; });
    function val(k) { var n = Number(inputs[k] && inputs[k].value); return isFinite(n) ? n : 0; }
    function set(k, text) { var el = root.querySelector('[data-roi-out="' + k + '"]'); if (el) el.textContent = text; }
    function calc() {
      var visitors = val('visitors'), aov = val('aov'), rate = val('rate'), lift = val('lift');
      var orders = visitors * rate / 100;
      var next = visitors * (rate + lift) / 100;
      set('revenue', money.format(orders * aov));
      set('orders', Math.round(orders).toLocaleString());
      set('nextRevenue', money.format(next * aov));
      set('next', Math.round(next).toLocaleString());
      set('extra', money.format((next - orders) * aov));
    }
    Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', calc); });
    calc();
  });
})();
