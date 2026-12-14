/* Merchant controls page: widget customiser + size chart builder. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cls = function (el, str, on) { str.split(/\s+/).filter(Boolean).forEach(function (c) { el.classList.toggle(c, on); }); };

  // ================= Widget customiser =================
  var mc = $('[data-merchant-controls]');
  if (mc) {
    var state = { label: 'Try On This Look', color: '#FFFFFF', radius: 12, icon: 'sparkle', iconColor: '#ffffff', position: 'right', hover: 'lift', animation: 'none' };
    var positionClasses = {
      'full-width': 'w-full justify-center',
      left: 'w-fit justify-start',
      right: 'w-fit justify-end ml-auto',
      center: 'w-full justify-center',
      'match-theme': 'w-full justify-end'
    };
    var hoverClasses = { lift: 'hover:-translate-y-1', grow: 'hover:scale-105', shadow: 'hover:shadow-xl', fade: 'hover:opacity-70' };
    var animationClasses = { shine: 'widget-shine', pulse: 'animate-pulse', bounce: 'animate-bounce', none: '' };
    var iconOn = 'border-[#FFFFFF] bg-[#FFFFFF]/5 text-[#FFFFFF]';
    var iconOff = 'border-brix-ink/10 text-brix-ink/60 hover:border-[#FFFFFF]/40';

    var wrap = $('[data-mc-wrap]', mc), btn = $('[data-mc-btn]', mc);
    var btnIcon = $('[data-mc-btn-icon]', mc), btnLabel = $('[data-mc-btn-label]', mc);
    var tpl = $('[data-mc-icons]', mc);
    var out = function (k, v) { var o = $('[data-mc-out="' + k + '"]', mc); if (o) o.textContent = v; };
    var labelOf = function (sel, v) { var o = $('[data-mc="' + sel + '"] option[value="' + v + '"]', mc); return o ? o.textContent : v; };
    var prev = { wrap: positionClasses.right, hover: hoverClasses.lift, anim: '', width: 'w-fit' };

    function render() {
      btn.style.backgroundColor = state.color;
      btn.style.borderRadius = state.radius + 'px';
      btn.style.setProperty('--widget-color', state.color);
      btnLabel.textContent = state.label || 'Try On';
      btnIcon.style.color = state.iconColor;
      var src = tpl && tpl.content.querySelector('[data-v="' + state.icon + '"]');
      btnIcon.innerHTML = src ? src.innerHTML : '';
      btnIcon.hidden = !src;

      cls(wrap, prev.wrap, false); prev.wrap = 'flex ' + positionClasses[state.position]; cls(wrap, prev.wrap, true);
      cls(btn, prev.hover, false); prev.hover = hoverClasses[state.hover]; cls(btn, prev.hover, true);
      cls(btn, prev.anim, false); prev.anim = animationClasses[state.animation]; cls(btn, prev.anim, true);
      cls(btn, prev.width, false); prev.width = state.position === 'full-width' ? 'w-full' : 'w-fit'; cls(btn, prev.width, true);

      $$('[data-mc-icon]', mc).forEach(function (b) {
        var on = b.dataset.mcIcon === state.icon;
        cls(b, iconOn, on); cls(b, iconOff, !on);
      });
      out('color', state.color.toUpperCase()); out('iconColor', state.iconColor.toUpperCase()); out('radius', state.radius);
      out('position-label', labelOf('position', state.position));
      out('hover-label', labelOf('hover', state.hover));
      out('animation-label', labelOf('animation', state.animation));
    }
    // wrap always carries 'flex'
    wrap.className = 'flex ' + positionClasses.right;

    $$('[data-mc]', mc).forEach(function (el) {
      el.addEventListener('input', function () {
        var k = el.dataset.mc;
        state[k] = k === 'radius' ? Number(el.value) : el.value;
        render();
      });
    });
    $$('[data-mc-icon]', mc).forEach(function (b) {
      b.addEventListener('click', function () { state.icon = b.dataset.mcIcon; render(); });
    });
    render();
  }

  // ================= Size chart builder =================
  var sc = $('[data-size-chart]');
  if (!sc) return;
  var PRESETS = JSON.parse(sc.dataset.presets);
  var chart = JSON.parse(JSON.stringify(PRESETS.dresses));
  var mode = 'ai', loading = false, timer = null;

  var prompt = $('[data-sc-prompt]', sc), tableWrap = $('[data-sc-table]', sc), loadingEl = $('[data-sc-loading]', sc);
  var head = $('[data-sc-head]', sc), rowsEl = $('[data-sc-rows]', sc), countEl = $('[data-sc-count]', sc);
  var genBtn = $('[data-sc-generate]', sc), genLabel = $('[data-sc-gen-label]', sc);
  var cellCls = 'w-full rounded-lg border border-brix-ink/10 glass px-2 py-1.5 text-sm text-brix-ink outline-none focus:border-[#FFFFFF] focus:ring-2 focus:ring-[#FFFFFF]/10';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  function pickPreset(text) {
    if (/women|woman|dress|gown|saree|skirt/i.test(text)) return 'dresses';
    return /\b(men|man|shirts?|kurta|sherwani|suit)/i.test(text) ? 'shirts' : 'dresses';
  }

  function renderTable(animate) {
    var h = '<table class="w-full text-sm"><thead><tr class="bg-white/10 text-left text-xs text-white"><th class="px-4 py-3 font-semibold">Size</th>';
    chart.cols.forEach(function (c) { h += '<th class="px-4 py-3 font-semibold">' + esc(c) + ' (cm)</th>'; });
    h += '</tr></thead><tbody>';
    chart.rows.forEach(function (row, r) {
      h += '<tr class="border-t border-brix-ink/10 ' + (r % 2 ? 'bg-white/[.05]' : 'glass') + '"' +
        (animate ? ' style="opacity:0;transform:translateX(-14px);transition:opacity .4s ease ' + (r * 0.12) + 's,transform .4s ease ' + (r * 0.12) + 's"' : '') + '>';
      row.forEach(function (cell, c) {
        h += '<td class="px-4 py-3 ' + (c === 0 ? 'font-bold text-brix-pink' : 'text-brix-ink') + '">' + (cell ? esc(cell) : '—') + '</td>';
      });
      h += '</tr>';
    });
    tableWrap.innerHTML = h + '</tbody></table>';
    if (animate) {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        $$('tbody tr', tableWrap).forEach(function (tr) { tr.style.opacity = '1'; tr.style.transform = 'none'; });
      }); });
    }
    countEl.textContent = chart.rows.length + ' sizes';
  }

  function gridCols() { return 'grid-template-columns:64px repeat(' + chart.cols.length + ', 1fr) 28px'; }

  function renderManual() {
    head.setAttribute('style', gridCols());
    var h = '<span>Size</span>';
    chart.cols.forEach(function (c, i) {
      h += '<input data-col="' + i + '" aria-label="Column ' + (i + 1) + ' name" value="' + esc(c) + '" class="' + cellCls + ' font-semibold" />';
    });
    head.innerHTML = h + '<span></span>';

    var r = '';
    chart.rows.forEach(function (row, ri) {
      r += '<div class="grid items-center gap-2" style="' + gridCols() + '">';
      row.forEach(function (v, ci) {
        r += '<input data-r="' + ri + '" data-c="' + ci + '" aria-label="Row ' + (ri + 1) + ' ' + (ci === 0 ? 'size' : esc(chart.cols[ci - 1])) + '" value="' + esc(v) + '" class="' + cellCls + '" />';
      });
      r += '<button type="button" data-remove="' + ri + '" aria-label="Remove row ' + (ri + 1) + '" class="text-brix-muted transition hover:text-brix-pink">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></div>';
    });
    rowsEl.innerHTML = r;
  }

  head.addEventListener('input', function (e) {
    var t = e.target; if (t.dataset.col == null) return;
    chart.cols[Number(t.dataset.col)] = t.value; renderTable(false);
  });
  rowsEl.addEventListener('input', function (e) {
    var t = e.target; if (t.dataset.r == null) return;
    chart.rows[Number(t.dataset.r)][Number(t.dataset.c)] = t.value; renderTable(false);
  });
  rowsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-remove]'); if (!b) return;
    chart.rows.splice(Number(b.dataset.remove), 1); renderManual(); renderTable(false);
  });
  $('[data-sc-add]', sc).addEventListener('click', function () {
    var row = ['']; chart.cols.forEach(function () { row.push(''); });
    chart.rows.push(row); renderManual(); renderTable(false);
    rowsEl.scrollTop = rowsEl.scrollHeight;
  });

  var activeTab = 'text-black bg-brix-pink', inactiveTab = 'text-brix-muted';
  $$('[data-sc-mode]', sc).forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.scMode;
      $$('[data-sc-mode]', sc).forEach(function (x) {
        var on = x === b; x.setAttribute('aria-selected', String(on));
        cls(x, activeTab, on); cls(x, inactiveTab, !on);
      });
      $$('[data-sc-panel]', sc).forEach(function (p) { p.hidden = p.dataset.scPanel !== mode; });
      if (mode === 'manual') renderManual();
    });
  });

  $$('[data-sc-preset]', sc).forEach(function (b) {
    b.addEventListener('click', function () { prompt.value = 'Create a size chart for ' + b.dataset.scPreset; });
  });

  genBtn.addEventListener('click', function () {
    clearTimeout(timer);
    loading = true; genBtn.disabled = true; genLabel.textContent = 'Generating…';
    loadingEl.hidden = false; tableWrap.hidden = true;
    timer = setTimeout(function () {
      chart = JSON.parse(JSON.stringify(PRESETS[pickPreset(prompt.value)]));
      loading = false; genBtn.disabled = false; genLabel.textContent = 'Generate size chart';
      loadingEl.hidden = true; tableWrap.hidden = false;
      renderTable(true);
    }, 1400);
  });
})();
