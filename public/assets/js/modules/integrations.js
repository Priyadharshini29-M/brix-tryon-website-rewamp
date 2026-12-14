/* Integrations page: reminder channel switch, Integrations/Leads view, tab + search filter. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cls = function (el, str, on) { str.split(/\s+/).filter(Boolean).forEach(function (c) { el.classList.toggle(c, on); }); };
  function pill(btn, active) {
    cls(btn, btn.dataset.on, active); cls(btn, btn.dataset.off, !active);
    btn.setAttribute('aria-selected', String(active));
    var b = $('[data-badge]', btn);
    if (b) { cls(b, b.dataset.on, active); cls(b, b.dataset.off, !active); }
  }

  // ---- Reminders: WhatsApp / Email ----
  var rem = $('[data-reminders]');
  if (rem) {
    var chBtns = $$('[data-rem-ch]', rem);
    chBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ch = btn.dataset.remCh;
        chBtns.forEach(function (b) { pill(b, b === btn); });
        $$('[data-rem-panel]', rem).forEach(function (p) {
          var show = p.dataset.remPanel === ch;
          p.hidden = !show;
        });
        $$('[data-rem-step-text]', rem).forEach(function (p) { p.hidden = p.dataset.remStepText !== ch; });
        // restart the progress bar animation
        var bar = $('[data-rem-progress]', rem);
        if (bar) { bar.classList.remove('bx-fill'); void bar.offsetWidth; bar.classList.add('bx-fill'); }
      });
    });
  }

  // ---- Integrations section ----
  var root = $('[data-integrations]');
  if (!root) return;

  var viewBtns = $$('[data-int-view]', root);
  var title = $('[data-int-title]', root), desc = $('[data-int-desc]', root);
  viewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.dataset.intView;
      viewBtns.forEach(function (b) { pill(b, b === btn); });
      $$('[data-int-panel]', root).forEach(function (p) { p.hidden = p.dataset.intPanel !== v; });
      title.textContent = title.dataset['t' + v.charAt(0).toUpperCase() + v.slice(1)];
      desc.textContent = desc.dataset['t' + v.charAt(0).toUpperCase() + v.slice(1)];
    });
  });

  var tabBtns = $$('[data-int-tab]', root);
  var search = $('[data-int-search]', root);
  var groups = $('[data-int-groups]', root), flat = $('[data-int-flat]', root);
  var cards = $$('[data-int-card]', flat), empty = $('[data-int-empty]', flat);
  var tab = 'All';

  function apply() {
    var q = search.value.trim().toLowerCase();
    var showGroups = tab === 'All' && !q;
    groups.hidden = !showGroups; flat.hidden = showGroups;
    if (showGroups) return;
    var n = 0;
    cards.forEach(function (c) {
      var ok = (tab === 'All' || c.dataset.tab === tab) && (!q || c.dataset.text.indexOf(q) !== -1);
      c.hidden = !ok; if (ok) n++;
    });
    empty.hidden = n !== 0;
  }
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tab = btn.dataset.intTab;
      tabBtns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', String(on));
        cls(b, 'text-[#F5F5F5] font-semibold', on); cls(b, 'text-[#8A8A8A] hover:text-[#F5F5F5]', !on);
        $('[data-underline]', b).classList.toggle('hidden', !on);
        cls($('[data-count]', b), 'bg-white/10 text-white', on);
        cls($('[data-count]', b), 'bg-white/[.05] text-[#A3A3A3]', !on);
      });
      apply();
    });
  });
  search.addEventListener('input', apply);
  var sToggle = $('[data-int-search-toggle]', root);
  if (sToggle) sToggle.addEventListener('click', function () { search.hidden = !search.hidden; if (!search.hidden) search.focus(); else { search.value = ''; apply(); } });
})();
