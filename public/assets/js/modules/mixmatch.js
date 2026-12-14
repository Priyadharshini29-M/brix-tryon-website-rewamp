/* Mix & Match: tap a garment, the model's photo swaps to the real Brix Try-On result (GSAP wipe + scan line). */
(function () {
  'use strict';
  var root = document.querySelector('[data-mix]');
  if (!root) return;
  var data = JSON.parse(root.querySelector('[data-mix-data]').textContent).items;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap;

  var CATS = { female: [['tops', 'Tops'], ['bottoms', 'Bottoms'], ['outfits', 'Outfits']], male: [['tops', 'Tops'], ['bottoms', 'Bottoms'], ['outfits', 'Outfits']] };
  var st = { who: 'female', cat: 'tops', id: data[0].id };
  var thumbs = $('[data-mix-thumbs]'), cats = $('[data-mix-cats]'), base = $('[data-mix-base]'), next = $('[data-mix-next]');
  var label = $('[data-mix-label]'), scan = $('.mx-scan', root), fit = $('.mx-fit', root), busy = false, queued = null;
  var cache = {};

  function items() { return data.filter(function (d) { return d.who === st.who && d.cat === st.cat; }); }
  function preload(src) { if (cache[src]) return cache[src]; var p = new Promise(function (res) { var i = new Image(); i.onload = i.onerror = res; i.src = src; }); cache[src] = p; return p; }

  function renderCats() {
    cats.innerHTML = '';
    CATS[st.who].forEach(function (c) {
      if (!data.some(function (d) { return d.who === st.who && d.cat === c[0]; })) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c[1];
      b.className = 'av-chip av-tab' + (st.cat === c[0] ? ' is-on' : '');
      b.addEventListener('click', function () { st.cat = c[0]; renderCats(); renderThumbs(); });
      cats.appendChild(b);
    });
  }
  function renderThumbs() {
    thumbs.innerHTML = '';
    items().forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', 'Try on ' + it.name);
      b.className = 'mx-thumb' + (st.id === it.id ? ' is-on' : '');
      b.innerHTML = '<span class="mx-dot"></span><img alt="' + it.name + '" loading="lazy" draggable="false" src="' + it.garment + '"><em>' + it.name + '</em>';
      b.addEventListener('click', function () { select(it); });
      b.addEventListener('pointerenter', function () { preload(it.tryon); });
      thumbs.appendChild(b);
    });
    if (window.gsap && !reduce) gsap.from(thumbs.children, { y: 24, opacity: 0, scale: .9, duration: .5, stagger: .06, ease: 'back.out(1.6)', clearProps: 'all' });
  }

  function select(it) {
    if (it.id === st.id && !queued) return;
    st.id = it.id;
    Array.prototype.forEach.call(thumbs.children, function (t, i) { t.classList.toggle('is-on', items()[i] && items()[i].id === it.id); });
    if (busy) { queued = it; return; }
    busy = true;
    var done = function () { busy = false; if (queued) { var q = queued; queued = null; st.id = ''; select(q); } };
    label.textContent = it.name;
    preload(it.tryon).then(function () {
      next.src = it.tryon;
      if (!gsap || reduce) { base.src = it.tryon; return done(); }
      fit.classList.add('on');
      gsap.set(next, { clipPath: 'inset(100% 0 0 0)', opacity: 1 });
      gsap.set(scan, { top: '100%', opacity: 1 });
      var tl = gsap.timeline({ onComplete: function () { base.src = it.tryon; gsap.set(next, { opacity: 0, clipPath: 'inset(0 0 0 0)' }); gsap.set(scan, { opacity: 0 }); fit.classList.remove('on'); done(); } });
      tl.to(next, { clipPath: 'inset(0% 0 0 0)', duration: .9, ease: 'power2.inOut' }, 0)
        .to(scan, { top: '0%', duration: .9, ease: 'power2.inOut' }, 0)
        .fromTo(base, { scale: 1 }, { scale: 1.04, duration: .9, ease: 'power2.inOut' }, 0)
        .to(base, { scale: 1, duration: .01 });
    });
  }

  /* gender toggle with sliding pill */
  var seg = $('[data-mix-who]'), pill = $('.mx-seg-pill', seg);
  function movePill() {
    var on = seg.querySelector('.is-on'); if (!on) return;
    pill.style.width = on.offsetWidth + 'px'; pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
  }
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () {
      if (st.who === b.dataset.who) return;
      st.who = b.dataset.who; Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) { x.classList.toggle('is-on', x === b); }); movePill();
      st.cat = items().length ? st.cat : 'tops';
      if (!items().length) st.cat = 'outfits';
      renderCats(); renderThumbs();
      var first = items()[0]; if (first) { st.id = ''; select(first); renderThumbs(); }
    });
  });

  /* phone follows the cursor in 3D */
  var phone = $('[data-mix-phone]');
  if (phone && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var wrap = phone.parentNode;
    wrap.addEventListener('pointermove', function (e) {
      var r = wrap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (gsap) gsap.to(phone, { rotationY: x * 16, rotationX: -y * 10, duration: .5, ease: 'power2.out', transformPerspective: 1200 });
    });
    wrap.addEventListener('pointerleave', function () { if (gsap) gsap.to(phone, { rotationY: 0, rotationX: 0, duration: .8, ease: 'power3.out' }); });
  }

  renderCats(); renderThumbs(); movePill(); window.addEventListener('resize', movePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  /* warm the first few results when the section nears the viewport */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); items().forEach(function (i) { preload(i.tryon); }); } }, { rootMargin: '400px' });
    io.observe(root);
  }
})();
