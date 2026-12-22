(function () {
  var s = window.pyShapes, C = s.C, sin = Math.sin, cos = Math.cos, PI = Math.PI, ss = s.ss, mix = s.mix;
  function ink(list, c) { return list.map(function (p) { return [p[0], p[1], 0, c]; }); }
  function box(x, y, w, h, c) { return ink([[x, y], [x, y + h], [x + w, y + h], [x + w, y], [x, y]], c); }
  var STEEL = [0.55, 0.80, 1.0], HULL = [1.0, 0.36, 0.22];
  var LAMP = [0.62, 0.496, 0.27];
  function pane(x, y) { var o = []; for (var i = 0; i < 7; i++) o.push([x + (i % 2 ? 0.10 : 0), y + i * 0.014, 0, LAMP, 0.9]); return o; }
  var ship = [
    [[-13, 0, 0, [0.07, 0.22, 0.36]], [-1.42, 0, 0, [0.07, 0.22, 0.36], 0.09]],
    ink(s.bez([-1.52, 0.30], [-1.52, 0.10], [-1.46, -0.02], [-1.34, -0.06], 8).map(function (p) { return p; }), HULL),
    ink([[-1.52, 0.30], [1.00, 0.30]], HULL),
    ink([[1.00, 0.30]].concat(s.bez([1.00, 0.30], [1.20, 0.31], [1.44, 0.38], [1.72, 0.50], 10)).concat(s.bez([1.72, 0.50], [1.52, 0.32], [1.36, 0.12], [1.28, -0.06], 10)), HULL),
    ink([[-1.44, 0.12], [1.38, 0.12]], HULL),
    ink([[-1.36, 0.30], [-1.36, 0.92], [-0.96, 0.92], [-0.96, 0.30]], C.WHITE),
    ink([[-1.44, 0.92], [-0.86, 0.92], [-0.86, 1.05], [-1.40, 1.05], [-1.44, 0.92]], C.WHITE),
    ink([[-1.36, 0.985], [-0.90, 0.985]], C.AMBER),
    ink([[-1.32, 1.05], [-1.32, 1.26], [-1.20, 1.26], [-1.20, 1.05]], HULL),
    ink([[-1.04, 1.05], [-1.04, 1.46]], STEEL),
    ink([[-1.14, 1.32], [-0.94, 1.32]], STEEL),
    box(-0.80, 0.30, 0.42, 0.19, C.GREEN), box(-0.80, 0.49, 0.42, 0.19, STEEL), box(-0.80, 0.68, 0.42, 0.19, C.VIOLET),
    box(-0.36, 0.30, 0.42, 0.19, STEEL), box(-0.36, 0.49, 0.42, 0.19, C.CORAL), box(-0.36, 0.68, 0.42, 0.19, C.GREEN),
    box(0.08, 0.30, 0.42, 0.19, C.VIOLET), box(0.08, 0.49, 0.42, 0.19, C.GREEN),
    box(0.52, 0.30, 0.42, 0.19, STEEL),
    ink([[1.24, 0.34], [1.24, 0.78]], STEEL),
    pane(-1.28, 0.74), pane(-1.10, 0.74), pane(-1.28, 0.56), pane(-1.10, 0.56), pane(-1.28, 0.38), pane(-1.10, 0.38)
  ];
  function loop(v) {
    return s.shape(function (t) {
      var x = sin(t * PI * 2), y = sin(t * PI * 4), e = ss(0, 0.07, t) * ss(1, 0.93, t);
      return [v ? y * 0.40 : x * 1.32, v ? -x * 0.80 : y * 0.60, 0.22 * cos(t * PI * 2), 0.008 + 0.062 * e, t < 0.5 ? mix(C.AMBER, C.CORAL, ss(0, 0.4, t)) : mix(C.CORAL, C.GREEN, ss(0.5, 0.56, t)), 0.9];
    });
  }
  function rect(flat, ratio, r) {
    var w = 1, h = 1 / ratio, pts = [], n = 10, i;
    function arc(cx, cy, from) { for (i = 0; i <= n; i++) { var a = from - i / n * PI / 2; pts.push([cx + cos(a) * r, cy + sin(a) * r]); } }
    pts.push([-w, 0]);
    arc(-w + r, h - r, PI); arc(w - r, h - r, PI / 2); arc(w - r, -h + r, 0); arc(-w + r, -h + r, -PI / 2);
    pts.push([-w, 0]);
    var len = [0], tot = 0;
    for (i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(tot); }
    return s.shape(function (t) {
      var d = t * tot, k = 1;
      while (k < pts.length - 1 && len[k] < d) k++;
      var f = (d - len[k - 1]) / Math.max(1e-6, len[k] - len[k - 1]);
      var x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, y = (pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f) / h;
      return [x, flat ? 0 : y, 0, 0.003, [1, 0.95, 0.88], 0.85];
    });
  }
  window.pyRows = {
    main: s.shape(function (t) { return [(t - 0.5) * 7, 0, 0, 0.004, C.WHITE, 0.5 + 0.5 * Math.exp(-Math.pow((t - 0.42) * 5, 2))]; }),
    rest: s.shape(function (t) { return [(t - 0.5) * 5, 0, 0, 0.004, C.WHITE, 0.25]; }),
    hero: s.shape(function (t) {
      var u = t * 1.12 - 0.06, x = -2.3 + u * 4.5, lift = ss(0.12, 0.62, u);
      return [x, lift * 1.02 + 0.17 * sin(u * 9.2 - 0.9) * lift - 0.30 * ss(0.72, 1.06, u), -1.05 * sin(lift * PI * 0.92) * ss(0.3, 1, u) + 0.25 * cos(u * 6), 0.012 + 0.40 * Math.pow(sin(PI * s.cl(u)), 1.6), mix(C.WHITE, C.SKY, ss(0.08, 0.42, u)), 0.8];
    }),
    weave: s.shape(function (t) {
      var x = -2.2 + t * 6.2;
      return [x, 0.20 * sin(x * 2.3) + 0.07 * sin(x * 5.1 + 1), 0.35 * sin(x * 1.9), 0.20, mix(C.VIOLET, C.SKY, ss(0.1, 0.42, t)), 0.8, 0.17];
    }),
    rails: s.shape(function (t) { return [-2.2 + t * 6.2, 0, 0, 0.010, mix(C.VIOLET, C.SKY, ss(0.1, 0.42, t)), 0.9, 0.23]; }),
    fan: s.shape(function (t) { return [-2.2 + t * 6.2, 0, 0, 0.010, mix(C.VIOLET, C.SKY, ss(0.1, 0.42, t)), 0.9, 0.23 * ss(0.42, 0.24, t)]; }),
    calm: s.shape(function (t) { return [(t - 0.5) * 5, 0.05 * sin(t * 9), 0, 0.12, mix(C.SKY, C.VIOLET, t), 0.4]; }),
    wire: s.shape(function (t) { return [(t - 0.5) * 5, 0.022 * sin(t * 8), 0, 0.016, C.SKY, 0.9]; }),
    line: s.shape(function (t) { return [(t - 0.5) * 5, 0, 0, 0.012, mix(C.GREEN, C.WHITE, 0.2), 0.85]; }),
    under: s.shape(function (t) { return [(t - 0.5) * 4.8, -0.55 + 0.75 * ss(0.2, 0.9, t), -0.3 * sin(PI * t), 0.05 + 0.34 * sin(PI * t), mix(C.WHITE, C.SKY, ss(0.05, 0.5, t)), 0.7]; }),
    loop: loop(false), loopv: loop(true),
    knot: s.shape(function (t) {
      var a = t * PI * 2, k = Math.pow(sin(PI * t), 0.6);
      return [(-1.9 + 3.8 * t) * 0.7 + 0.72 * sin(a * 5) * k, 0.62 * sin(a * 7 + 0.6) * k, 0.8 * cos(a * 6) * k, 0.12, mix(C.RED, C.AMBER, 0.5 + 0.5 * sin(a * 3)), 0.42 * ss(0, 0.12, t) * ss(1, 0.88, t)];
    }),
    spine: s.shape(function (t) { return [0.012 * sin(t * 40), -t, 0, 0.006, mix(C.SKY, C.VIOLET, t), 0.9]; }),
    three: s.shape(function (t) { return [-2.4 + t * 4.8, 0, 0, 0.012, mix(C.WHITE, C.SKY, ss(0, 0.5, t)), 0.8, 0.05]; }),
    slit: rect(true, 1.65, 0.034), frame: rect(false, 1.65, 0.034), slitv: rect(true, 0.75, 0.079), framev: rect(false, 0.75, 0.079),
    macro: s.shape(function (t) {
      return [(t - 0.5) * 9, 0.55 * sin((t - 0.5) * 3.4) + 0.12 * sin(t * 11), 0.5 * cos(t * 5), 0.86, mix(C.SKY, C.CORAL, ss(0.30, 0.78, t)), 0.9];
    }),
    boat: s.path(s.poly.apply(null, ship), { spread: 0.007, gain: 0.62 })
  };
})();
