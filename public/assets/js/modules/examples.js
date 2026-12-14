/* Examples page: category tabs, "show all", image fallbacks. No-op elsewhere. */
(function () {
  'use strict';
  var root = document.querySelector('[data-examples-page]');
  if (!root) return;

  var cards = [].slice.call(root.querySelectorAll('[data-ex-card]'));
  var tabs = [].slice.call(root.querySelectorAll('[data-ex-tab]'));
  var grid = root.querySelector('[data-ex-grid]');
  var more = root.querySelector('[data-ex-more]');
  var pageSize = parseInt(grid.dataset.pageSize, 10) || 20;
  var cat = 'All', showAll = false;

  function render() {
    var matching = cards.filter(function (c) { return cat === 'All' || c.dataset.category === cat; });
    cards.forEach(function (c) { c.hidden = true; });
    matching.forEach(function (c, i) { c.hidden = !(showAll || i < pageSize); });
    var needMore = !showAll && matching.length > pageSize;
    more.hidden = !needMore;
    var n = more.querySelector('[data-ex-count]'); if (n) n.textContent = matching.length;
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      cat = t.dataset.exTab; showAll = false;
      tabs.forEach(function (o) {
        var on = o === t;
        o.setAttribute('aria-selected', String(on));
        o.querySelector('[data-ex-pill]').classList.toggle('hidden', !on);
        ['border-transparent', 'text-white'].forEach(function (k) { o.classList.toggle(k, on); });
        ['border-[#F5F5F5]/15', 'bg-black/60', 'text-[#F5F5F5]', 'hover:border-[#FFFFFF]/50'].forEach(function (k) { o.classList.toggle(k, !on); });
      });
      render();
    });
  });
  var btn = root.querySelector('[data-ex-showall]');
  if (btn) btn.addEventListener('click', function () { showAll = true; render(); });

  // Image fallback: swap broken images for a soft gradient block.
  function fallback(img) {
    var d = document.createElement('div');
    d.className = 'bg-gradient-to-br from-[#FFFFFF]/10 to-[#8A8A8A]/15 ' + img.className.replace('object-cover', '');
    d.setAttribute('aria-label', img.alt);
    img.replaceWith(d);
  }
  [].slice.call(root.querySelectorAll('[data-ex-img]')).forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) fallback(img);
    else img.addEventListener('error', function () { fallback(img); }, { once: true });
  });

  render();
})();
