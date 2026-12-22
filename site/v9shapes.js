(function () {
  var s = window.pyShapes, C = s.C, sin = Math.sin, cos = Math.cos, PI = Math.PI, ss = s.ss, mix = s.mix;
  function L(a, b) { return [(a - 640) / 300, (640 - b) / 300]; }
  function heavy(p) { p[4] = 2.4; return p; }
  function tint(list, c) { return list.map(function (p) { return [p[0], p[1], 0, c]; }); }
  var hull = tint([L(470, 566), L(866, 566), L(800, 728), L(540, 728), L(470, 566)], C.CORAL);
  var cabin = tint([L(584, 566), L(584, 462), L(760, 462), L(760, 566)], C.WHITE);
  var chim = tint([L(702, 462), L(702, 392), L(742, 392), L(742, 462)], C.AMBER);
  var win1 = s.circ(L(630, 505)[0], L(630, 505)[1], 0.05, 16, C.AMBER).map(heavy), win2 = s.circ(L(685, 505)[0], L(685, 505)[1], 0.05, 16, C.AMBER).map(heavy);
  var tail = [L(-760, 736).concat([0, C.SKY])].concat(s.bez(L(-760, 736), L(200, 736), L(400, 640), L(540, 728), 40, C.SKY).map(function (p) { p[4] = 0.35; return p; }));
  function loop(v) {
    return s.shape(function (t) {
      var x = sin(t * PI * 2), y = sin(t * PI * 4), e = ss(0, 0.05, t) * ss(1, 0.95, t);
      return [v ? y * 0.40 : x * 1.32, v ? -x * 0.80 : y * 0.60, 0.22 * cos(t * PI * 2), 0.07, t < 0.5 ? mix(C.AMBER, C.CORAL, ss(0, 0.4, t)) : mix(C.CORAL, C.GREEN, ss(0.5, 0.8, t)), 0.25 + 0.65 * e];
    });
  }
  window.pyRows = {
    main: s.shape(function (t) { return [(t - 0.5) * 7, 0, 0, 0.004, C.WHITE, 0.5 + 0.5 * Math.exp(-Math.pow((t - 0.42) * 5, 2))]; }),
    rest: s.shape(function (t) { return [(t - 0.5) * 5, 0, 0, 0.004, C.WHITE, 0.25]; }),
    hero: s.shape(function (t) {
      var u = t * 1.12 - 0.06, x = -2.3 + u * 4.5, lift = ss(0.12, 0.62, u);
      return [x, lift * 1.02 + 0.17 * sin(u * 9.2 - 0.9) * lift - 0.30 * ss(0.72, 1.06, u), -1.05 * sin(lift * PI * 0.92) * ss(0.3, 1, u) + 0.25 * cos(u * 6), 0.012 + 0.40 * Math.pow(sin(PI * s.cl(u)), 1.6), mix(C.WHITE, C.SKY, ss(0.08, 0.42, u)), 0.8];
    }),
    fan: s.shape(function (t) {
      var a = ss(0.60, 0.30, t);
      return [(t - 0.5) * 4.4, 0.02 * sin(t * 6), 0, 0.012 + 0.03 * a, mix(C.VIOLET, C.SKY, ss(0.15, 0.7, t)), 0.9, 0.23 * a];
    }),
    calm: s.shape(function (t) { return [(t - 0.5) * 5, 0.05 * sin(t * 9), 0, 0.12, mix(C.SKY, C.VIOLET, t), 0.4]; }),
    wave: s.shape(function (t) { return [(t - 0.5) * 4.8, 0.16 * sin(t * 13) * sin(PI * t), 0.5 * sin(t * 7), 0.24, mix(C.SKY, C.VIOLET, ss(0.3, 0.9, t)), 0.65]; }),
    burn: s.shape(function (t) { return [(t - 0.5) * 4.8, 0.20 * sin(t * 13 + 2) * sin(PI * t), 0.5 * cos(t * 8), 0.30, mix(C.AMBER, C.CORAL, ss(0.2, 0.7, t)), 0.62]; }),
    land: s.shape(function (t) { return [(t - 0.5) * 4.8, 0.30 * ss(0.60, 0.15, t), 0, 0.02 + 0.26 * ss(0.62, 0.2, t), mix(C.GREEN, C.WHITE, ss(0.5, 0.85, t)), 0.7]; }),
    under: s.shape(function (t) { return [(t - 0.5) * 4.8, -0.55 + 0.75 * ss(0.2, 0.9, t), -0.3 * sin(PI * t), 0.05 + 0.34 * sin(PI * t), mix(C.WHITE, C.SKY, ss(0.05, 0.5, t)), 0.7]; }),
    split: s.shape(function (t) {
      var up = t < 0.5, k = up ? 1 - t * 2 : (t - 0.5) * 2;
      return [-2.3 + k * 4.6, (up ? 0.72 : -0.72) * ss(0.05, 0.5, k), 0, 0.02 + 0.22 * sin(PI * k), up ? C.RED : C.GREEN, 0.62 * ss(0, 0.05, k)];
    }),
    braid: s.shape(function (t) {
      var a = t * PI * 2;
      return [(t - 0.5) * 4.8, 0.62 * sin(a * 2.5), 0.6 * cos(a * 2.5), 0.20, mix(C.AMBER, C.CORAL, 0.5 + 0.5 * sin(a * 2)), 0.6];
    }),
    hoop: s.shape(function (t) {
      var a = t * PI * 4 + PI / 2, r = 1 + 0.05 * sin(a * 3);
      return [cos(a) * r * 1.22, sin(a) * r * 0.80, 0.45 * sin(a + 0.7), 0.13, mix(C.GREEN, C.SKY, 0.18 + 0.18 * sin(a)), 0.5 * ss(0, 0.04, t) * ss(1, 0.96, t)];
    }),
    merge: s.shape(function (t) {
      var y = 1.15 * ss(0.62, 0.05, t);
      return [-2.4 + t * 4.8, y, -0.2 * y, 0.006 + 0.24 * ss(0.6, 0.2, t), mix(C.GREEN, C.WHITE, ss(0.55, 0.8, t)), 0.85];
    }),
    loop: loop(false), loopv: loop(true),
    knot: s.shape(function (t) {
      var a = t * PI * 2, k = Math.pow(sin(PI * t), 0.6);
      return [(-1.9 + 3.8 * t) * 0.7 + 0.72 * sin(a * 5) * k, 0.62 * sin(a * 7 + 0.6) * k, 0.8 * cos(a * 6) * k, 0.12, mix(C.RED, C.AMBER, 0.5 + 0.5 * sin(a * 3)), 0.42];
    }),
    straight: s.shape(function (t) { return [(t - 0.5) * 5, 0, 0, 0.010, C.SKY, 0.9]; }),
    stair: s.shape(function (t) {
      var u = t * 4.4 - 0.7, y = -0.62 + 0.40 * (ss(0.72, 1.28, u) + ss(1.72, 2.28, u) + ss(2.72, 3.28, u));
      return [(t - 0.5) * 4.4, y, 0.15 * sin(t * 9), 0.13, t < 0.6 ? mix(C.VIOLET, C.SKY, ss(0.1, 0.5, t)) : mix(C.SKY, C.GREEN, ss(0.62, 0.86, t)), 0.6];
    }),
    spine: s.shape(function (t) { return [0.06 * sin(t * 9), 1.4 - t * 2.8, 0, 0.05, mix(C.SKY, C.VIOLET, t), 0.6]; }),
    three: s.shape(function (t) { var a = ss(0.15, 0.6, t); return [-2.3 + t * 4.6, 0, 0.2 * a, 0.03 + 0.03 * a, mix(C.WHITE, C.SKY, a), 0.45, 0.16 * a]; }),
    boat: s.path(s.poly(tail, hull, cabin, chim, win1, win2), { spread: 0.03, gain: 0.62 })
  };
})();
