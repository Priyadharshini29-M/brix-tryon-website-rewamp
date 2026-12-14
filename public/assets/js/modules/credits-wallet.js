/* Extra-credit calculator on /pricing. No-op unless [data-credit-buy] exists. */
(function () {
  'use strict';
  var root = document.querySelector('[data-credit-buy]');
  if (!root) return;
  var rate = parseFloat(root.dataset.rate), min = parseInt(root.dataset.min, 10), max = parseInt(root.dataset.max, 10);
  var input = root.querySelector('[data-cb-input]');
  var total = root.querySelector('[data-cb-total]');
  var count = root.querySelector('[data-cb-count]');
  var presets = Array.prototype.slice.call(root.querySelectorAll('[data-cb-preset]'));

  function update() {
    var n = Math.max(min, Math.min(max, parseInt(input.value, 10) || min));
    total.textContent = '₹' + (n * rate).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    count.textContent = n.toLocaleString('en-IN');
    presets.forEach(function (b) {
      var on = parseInt(b.dataset.cbPreset, 10) === n;
      b.classList.toggle('border-[#FFFFFF]', on);
      b.classList.toggle('text-[#FFFFFF]', on);
      b.classList.toggle('bg-[#FFFFFF]/5', on);
    });
  }
  input.addEventListener('input', update);
  input.addEventListener('blur', function () {
    input.value = Math.max(min, Math.min(max, parseInt(input.value, 10) || min));
    update();
  });
  presets.forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.dataset.cbPreset; update(); });
  });
  update();
})();
