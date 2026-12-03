// The opening exhibit: move b and t, and compare the two sides of Lemma A.1 as printed.
(function () {
  'use strict';
  var L = window.LemmaA1, root = document.querySelector('.exhibit');
  if (!L || !root) return;
  document.documentElement.classList.add('js');
  var B_MIN = -1.5, B_MAX = 1.5, B_GAP = 0.2, Y_MAX = 13;
  var bIn = document.getElementById('b'), tIn = document.getElementById('t');
  var bOut = document.getElementById('b-out'), tOut = document.getElementById('t-out');
  var vLeft = document.getElementById('v-left'), vRight = document.getElementById('v-right');
  var verdict = document.getElementById('verdict-text'), svg = document.getElementById('plot');
  var NS = 'http://www.w3.org/2000/svg', lastSign = 1, drawnT = null, dot = null;
  var PX = { x0: 46, x1: 548, y0: 186, y1: 14 };
  function X(b) { return PX.x0 + (b - B_MIN) / (B_MAX - B_MIN) * (PX.x1 - PX.x0); }
  function Y(g) { return PX.y0 - Math.min(g, Y_MAX) / Y_MAX * (PX.y0 - PX.y1); }
  function el(name, attrs, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    svg.appendChild(e);
    return e;
  }
  function fmt(v) { return v.toFixed(4).replace('-', '−'); }
  function num(v, digits) { return v.toFixed(digits).replace('-', '−'); }

  function drawPlot(t) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    el('rect', { x: X(-B_GAP), y: PX.y1, width: X(B_GAP) - X(-B_GAP), height: PX.y0 - PX.y1, 'class': 'excluded' });
    el('line', { x1: PX.x0, y1: PX.y0, x2: PX.x1, y2: PX.y0, 'class': 'axis' });
    el('line', { x1: PX.x0, y1: PX.y0, x2: PX.x0, y2: PX.y1, 'class': 'axis' });
    [-1.5, -1, -0.5, 0.5, 1, 1.5].forEach(function (b) {
      el('line', { x1: X(b), y1: PX.y0, x2: X(b), y2: PX.y0 + 4, 'class': 'axis' });
      el('text', { x: X(b), y: PX.y0 + 17, 'text-anchor': 'middle' }, num(b, 1).replace('.0', ''));
    });
    [0, 4, 8, 12].forEach(function (g) {
      el('line', { x1: PX.x0 - 4, y1: Y(g), x2: PX.x0, y2: Y(g), 'class': 'axis' });
      el('text', { x: PX.x0 - 8, y: Y(g) + 4, 'text-anchor': 'end' }, String(g));
    });
    el('text', { x: X(0), y: PX.y0 + 17, 'text-anchor': 'middle' }, '0');
    el('text', { x: PX.x1, y: PX.y0 + 36, 'text-anchor': 'end' }, 'b');
    el('text', { x: PX.x0 - 30, y: PX.y1 - 2 }, 'right side as printed minus left side');
    var d = '', n = 56;
    for (var i = 0; i <= n; i++) {
      var b = B_MIN + (-B_GAP - B_MIN) * i / n;
      var g = L.rightPrinted(b, t) - L.left(b, t, 600);
      d += (i ? ' L' : 'M') + X(b).toFixed(1) + ' ' + Y(g).toFixed(1);
    }
    el('path', { d: d, 'class': 'differ' });
    el('line', { x1: X(B_GAP), y1: Y(0), x2: X(B_MAX), y2: Y(0), 'class': 'agree' });
    dot = el('circle', { r: 6, 'class': 'dot' });
    svg.setAttribute('aria-label', 'Right side as printed minus left side, against b, at t = ' + num(t, 2) +
      ': zero for positive b, and 2 times the square root of t over the absolute value of b for negative b.');
    drawnT = t;
  }

  function update() {
    var b = parseFloat(bIn.value), t = parseFloat(tIn.value);
    if (Math.abs(b) < B_GAP) { b = (b === 0 ? lastSign : Math.sign(b)) * B_GAP; bIn.value = b; }
    lastSign = Math.sign(b);
    var left = L.left(b, t), right = L.rightPrinted(b, t), gap = right - left;
    var agree = Math.abs(gap) < 1e-6;
    root.setAttribute('data-state', agree ? 'agree' : 'differ');
    root.setAttribute('data-covers', b > 0 ? 'yes' : 'no');
    root.setAttribute('data-refuted', (b === -1 && t === 1) ? 'yes' : 'no');
    bOut.textContent = num(b, 2); tOut.textContent = num(t, 2);
    vLeft.textContent = fmt(left); vRight.textContent = fmt(right);
    verdict.textContent = agree
      ? 'The two sides agree: they differ by less than 0.000001.'
      : 'The right side as printed is larger by ' + fmt(gap) + '.';
    if (drawnT !== t) drawPlot(t);
    dot.setAttribute('cx', X(b)); dot.setAttribute('cy', Y(agree ? 0 : gap));
  }

  // A link such as #b=-1&t=1 opens the page at that case.
  var m = /b=(-?[0-9.]+)/.exec(location.hash), mt = /t=([0-9.]+)/.exec(location.hash);
  if (m && isFinite(parseFloat(m[1]))) bIn.value = Math.max(B_MIN, Math.min(B_MAX, parseFloat(m[1])));
  if (mt && isFinite(parseFloat(mt[1]))) tIn.value = parseFloat(mt[1]);
  bIn.addEventListener('input', update);
  tIn.addEventListener('input', update);
  Array.prototype.forEach.call(document.querySelectorAll('[data-set-b]'), function (btn) {
    btn.addEventListener('click', function () {
      bIn.value = btn.getAttribute('data-set-b'); tIn.value = btn.getAttribute('data-set-t'); update();
    });
  });
  update();
})();
