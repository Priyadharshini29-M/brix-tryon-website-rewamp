/* 3D / glass interactions: tilt cards, hero stage, orbit carousel.
   Dependency-free; everything is gated on pointer capability and prefers-reduced-motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', function (e) {
    mouse.tx = e.clientX / window.innerWidth - 0.5;
    mouse.ty = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  /* ---- 2. tilt cards with glare -------------------------------------------- */
  if (fine && !reduce) {
    var tiltEls = document.querySelectorAll('[data-tilt]');
    Array.prototype.forEach.call(tiltEls, function (el) {
      var g = document.createElement('span'); g.className = 'tilt-glare'; el.appendChild(g);
      var max = parseFloat(el.getAttribute('data-tilt-max')) || 7;
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        el.classList.add('is-tilting');
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * max * 2) + 'deg) rotateY(' + ((px - 0.5) * max * 2) + 'deg) translateZ(8px)';
        el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
      });
      el.addEventListener('pointerleave', function () { el.classList.remove('is-tilting'); el.style.transform = ''; });
    });

    /* hero stage: whole panel follows the cursor, children float at their data-depth */
    var st = document.querySelector('[data-tilt-stage]');
    if (st) {
      var cur = { x: 0, y: 0 };
      (function loop() {
        cur.x += (mouse.x - cur.x) * 0.08; cur.y += (mouse.y - cur.y) * 0.08;
        st.style.transform = 'rotateY(' + (cur.x * 16) + 'deg) rotateX(' + (-cur.y * 12) + 'deg)';
        requestAnimationFrame(loop);
      })();
    }
  }

  /* ---- 3. orbit carousel (drag / auto-spin) -------------------------------- */
  var scene = document.querySelector('[data-orbit]');
  if (scene) {
    var ring = scene.querySelector('.orbit-ring'), cards = Array.prototype.slice.call(ring.children), n = cards.length;
    var angle = 0, vel = reduce ? 0 : 0.12, drag = false, lx = 0, hover = false, radius = 0;
    var layout = function () {
      var w = cards[0].offsetWidth || 200; radius = Math.max(w * 1.15, (w / 2) / Math.tan(Math.PI / n) + 40);
      cards.forEach(function (c, i) { c.style.transform = 'rotateY(' + (360 / n * i) + 'deg) translateZ(' + radius + 'px)'; });
    };
    layout(); addEventListener('resize', layout);
    scene.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; scene.classList.add('dragging'); scene.setPointerCapture(e.pointerId); });
    scene.addEventListener('pointermove', function (e) { if (!drag) return; var d = e.clientX - lx; lx = e.clientX; angle += d * 0.35; vel = d * 0.35; });
    scene.kick = function (v) { vel = Math.max(-5, Math.min(5, vel + v)); };
    var up = function () { drag = false; scene.classList.remove('dragging'); if (!reduce && Math.abs(vel) < 0.1) vel = 0.12; };
    scene.addEventListener('pointerup', up); scene.addEventListener('pointercancel', up);
    scene.addEventListener('pointerenter', function () { hover = true; }); scene.addEventListener('pointerleave', function () { hover = false; });
    (function spin() {
      if (!drag) { angle += vel; vel += ((hover ? 0 : (reduce ? 0 : 0.12)) - vel) * 0.04; }
      ring.style.transform = 'translateZ(' + (-radius) + 'px) rotateX(' + (-4 + mouse.y * -10) + 'deg) rotateY(' + angle + 'deg)';
      requestAnimationFrame(spin);
    })();
  }
})();
