(function () {
  var root = document.documentElement, motion = root.classList.contains("motion"), os = root.getAttribute("data-os") || "other";
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(a, b, v) { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function vcmp(a, b) {
    var x = String(a).replace(/^v/, "").split("."), y = String(b).replace(/^v/, "").split(".");
    for (var i = 0; i < 3; i++) { var d = (+x[i] || 0) - (+y[i] || 0); if (d) return d; }
    return 0;
  }
  function gate(tag) { $$("[data-min-version]").forEach(function (el) { if (vcmp(tag, el.getAttribute("data-min-version")) >= 0) el.hidden = false; }); }
  if (/^(localhost|127\.0\.0\.1|vaache\.github\.io)$/.test(location.hostname)) gate("999.0.0");
  function getJSON(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }); }
  try {
    var lt = JSON.parse(sessionStorage.getItem("py-latest") || "null");
    if (lt && lt.tag) gate(lt.tag);
    else getJSON("https://api.github.com/repos/pullyard/pullyard/releases/latest").then(function (r) {
      if (!r || !r.tag_name) return;
      sessionStorage.setItem("py-latest", JSON.stringify({ tag: r.tag_name, date: r.published_at }));
      gate(r.tag_name);
    }).catch(function () {});
    var stars = function (n) { var el = $("[data-stars]"); if (el && n) { el.textContent = n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n); el.hidden = false; } };
    var cached = sessionStorage.getItem("py-stars");
    if (cached) stars(+cached);
    else getJSON("https://api.github.com/repos/pullyard/pullyard").then(function (j) { if (j && j.stargazers_count) { sessionStorage.setItem("py-stars", j.stargazers_count); stars(j.stargazers_count); } }).catch(function () {});
  } catch (e) {}

  var base = "https://github.com/pullyard/pullyard/releases/latest/download/";
  var dl = {
    mac: [base + "PullYard.dmg", "Download for macOS", "#i-apple", "macOS 14+, Apple Silicon and Intel."],
    windows: [base + "PullYard-windows-x64-setup.exe", "Download for Windows", "#i-windows", "Windows 10 and 11, x64. ARM64 below."],
    linux: [base + "PullYard-linux-x86_64.flatpak", "Download for Linux", "#i-linux", "Flatpak for any distribution. .deb and tarball below."]
  }[os];
  if (dl) {
    $$("[data-download],[data-download-final]").forEach(function (b) { b.href = dl[0]; });
    $("[data-download-label]").textContent = dl[1];
    $("[data-download-icon] use").setAttribute("href", dl[2]);
    $("[data-os-note]").textContent = dl[3];
  } else {
    $$("[data-download-label],[data-final-label]").forEach(function (s) { s.textContent = "Get it for your computer"; });
    $("[data-download-icon]").style.display = "none";
    $("[data-os-note]").textContent = "For macOS, Windows and Linux.";
  }

  var rows = window.pyRows, names = Object.keys(rows), idx = {};
  names.forEach(function (n, i) { idx[n] = i; });
  var cv = $("#sky"), light = null;
  try { light = window.pyLight(cv, names.map(function (n) { return rows[n]; })); } catch (e) {}
  if (light) cv.style.background = "none";

  var BLUE = [0.3, 0.6, 1], WARM = [1, 0.42, 0.25], LEAF = [0.22, 0.85, 0.5], DUSK = [0.5, 0.42, 1];
  var W = 0, H = 0, A = 1, small = false, keys = [], pins = [], y = window.scrollY, sy = y, docH = 1;
  var by = {};
  $$("[data-k]").forEach(function (el) { by[el.getAttribute("data-k")] = { el: el, top: 0, h: 0 }; });
  $$("[data-pin]").forEach(function (el) {
    pins.push({ el: el, name: el.getAttribute("data-pin"), n: +el.getAttribute("data-steps") || 0, parts: $$("[data-s]", el), at: -1, sec: by[el.getAttribute("data-k")] });
  });

  function film() {
    var hh = (parseFloat(getComputedStyle($(".hero")).getPropertyValue("--hz")) || 36) / 100, base = hh * 2 - 1, list = [];
    var vx = small ? 0 : 0.72, vy = small ? 0.72 : 0;
    function add(sec, p, shape, o) {
      var k = { sec: sec, p: p, shape: shape, x: 0, y: 0, scale: 1, yaw: 0, pitch: 0, hor: hh, water: 1, main: 1, gain: 1, amp: 1, tint: BLUE, stars: 1, veilx: 0, veily: 0 };
      for (var n in o) k[n] = o[n];
      if (sec === "flow") { k.veilx = vx; k.veily = vy; }
      list.push(k);
    }
    var wide = small ? 0.62 : 1;
    add("hero", 0, "hero", { y: base, x: small ? 0.62 : 0.42, scale: small ? 0.72 : 1 });
    add("hosts", 0.02, "fan", { y: small ? 0.32 : 0, hor: 0.12, main: 0.6, scale: small ? 0.8 : 1, x: small ? 0.52 : -0.35 });
    add("hosts", 0.92, "fan", { y: small ? 0.32 : 0, hor: 0.12, main: 0.6, scale: small ? 0.8 : 1, x: small ? 0.3 : -0.55 });
    add("say", 0.02, "wave", { hor: 0.16, main: 0.5, gain: 0.7, scale: 1.1, tint: DUSK });
    add("say", 0.30, "wave", { hor: 0.16, main: 0.5, gain: 0.7, scale: 1.2, x: -0.12, tint: DUSK });
    add("say", 0.42, "burn", { hor: 0.16, main: 0.5, gain: 0.7, scale: 1.1, tint: WARM });
    add("say", 0.62, "burn", { hor: 0.16, main: 0.5, gain: 0.7, scale: 1.2, x: -0.12, tint: WARM });
    add("say", 0.74, "land", { y: -0.68, hor: 0.16, gain: 0.8, scale: 1.2, tint: LEAF });
    add("say", 1, "land", { y: -0.52, hor: 0.24, gain: 0.8, scale: 1.2, tint: LEAF });
    add("flow", 0.04, "under", { hor: 0.24, x: 0.1, scale: wide });
    add("flow", 0.17, "under", { hor: 0.24, scale: wide });
    add("flow", 0.25, "split", { hor: 0.14, main: 0.5, scale: wide, y: small ? 0.3 : 0 });
    add("flow", 0.37, "split", { hor: 0.14, main: 0.5, scale: wide * 1.1, y: small ? 0.3 : 0 });
    add("flow", 0.45, "braid", { hor: 0.14, main: 0.5, y: small ? 0.4 : 0.05, x: 0.2, scale: wide, tint: WARM });
    add("flow", 0.57, "braid", { hor: 0.14, main: 0.5, y: small ? 0.4 : 0.05, x: -0.2, scale: wide, tint: WARM });
    add("flow", 0.65, "hoop", { hor: 0.10, main: 0.5, x: small ? 0 : A * 0.36, y: small ? 0.42 : 0, scale: small ? 0.42 : 0.92, tint: LEAF });
    add("flow", 0.77, "hoop", { hor: 0.10, main: 0.5, x: small ? 0 : A * 0.36, y: small ? 0.42 : 0, scale: small ? 0.42 : 0.92, yaw: 0.3, pitch: 0.2, tint: LEAF });
    add("flow", 0.86, "merge", { hor: 0.16, y: -0.68, scale: wide, tint: LEAF });
    add("flow", 1, "merge", { hor: 0.16, y: -0.68, x: -0.5, scale: wide, tint: LEAF });
    var loopS = Math.min(0.88, A * 0.68);
    root.style.setProperty("--lobe", (loopS * 37.5).toFixed(1) + "vh");
    var lo = small ? "loopv" : "loop";
    add("loop", 0.06, lo, { hor: 0.045, main: 0.4, y: small ? 0.02 : -0.12, scale: small ? 0.74 : loopS, yaw: 0.05, tint: WARM });
    add("loop", 0.94, lo, { hor: 0.045, main: 0.4, y: small ? 0.02 : -0.12, scale: small ? 0.74 : loopS, yaw: -0.05, tint: LEAF });
    add("calm1", 0.3, "rest", { hor: 0.06, y: -0.88, gain: 0.3, main: 0.3, tint: BLUE });
    add("try", 0.0, "calm", { hor: 0.14, y: -0.4, gain: 0.45 });
    add("try", 0.9, "calm", { hor: 0.14, y: 0.1, gain: 0.5 });
    add("tabs", 0.02, "knot", { hor: 0.10, main: 0.4, scale: small ? 0.62 : 1, tint: WARM, gain: 0.85 });
    add("tabs", 0.36, "knot", { hor: 0.10, main: 0.4, scale: small ? 0.58 : 0.92, yaw: 0.35, tint: WARM, gain: 0.85 });
    add("tabs", 0.66, "straight", { hor: 0.24, main: 0.6, y: small ? -0.24 : -0.34, tint: BLUE });
    add("tabs", 1, "straight", { hor: 0.24, main: 1, y: -0.52, tint: BLUE });
    add("calm2", 0.6, "rest", { hor: 0.07, y: -0.86, gain: 0.3, main: 0.3 });
    add("board", 0.05, "stair", { hor: 0.08, main: 0.4, scale: small ? 0.8 : 1, x: small ? 0.15 : 0.42, y: small ? 0.1 : -0.1, tint: DUSK });
    add("board", 0.95, "stair", { hor: 0.08, main: 0.4, scale: small ? 0.8 : 1, x: small ? -0.15 : 0.3, y: small ? 0.1 : -0.16, tint: LEAF });
    add("inside", 0.15, "calm", { hor: 0.06, main: 0.3, y: 0.0, gain: 0.34, amp: 2.4, tint: DUSK });
    add("inside", 0.85, "calm", { hor: 0.06, main: 0.3, y: 0.0, gain: 0.34, amp: 2.4, yaw: 0.2, tint: DUSK });
    add("story", 0.12, "spine", { hor: 0.06, main: 0.3, x: -A * (small ? 0.86 : 0.74), tint: DUSK });
    add("story", 0.9, "spine", { hor: 0.06, main: 0.3, x: -A * (small ? 0.86 : 0.74), y: 0.1, tint: BLUE });
    add("faq", 0.25, "rest", { hor: 0.06, main: 0.25, y: -0.88, gain: 0.2 });
    add("faq", 0.8, "rest", { hor: 0.06, main: 0.25, y: -0.88, gain: 0.2 });
    add("install", 0.2, "three", { hor: 0.16, y: small ? 0.5 : 0.34, scale: small ? 0.7 : 1, gain: 0.4, main: 0.6 });
    add("install", 0.7, "three", { hor: 0.16, y: small ? 0.5 : 0.2, scale: small ? 0.7 : 1, gain: 0.4 });
    add("end", 0.5, "boat", { hor: 0.3, y: -0.4 + 0.294 * (small ? 0.35 : 0.54), x: small ? A * 0.2 : A * 0.52, scale: small ? 0.35 : 0.54 });
    add("end", 1, "boat", { hor: 0.3, y: -0.4 + 0.294 * (small ? 0.35 : 0.54), x: small ? A * 0.3 : A * 0.60, scale: small ? 0.35 : 0.54 });
    return list;
  }

  var hosts = $$("[data-hosts] li"), chips = $$("[data-chips] span"), glass = $("[data-glass]");
  var seat = chips.map(function (c, i) { var a = i * 2.4, r = 0.52 + 0.44 * ((i * 7 % 14) / 14); return [Math.cos(a) * r, Math.sin(a) * r, (i % 5 - 2) * 3]; });

  function measure() {
    W = root.clientWidth; H = window.innerHeight; A = W / H; small = W <= 760;
    var top = window.scrollY;
    for (var n in by) { var r = by[n].el.getBoundingClientRect(); by[n].top = r.top + top; by[n].h = r.height; }
    docH = root.scrollHeight;
    keys = film().filter(function (k) { return by[k.sec].h > 0; });
    keys.forEach(function (k) {
      var s = by[k.sec], pin = motion && s.el.classList.contains("pin");
      k.at = pin ? s.top + (s.h - H) * k.p : s.top - H * 0.5 + s.h * k.p;
      if (k.sec === "hero") k.at = 0;
      if (k.sec === "end" && k.p === 1) k.at = s.top + s.h - H * 0.6;
      k.row = idx[k.shape];
    });
    keys.sort(function (a, b) { return a.at - b.at; });
    force = true;
  }

  var FIELDS = ["x", "y", "scale", "yaw", "pitch", "hor", "water", "main", "gain", "amp", "stars", "veilx", "veily"];
  var st = { t: 0, a: 0, b: 0, m: 0, sky: 1, flow: 1, strands: 40, tint: [0, 0, 0] };
  function pose(at) {
    var i = 0;
    while (i < keys.length - 2 && keys[i + 1].at <= at) i++;
    var a = keys[i], b = keys[i + 1], p = cl((at - a.at) / Math.max(1, b.at - a.at), 0, 1), e = p * p * (3 - 2 * p);
    st.a = a.row; st.b = b.row; st.m = a.row === b.row ? 0 : p;
    for (var f = 0; f < FIELDS.length; f++) st[FIELDS[f]] = lerp(a[FIELDS[f]], b[FIELDS[f]], e);
    for (var c = 0; c < 3; c++) st.tint[c] = lerp(a.tint[c], b.tint[c], e);
  }

  function step(p, at) {
    if (at === p.at) return;
    p.at = at;
    p.el.setAttribute("data-at", at);
    p.parts.forEach(function (el) {
      var s = +el.getAttribute("data-s");
      el.classList.toggle("on", s === at);
      el.classList.toggle("past", s < at);
      if (p.name === "loop" && el.classList.contains("card")) el.classList.toggle("keep", s === at || at === 1 && s === 0 || at === 2 && s === 0 || at === 3 && s === 2);
    });
  }
  function scenes(at) {
    for (var i = 0; i < pins.length; i++) {
      if (!pins[i].sec.h) continue;
      var p = pins[i], q = (at - p.sec.top) / Math.max(1, p.sec.h - H);
      if (q < -0.7 || q > 1.7) { if (p.near) { p.near = false; if (p.n) step(p, q < 0 ? -1 : p.n - 1); } continue; }
      p.near = true;
      if (p.n) step(p, q < -0.12 ? -1 : Math.floor(cl(q, 0, 0.9999) * p.n));
      if (p.name === "hosts") hostScene(p, q);
      else if (p.name === "flow") glassScene(q);
      else if (p.name === "tabs") chipScene(q);
    }
  }
  function hostScene(p, q) {
    var lit = q > 0.42;
    if (lit !== p.lit) { p.lit = lit; p.el.classList.toggle("lit", lit); }
    for (var i = 0; i < hosts.length; i++) {
      var g = 2.5 - i, go = ss(0.12 + i * 0.05, 0.62 + i * 0.05, q), sc = small ? 0.8 : 1;
      var bend = ss(0.35, 0.85, go), x = lerp(W * 0.034 + 4, W * (small ? 0.5 : 0.36), go), yy = -g * 0.23 * sc * H * 0.5 * (1 - bend);
      hosts[i].style.transform = "translate3d(" + x.toFixed(1) + "px," + yy.toFixed(1) + "px,0)";
      hosts[i].style.opacity = (ss(-0.5, -0.1, q) * (1 - ss(0.30, 0.55, go))).toFixed(3);
    }
  }
  function glassScene(q) {
    var up = 1 - ss(-0.75, 0.03, q), down = ss(0.93, 1.25, q);
    glass.style.transform = "translate3d(0," + (up * H * 0.75 + down * H * 0.12).toFixed(1) + "px,0) scale(" + (1 - up * 0.12 - down * 0.06).toFixed(4) + ")";
  }
  function chipScene(q) {
    var inn = ss(-0.7, 0, q), out = ss(0.22, 0.56, q);
    for (var i = 0; i < chips.length; i++) {
      var s = seat[i], d = ss(i * 0.02, 0.6 + i * 0.028, out), r = (1.5 - 0.5 * inn) * (1 - d);
      chips[i].style.transform = "translate(-50%,-50%) translate3d(" + (s[0] * r * W * (small ? 0.4 : 0.44)).toFixed(1) + "px," + (s[1] * r * H * 0.42).toFixed(1) + "px,0) rotate(" + (s[2] * (1 - d)).toFixed(2) + "deg) scale(" + (1 - d * 0.6).toFixed(3) + ")";
      chips[i].style.opacity = (inn * (1 - ss(0.72, 1, d))).toFixed(3);
    }
  }

  var last = 0, clock = 0, quiet = 0, force = true, intro = motion ? 0 : 1, odd = false, shown = -1e9, drawn = false;
  function frame(now) {
    requestAnimationFrame(frame);
    var ms = last ? now - last : 16.7, dt = Math.min(ms, 50) / 1000;
    last = now;
    y = window.scrollY;
    var far = y - sy;
    sy = Math.abs(far) > H * 2.5 ? y : Math.abs(far) < 0.3 ? y : sy + far * (1 - Math.exp(-11 * dt));
    var moving = sy !== shown || force;
    quiet = moving ? 0 : quiet + ms;
    if (moving) { scenes(sy); shown = sy; force = false; }
    if (!light) return;
    clock += dt;
    odd = !odd;
    if (quiet > 500 && intro >= 1 && odd) return;
    if (quiet < 400 && intro >= 1) light.pace(ms);
    pose(sy);
    if (intro < 1 && drawn) intro = Math.min(1, intro + dt / 2.4);
    if (intro < 1 && sy < H * 0.5) { var e = 1 - Math.pow(1 - intro, 3); st.a = idx.main; st.b = idx.hero; st.m = e; st.gain *= 0.25 + 0.75 * e; }
    st.t = clock + 20;
    st.strands = small ? 28 : 40;
    if (light.draw(st) && !drawn) { drawn = true; root.classList.add("lit"); }
  }
  function still() {
    y = sy = window.scrollY;
    if (!light) return;
    pose(sy); st.t = 20; st.strands = small ? 28 : 40;
    if (!light.draw(st)) setTimeout(still, 60);
  }

  var lw = 0, lh = 0, rt = 0;
  function resized() {
    var w = root.clientWidth, h = window.innerHeight;
    if (w === lw && Math.abs(h - lh) < 160) return;
    lw = w; lh = h;
    measure();
    if (light) light.fit();
    if (!motion) still();
  }
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resized, 120); });
  if ("ResizeObserver" in window) {
    var mt = 0;
    new ResizeObserver(function () { clearTimeout(mt); mt = setTimeout(function () { if (Math.abs(root.scrollHeight - docH) > 2) measure(); }, 160); }).observe(document.body);
  }
  lw = root.clientWidth; lh = window.innerHeight;
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  if (motion) {
    pins.forEach(function (p) { p.near = true; });
    $$(".agent-more .big,.facts div,.try-head>*,.versus tr,.after,.inside-head>*,.story blockquote p,.story footer,.faq-side,.s-inst .sec-head>*,.os-tabs,.end .cta").forEach(function (el) { el.classList.add("up"); });
    $$(".facts div").forEach(function (el, i) { el.style.setProperty("--dl", (i % 3) * 0.08 + "s"); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    $$(".up,[data-log] li,.end").forEach(function (el) { io.observe(el); });
    var fo = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting); }); }, { rootMargin: "-49% 0px -49% 0px" });
    var low = 0, bo = new IntersectionObserver(function (es) { es.forEach(function (e) { low += e.isIntersecting ? 1 : e.target._in ? -1 : 0; e.target._in = e.isIntersecting; }); document.body.classList.toggle("boat-low", low > 0); });
    $$(".s-try,.s-inst,.s-faq").forEach(function (el) { bo.observe(el); });
    $$("[data-feat] li").forEach(function (el) { fo.observe(el); });
    $$(".shots img").forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    var begin = function () { root.classList.add("go"); };
    if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('800 100px "Archivo"'), new Promise(function (r) { setTimeout(r, 900); })]).then(begin, begin); else begin();
    requestAnimationFrame(frame);
  } else {
    window.addEventListener("scroll", function () { if (light) requestAnimationFrame(still); }, { passive: true });
    still();
  }
  window.pyState = function () { return { keys: keys, st: st, q: light && light.quality() }; };
})();
