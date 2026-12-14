/* GSAP + ScrollTrigger parallax. Needs /assets/vendor/gsap.min.js + ScrollTrigger.min.js (loaded by the layout). */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var k = window.innerWidth < 768 ? 0.5 : 1;

  /* ambient light blobs drift at different speeds across the whole page */
  $$('.ambient i').forEach(function (el, i) {
    gsap.to(el, { y: (i % 2 ? 1 : -1) * 220 * (i + 1) * k, x: (i - 1) * 90, ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 } });
  });

  /* hero: copy, panel and chips travel at different speeds */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var wrap = function (el) {
      if (!el) return null;
      var w = document.createElement('div');
      el.parentNode.insertBefore(w, el);
      w.appendChild(el);
      return w;
    };
    var copy = wrap(hero.querySelector('.hero-in-1')), panel = wrap(hero.querySelector('.hero-in-2'));
    var tl = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 };
    if (copy) gsap.to(copy, { yPercent: -10 * k, opacity: 0.25, ease: 'none', scrollTrigger: tl });
    if (panel) gsap.to(panel, { yPercent: 12 * k, ease: 'none', scrollTrigger: tl });
    $$('.float-chip', hero).forEach(function (c, i) {
      gsap.to(c, { y: (i ? -1 : 1) * 160 * k, ease: 'none', scrollTrigger: tl });
    });
  }

  /* generic: data-parallax="0.2" moves an element against scroll */
  $$('[data-parallax]').forEach(function (el) {
    var v = parseFloat(el.getAttribute('data-parallax')) || 0.2;
    gsap.fromTo(el, { y: v * 100 * k }, { y: -v * 100 * k, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* section headings glide with a slight counter-scroll */
  $$('section h2').forEach(function (h) {
    gsap.fromTo(h, { y: 18 * k }, { y: -10 * k, ease: 'none',
      scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* images drift inside their frame */
  $$('[data-parallax-img]').forEach(function (img) {
    var m = /rounded-\[[^\]]+\]/.exec(img.className);
    var frame = document.createElement('div');
    frame.className = 'overflow-hidden ' + (m ? m[0] : '');
    img.parentNode.insertBefore(frame, img);
    frame.appendChild(img);
    gsap.fromTo(img, { yPercent: -7, scale: 1.18 }, { yPercent: 7, scale: 1.18, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* scrolling spins the 3D orbit carousel */
  var orbit = document.querySelector('[data-orbit]');
  if (orbit) {
    ST.create({ trigger: orbit, start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) { if (orbit.kick) orbit.kick(self.getVelocity() / -400); } });
  }

  window.addEventListener('load', function () { ST.refresh(); });
})();
