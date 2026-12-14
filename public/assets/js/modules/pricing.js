/* Pricing page: credit estimator + grow-in animations. No-op elsewhere. */
(function () {
  'use strict';
  var root = document.querySelector('[data-pricing-page]');
  if (!root) return;

  function money(n) { return '$' + n.toFixed(n % 1 === 0 ? 0 : 2); }

  var est = root.querySelector('[data-estimator]');
  if (est) {
    var FREE = +est.dataset.free, GROWTH = +est.dataset.growth, PRICE = +est.dataset.growthPrice,
        EXTRA = +est.dataset.extra, MAX = +est.dataset.max;
    var range = est.querySelector('[data-est-range]');
    var q = function (s) { return est.querySelector(s); };
    var update = function () {
      var tryons = +range.value;
      var onFree = tryons <= FREE;
      var extra = onFree ? 0 : Math.max(0, tryons - GROWTH);
      var cost = onFree ? 0 : PRICE + extra * EXTRA;
      var per = tryons > 0 ? cost / tryons : 0;
      var pct = tryons / MAX * 100;
      range.style.background = 'linear-gradient(to right,#FFFFFF ' + pct + '%,rgba(0,0,0,.12) ' + pct + '%)';
      q('[data-est-tryons]').textContent = tryons;
      var c = q('[data-est-cost]');
      c.textContent = money(cost);
      c.style.opacity = '.4'; c.style.transform = 'translateY(6px)';
      requestAnimationFrame(function () { c.style.opacity = '1'; c.style.transform = 'none'; });
      q('[data-est-per]').textContent = tryons > 0 && cost > 0
        ? 'About ' + money(Number(per.toFixed(2))) + ' per try-on'
        : 'Nothing to pay on the Free plan';
      q('[data-est-plan]').textContent = onFree ? 'Free' : 'Growth';
      q('[data-est-included]').textContent = onFree ? FREE : GROWTH;
      q('[data-est-extra]').textContent = extra;
    };
    range.addEventListener('input', update);
    update();
  }

  // Grow-in effects when scrolled into view.
  var els = [].slice.call(root.querySelectorAll('[data-grow]'));
  function grow(el) {
    if (el.dataset.grow === 'y') el.style.transform = 'scaleY(1)';
    else el.style.width = el.dataset.width;
  }
  if (!('IntersectionObserver' in window)) { els.forEach(grow); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { grow(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.2 });
  els.forEach(function (el) { io.observe(el); });
})();
