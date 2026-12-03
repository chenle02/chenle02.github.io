// The two sides of Lemma A.1 of Chen and Dalang (2015), computed numerically.
// Nothing here is a proof: the proofs are the Lean theorems quoted on the page.
(function (root) {
  'use strict';
  // erf by its all-positive series: erf(x) = 2/sqrt(pi) * exp(-x^2) * sum_n 2^n x^(2n+1) / (1*3*...*(2n+1)).
  function erf(x) {
    var a = Math.abs(x);
    if (a > 6) return x > 0 ? 1 : -1;
    var term = a, sum = a, n = 0;
    while (term > sum * 1e-17 && n < 400) {
      n += 1;
      term *= 2 * a * a / (2 * n + 1);
      sum += term;
    }
    var v = 2 / Math.sqrt(Math.PI) * Math.exp(-a * a) * sum;
    return x >= 0 ? v : -v;
  }
  function Phi(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }
  // Left side: pi * int_0^t exp(pi b^2 u) Phi(sqrt(2 pi b^2 u)) du, by Simpson's rule after u = s^2
  // (the substitution removes the square-root behaviour at u = 0).
  function left(b, t, steps) {
    var c = Math.PI * b * b, S = Math.sqrt(t), n = steps || 6000, h = S / n, sum = 0;
    function f(s) { return 2 * s * Math.exp(c * s * s) * Phi(Math.sqrt(2 * c) * s); }
    for (var i = 0; i <= n; i++) {
      sum += (i === 0 || i === n ? 1 : (i % 2 ? 4 : 2)) * f(i * h);
    }
    return Math.PI * sum * h / 3;
  }
  // Right side exactly as printed: exp(pi b^2 t) Phi(sqrt(2 pi b^2 t)) / b^2 - 1/(2 b^2) - sqrt(t)/b.
  function rightPrinted(b, t) {
    var c = Math.PI * b * b * t;
    return Math.exp(c) * Phi(Math.sqrt(2 * c)) / (b * b) - 1 / (2 * b * b) - Math.sqrt(t) / b;
  }
  root.LemmaA1 = { erf: erf, Phi: Phi, left: left, rightPrinted: rightPrinted };
})(typeof window !== 'undefined' ? window : globalThis);
