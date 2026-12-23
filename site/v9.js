(function () {
  var root = document.documentElement, motion = root.classList.contains("motion"), pinned = root.classList.contains("pinned"), body = document.body, os = root.getAttribute("data-os") || "other";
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
  function rel(tag) { $$("[data-rel]").forEach(function (el) { el.textContent = "v" + String(tag).replace(/^v/, ""); }); }
  if (/^(localhost|127\.0\.0\.1|vaache\.github\.io)$/.test(location.hostname)) gate("999.0.0");
  function getJSON(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }); }
  try {
    var lt = JSON.parse(sessionStorage.getItem("py-latest") || "null");
    if (lt && lt.tag) { gate(lt.tag); rel(lt.tag); }
    else getJSON("https://api.github.com/repos/pullyard/pullyard/releases/latest").then(function (r) {
      if (!r || !r.tag_name) return;
      sessionStorage.setItem("py-latest", JSON.stringify({ tag: r.tag_name, date: r.published_at }));
      gate(r.tag_name);
      rel(r.tag_name);
    }).catch(function () {});
    var stars = function (n) { var el = $("[data-stars]"); if (el && n) { el.textContent = n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n); el.hidden = false; } };
    var cached = sessionStorage.getItem("py-stars");
    if (cached) stars(+cached);
    else getJSON("https://api.github.com/repos/pullyard/pullyard").then(function (j) { if (j && j.stargazers_count) { sessionStorage.setItem("py-stars", j.stargazers_count); stars(j.stargazers_count); } }).catch(function () {});
  } catch (e) {}

  var base = "https://github.com/pullyard/pullyard/releases/latest/download/";
  var dl = {
    mac: ["PullYard.dmg", "Download for macOS", "#i-apple", "macOS 14+, Apple Silicon and Intel. Not notarized yet, so the first launch takes one extra step."],
    windows: ["PullYard-windows-x64-setup.exe", "Download for Windows", "#i-windows", "Windows 10 and 11, x64; ARM64 below. Not code-signed yet, so SmartScreen may ask once."],
    linux: ["PullYard-linux-x86_64.flatpak", "Download for Linux", "#i-linux", "Flatpak for any distribution, with one Flathub command first. .deb and tarball below."]
  };
  var started = {
    mac: "Your download should start now. macOS blocks the first launch, so step 3 shows how to allow it.",
    windows: "Your download should start now. If SmartScreen appears on the first launch, step 2 shows what to choose.",
    linux: "Your download should start now. Run the Flathub command once before installing the Flatpak."
  };
  var mine = dl[os], liveBox = $("[data-live]"), saidT = 0;
  function say(t) { liveBox.textContent = ""; clearTimeout(saidT); saidT = setTimeout(function () { liveBox.textContent = t; }, 60); }
  if (mine) {
    $$("[data-download],[data-download-final]").forEach(function (b) { b.href = base + mine[0]; });
    $$("[data-download-label],[data-final-label]").forEach(function (b) { b.textContent = mine[1]; });
    $("[data-download-icon] use").setAttribute("href", mine[2]);
    $("[data-os-note]").textContent = mine[3];
  } else {
    $$("[data-download-label],[data-final-label]").forEach(function (b) { b.textContent = "Get it for your computer"; });
    $("[data-download-icon]").style.display = "none";
    $("[data-os-note]").textContent = "For macOS, Windows and Linux.";
  }
  function firstStep(name) {
    var note = $("[data-started]");
    note.textContent = started[name]; note.hidden = false;
    $$(".hl").forEach(function (e) { e.classList.remove("hl"); });
    var el = $("#os-" + name + " [data-first]");
    if (el) el.classList.add("hl");
    say(started[name]);
  }
  $$("[data-download],[data-download-final]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!mine) return;
      setTimeout(function () {
        var tab = $("#tab-" + os);
        if (tab.getAttribute("aria-selected") !== "true") tab.click();
        firstStep(os);
        var y0 = $("[data-started]").getBoundingClientRect().top + scrollY - 88;
        window.scrollTo({ top: y0, behavior: "auto" });
      }, 60);
    });
  });
  $$(".os-side a[href*='/download/']").forEach(function (a) {
    a.addEventListener("click", function () { firstStep(a.closest("[data-os-panel]").getAttribute("data-os-panel")); });
  });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-copy]")) say("Copied"); });

  var send = $("[data-send]");
  send.addEventListener("click", function () {
    var url = "https://pullyard.app/";
    function done(ok) { send.textContent = ok ? "Link copied" : url; say(ok ? "Link copied" : url); setTimeout(function () { send.textContent = "Send the link"; }, 4000); }
    function copy() { if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); }); else done(false); }
    if (navigator.share) navigator.share({ title: "PullYard", text: "PullYard: pull requests, out of the browser", url: url }).catch(function (e) { if (!e || e.name !== "AbortError") copy(); });
    else copy();
  });

  var menuBtn = $("[data-menu]"), nav = $("#menu");
  function menu(open, focus) {
    root.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (focus) menuBtn.focus();
  }
  menuBtn.addEventListener("click", function () { menu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  $(".hud").addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !root.classList.contains("menu-open")) return;
    var first = $("a", nav);
    if (!e.shiftKey && e.target === menuBtn) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && e.target === first) { e.preventDefault(); menuBtn.focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("menu-open")) menu(false, true); });
  document.addEventListener("click", function (e) { if (root.classList.contains("menu-open") && !e.target.closest(".hud")) menu(false); });
  $(".hud").addEventListener("focusout", function (e) { if (root.classList.contains("menu-open") && e.relatedTarget && !e.relatedTarget.closest(".hud")) menu(false); });

  (function () {
    var desk = $("[data-desk]"), from = {}, fix = $("[data-fix]"), msg = $("[data-try-msg]"), input = $("[data-try-input]"), had = false;
    $$("[data-win]", desk).forEach(function (w) { w.tabIndex = -1; });
    msg.setAttribute("role", "status");
    new MutationObserver(function () { input.setAttribute("aria-invalid", msg.classList.contains("is-error") ? "true" : "false"); }).observe(msg, { attributes: true, attributeFilter: ["class"] });
    function back(name) { var b = from[name] || $('.dk[data-open="' + name + '"]', desk); if (b) b.focus({ preventScroll: true }); }
    desk.addEventListener("click", function (e) {
      if (!e.isTrusted && !desk.contains(document.activeElement)) return;
      var o = e.target.closest("[data-open]"), w = e.target.closest("[data-win]");
      if (o) { var n = o.getAttribute("data-open"); from[n] = o; $('[data-win="' + n + '"]', desk).focus({ preventScroll: true }); }
      else if (w && e.target.closest("[data-close],[data-min]")) back(w.getAttribute("data-win"));
      else if (had && e.target.closest("[data-fix]")) { var a = $("[data-agent]", desk); a.tabIndex = -1; a.focus({ preventScroll: true }); }
    });
    desk.addEventListener("click", function () { had = document.activeElement === fix; }, true);
    desk.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var w = $(".win.is-open.is-front:not(.is-closing)", desk);
      if (!w) return;
      e.preventDefault();
      $("[data-close]", w).click();
    });
    var log = $("[data-agent-log]");
    new MutationObserver(function () {
      var l = log.lastElementChild;
      if (l && /^Pushed to/.test(l.textContent.trim())) l.innerHTML = '<span class="edit">Committed in its own worktree. You push and reply.</span>';
    }).observe(log, { childList: true });
  })();

  var rows = window.pyRows, names = Object.keys(rows), idx = {};
  names.forEach(function (n, i) { idx[n] = i; });
  var cv = $("#sky"), light = null;
  try { light = window.pyLight(cv, names.map(function (n) { return rows[n]; }), glEvent); } catch (e) {}
  function glEvent(kind) {
    drawn = false;
    root.classList.remove("drawn", "lit");
    if (kind === "back") { force = true; if (motion) wake(); else still(); }
  }

  var BLUE = [0.3, 0.6, 1], WARM = [1, 0.42, 0.25], LEAF = [0.22, 0.85, 0.5], DUSK = [0.5, 0.42, 1], NIGHT = [0.02, 0.03, 0.05];
  var W = 0, H = 0, CH = 1, A = 1, AC = 1, small = false, keys = [], pins = [], y = window.scrollY, sy = y, docH = 1, linkB = 1;
  var by = {}, seaL = 0.16, slitHor = 0.46, slitY = 0;
  $$("[data-k]").forEach(function (el) { by[el.getAttribute("data-k")] = { el: el, top: 0, h: 0 }; });
  var CUTS = { flow: [0.16, 0.355, 0.54, 0.725, 0.91], loop: [0.20, 0.38, 0.68], tabs: [0.46], calm1: [0.19, 0.39, 0.60, 0.81] };
  $$("[data-pin]").forEach(function (el) {
    var name = el.getAttribute("data-pin");
    pins.push({ el: el, name: name, cuts: CUTS[name], parts: $$("[data-s]", el), at: -9, sec: by[el.getAttribute("data-k")] });
  });

  function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function trav(t) {
    t = cl(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - 4 * Math.pow(1 - t, 3);
  }
  function outc(t) { return 1 - Math.pow(1 - cl(t, 0, 1), 3); }

  var tw = {}, at0 = 0, tryAt, dropH = 0;
  function timed(name, goal, up, down) {
    var t = tw[name] || (tw[name] = { v: goal, g: goal, u: up, d: down });
    t.g = goal; t.u = up; t.d = down === undefined ? up : down;
    return t.v;
  }
  function jump(name, v) { if (tw[name]) { tw[name].v = v; tw[name].g = v; } }
  function advance(ms) {
    var live = false;
    for (var n in tw) {
      var t = tw[n];
      if (t.v === t.g) continue;
      live = true;
      var d = ms / Math.max(1, t.g > t.v ? t.u : t.d);
      t.v = Math.abs(t.g - t.v) <= d ? t.g : t.v + (t.g > t.v ? d : -d);
    }
    return live;
  }
  function prog(name, at) { var s = by[name]; return (at - s.top) / Math.max(1, s.h - H); }

  var hostList = $$("[data-hosts] li"), hostTop = 0, beamY = 0, chips = $$("[data-chips] span"), chipW = [];
  var one = $("[data-one]"), shot = $("img", one), drops = $$("[data-drop]"), many = $("[data-many]"), shade = $(".hero-shade"), mirror = $("[data-mirror]");
  var crane = $(".crane"), rope = $(".rope"), track = $(".track"), cols = $$(".track .col"), slots = $$(".slot i"), colW = 0, ropeH = 1, bay = { x: 0, v: 0, at: 0, on: false, hold: null, way: 0, pace: 0, fast: false };
  var veil = $("[data-veil]"), wholeT = $("#flow-title"), figs = [$("[data-glass]")].concat($$(".flow-steps figure")), plane = [], stops = [];
  var edge = $("[data-edge]"), wipes = {}, deskF = $(".desk-frame");
  $$("[data-w]").forEach(function (el) { wipes[el.getAttribute("data-w")] = { a: el, b: el.firstElementChild, w: 0, x: 0 }; });
  var logs = $$("[data-log] li"), sum = $$(".story blockquote p")[1], words = $("[data-word]");
  var frame0 = { l: 0, t: 0, w: 1, h: 1 }, R = { x0: 0, y0: 0, x1: 1, y1: 1 }, spine = { top: 0, h: 1, x: 0, stop: 0.3 };
  var seat = chips.map(function (c, i) { var side = i % 2 ? 1 : -1, k = (i * 5 % 14) / 13; return [-0.92 + 1.84 * k, side * (0.58 + 0.26 * ((i * 3 % 7) / 6)), (i % 5 - 2) * 2.4]; });
  var wideSeat = seat;
  function phoneSeats() {
    var out = [], lean = cl((H * 0.065 - chipW[0][1]) / 14, 0, 1);
    [[0.08, 0.145, 0.21, 0.275], [0.66, 0.725, 0.79, 0.855]].forEach(function (rowY, half) {
      var ids = chips.map(function (c, i) { return i; }).filter(function (i) { return i % 2 === half; }).sort(function (a, b) { return chipW[b][0] - chipW[a][0]; });
      rowY.forEach(function (ry, k) {
        var odd = (k + half) % 2, l = odd ? ids[6 - k] : ids[k], r = odd ? ids[k] : ids[6 - k], yy = (ry - 0.5) * 2;
        function sit(i, cx, tilt) { out[i] = [(cx - W / 2) / (W * 0.36), yy, tilt * lean]; }
        if (l === r) return sit(l, W * (half ? 0.60 : 0.38), half ? 1.4 : -1.4);
        sit(l, W * (odd ? 0.09 : 0.04) + chipW[l][0] / 2, odd ? 1.1 : -1.1);
        sit(r, W * (odd ? 0.96 : 0.91) - chipW[r][0] / 2, odd ? 1.6 : -1.6);
      });
    });
    return out;
  }
  var lampT = 1;
  (function () { var c = rows.boat.col, n = c.length / 4; for (var i = 0; i < n; i++) if (c[i * 4] > 0 && c[i * 4 + 1] / c[i * 4] > 0.78 && c[i * 4 + 1] / c[i * 4] < 0.82) { lampT = i / (n - 1); break; } })();

  function film() {
    var hz = (parseFloat(getComputedStyle(by.hero.el).getPropertyValue("--hz")) || 36) / 100, list = [];
    function up(f) { return 1 - H * (1 - f) / CH; }
    var hh = 1 - by.hero.h * (1 - hz) / CH, sea = up(seaL) * 2 - 1, wide = small ? 0.62 : 1;
    slitY = up(slitHor);
    var deep = 1 - (CH - 30) / H;
    function add(sec, p, shape, o) {
      var k = { sec: sec, p: p, shape: shape, x: 0, y: 0, scale: 1, yaw: 0, pitch: 0, hor: seaL, water: 1, main: 0.5, gain: 1, amp: 1, tint: BLUE, stars: 1, thick: 0, count: small ? 28 : 40, ys: 1, lag: 1 };
      for (var n in o) k[n] = o[n];
      k.hor = sec === "hero" ? hh : up(k.hor);
      list.push(k);
    }
    var hx = small ? 0.62 : 0.42, hs = small ? 0.72 : 1, hy = hh * 2 - 1;
    add("hero", 0, "hero", { y: hy, x: hx, scale: hs, main: 1 });
    add("hero", 0.14, "hero", { y: hy + 0.10, x: hx, scale: hs * 1.03, main: 1 });
    add("hero", 0.60, "hero", { y: hy + 0.72, x: hx, scale: hs * 1.12, main: 0.8 });
    add("flow", 0, "under", { x: 0.35, scale: wide, gain: 0.62 });
    add("flow", 1, "under", { x: -0.55, scale: wide, gain: 0.62 });
    var fx = small ? -0.12 : -0.35, fy = small ? 0.30 : 1 - 2 * beamY / CH;
    add("hosts", 0.08, "weave", { x: fx, y: fy, scale: wide * (small ? 1.2 : 1) });
    add("hosts", 0.50, "rails", { x: fx, y: fy, scale: wide * (small ? 1.2 : 1), lag: 0.4 });
    add("hosts", 0.62, "fan", { x: fx, y: fy, scale: wide * (small ? 1.2 : 1), lag: 0 });
    add("hosts", 1, "fan", { x: fx, y: fy, scale: wide * (small ? 1.2 : 1), lag: 0 });
    add("say", -0.05, "wire", { y: -0.40, gain: 0.5, main: 0.4, count: small ? 5 : 7 });
    add("say", 0.52, "wire", { y: -0.40, x: -0.1, gain: 0.5, main: 0.4, count: small ? 5 : 7 });
    add("say", 0.54, "wire", { y: -0.40, x: -0.1, gain: 0, main: 0.35, count: 7 });
    add("say", 0.57, "line", { y: sea, gain: 0, main: 0.35, tint: LEAF });
    add("say", 0.75, "line", { y: sea, gain: 0.7, main: 0.7, tint: LEAF });
    add("say", 1, "line", { y: sea, gain: 0.8, main: 0.7, tint: LEAF });
    var loopS = Math.min(0.88, A * 0.68), lo = small ? "loopv" : "loop", ly = small ? up(0.525) * 2 - 1 : 0.0, ls = small ? 0.70 * H / CH : loopS;
    root.style.setProperty("--lobe", (loopS * 37.5).toFixed(1) + "vh");
    add("loop", 0.14, lo, { main: 0.4, y: ly, scale: ls, yaw: 0.16, tint: WARM });
    add("loop", 0.34, lo, { main: 0.4, y: ly, scale: ls, yaw: 0, tint: WARM, lag: 0 });
    add("loop", 0.70, lo, { main: 0.4, y: ly, scale: ls, yaw: 0, tint: mixc(WARM, LEAF, 0.4), lag: 0 });
    add("loop", 0.88, lo, { main: 0.4, y: ly, scale: ls, yaw: -0.14, tint: LEAF, lag: 0 });
    add("loop", 1, lo, { main: 0.4, y: ly, scale: ls, yaw: -0.14, tint: LEAF, lag: 0 });
    if (pinned) {
      add("calm1", -0.94, lo, { main: 0.3, y: ly, scale: ls * 1.5, gain: 0.5, yaw: -0.1, tint: LEAF, lag: 0 });
      add("calm1", -0.70, lo, { hor: 0.09, main: 0.4, y: ly, scale: ls * 4, gain: 0, yaw: -0.1, tint: LEAF, lag: 0 });
      add("calm1", -0.68, "rest", { hor: 0.09, main: 0.4, gain: 0 }); add("calm1", 1, "rest", { hor: 0.09, main: 0.4, gain: 0 });
    } else { add("calm1", 0.2, "rest", { hor: deep, main: 0.1, gain: 0 }); add("calm1", 0.9, "rest", { hor: deep, main: 0.1, gain: 0 }); }
    add("try", 0.5, "calm", { main: 0.35, gain: 0 });
    var ks = small ? 0.62 : 1, rw = (R.x1 - R.x0), rh = (R.y1 - R.y0), sc = rw * AC, rx = (R.x0 + R.x1 - 1) * AC, ys = rh / sc, v = small ? "v" : "";
    var slit = { hor: slitHor, x: rx, y: slitY * 2 - 1, scale: sc, ys: ys, main: 0, stars: 0, tint: NIGHT, gain: 0.42, count: 14 };
    var open = { hor: slitHor, x: rx, y: R.y0 + R.y1 - 1, scale: sc, ys: ys, main: 0, stars: 0, tint: NIGHT, gain: 0.34, count: 14, lag: 0 };
    add("tabs", -0.42, "knot", { main: 0.4, scale: ks * 1.5, tint: WARM, gain: 0 });
    add("tabs", 0.0, "knot", { main: 0.4, scale: ks, tint: WARM, gain: 0.85 });
    add("tabs", 0.26, "knot", { main: 0.4, scale: ks * 0.9, yaw: 0.35, tint: WARM, gain: 0.85 });
    add("tabs", 0.445, "slit" + v, slit);
    add("tabs", 0.545, "slit" + v, slit);
    add("tabs", 0.70, "frame" + v, open);
    add("tabs", 0.88, "frame" + v, open);
    add("tabs", 1, "frame" + v, { hor: slitHor, x: rx, y: R.y0 + R.y1 - 1, scale: sc, ys: ys, main: 0.5, stars: 0, tint: BLUE, gain: 0, lag: 0 });
    add("calm2", 0.95, "rest", { hor: 0.24, gain: 0, main: 0.5 });
    if (by.board.h) { add("board", -0.1, "rest", { hor: 0.07, gain: 0, main: 0.6 }); add("board", 1, "rest", { hor: 0.07, gain: 0, main: 0.6 }); }
    add("inside", 0.15, "calm", { hor: deep, main: 0.1, gain: 0, tint: DUSK });
    add("inside", 0.95, "calm", { hor: deep, main: 0.1, gain: 0, tint: DUSK });
    var sp = { gain: 0, hor: deep, main: 0.1, x: spine.x, scale: 1, tint: DUSK, lag: 0, count: 12 };
    add("story", 0.1, "rest", sp); add("story", 0.9, "rest", sp);
    add("faq", 0.5, "rest", { hor: deep, main: 0.1, gain: 0 });
    var tr = { gain: 0, hor: deep, main: 0.1, lag: 0, count: 24 };
    add("install", 0.1, "rest", tr); add("install", 0.8, "rest", tr);
    var bs = small ? A * 0.40 : A * 0.19, se = up(small && H < 640 ? 0.20 : 0.27) * 2 - 1, eh = small && H < 640 ? 0.20 : 0.27, bt = { hor: eh, main: 0.5, y: se + 0.07 * bs, x: A - bs * (small ? 1.95 : 2.3), scale: bs, count: small ? 20 : 26, lag: 0 };
    add("end", pinned ? -0.156 : -0.25, "rest", { hor: deep, gain: 0, main: 0.2 }); add("end", pinned ? 0.0375 : 0.06, "boat", bt); add("end", 1, "boat", bt);
    var go = {}; for (var bk in bt) go[bk] = bt[bk]; if (!pinned) { go.gain = 0; go.x += AC * 0.5; } add("end", pinned ? 1.35 : 1.6, "boat", go);
    if (pinned) {
      var links = $$(".end .cta a").filter(function (a) { return a.offsetWidth; }), stern = ((bt.x - 1.52 * bs) / AC + 1) / 2 * W + 0.025 * W * (small ? 0.4 : 1);
      ship.shift = Math.max(0, Math.min(W * (small ? 0.20 : 0.17), H * 0.29, small ? 1e5 : stern - links[links.length - 1].getBoundingClientRect().right - 48));
      ship.out = ship.shift;
      var ser = $(".end h2 .ser"), words = document.createRange();
      words.selectNodeContents(ser);
      var line = words.getBoundingClientRect(), mast = (1 - bt.y - 1.65 * bs) / 2 * CH, lid = $(".end .stage").getBoundingClientRect().top, foot = line.bottom - 0.26 * parseFloat(getComputedStyle(ser).fontSize) - lid, link = links[links.length - 1].getBoundingClientRect();
      if (!small && mast < foot + 16) ship.shift = Math.max(0, Math.min(ship.shift, stern - line.right - 24));
      if (small && mast < link.bottom - lid + 8) ship.shift = Math.max(0, Math.min(ship.shift, stern + 0.1 * bs * CH - link.right));
    }
    add("foot", 0.62, "rest", { hor: deep, gain: 0, main: 0.3 });
    add("foot", 1, "rest", { hor: deep, gain: 0, main: 0.8 });
    return list;
  }

  function flowPlan() {
    var u = Math.min(W, H * 1.6), WW = small ? W * 1.72 : u * 1.10, WH = WW * 612 / 1010, i;
    var sizes = figs.map(function (f) { return [f.offsetWidth, f.offsetHeight]; });
    plane = [[0, 0], [WW * 190 / 1010, WH * 52 / 612], [WW * 452 / 1010, WH * 52 / 612]];
    var aw = sizes[3], cw = sizes[4], mw = sizes[5];
    if (small) {
      var lx = WW * 321 / 1010, ly = WH * 160 / 612;
      for (i = 2; i < 6; i++) plane[i] = [lx + W * (i - 1) - sizes[i][0] / 2, ly - sizes[i][1] / 2];
      stops = [[0, 0, 1, W * 0.052, H * 0.33]];
      for (i = 1; i < 6; i++) { var top = Math.max(sizes[i][1] * (i === 1 ? 1.72 : 1) / 2 + H * 0.02, H * 0.27); stops.push([lx + W * (i - 1), ly, i === 1 ? 1.72 : 1, W * 0.5, Math.min(top + H * 0.045, H * 0.32)]); }
    } else {
      var ax = WW * 1.06;
      plane[3] = [ax, WH * 0.46];
      plane[4] = [ax + u * 0.10, WH * 0.46 - cw[1] - u * 0.09];
      plane[5] = [plane[4][0] + cw[0] + u * 0.07, plane[4][1] - u * 0.03];
      var s0 = Math.min(W * 0.66, H * 1.06) / WW;
      stops = [[WW / 2, WH / 2, s0, W * 0.5, H * 0.585], [plane[1][0] + WW * 131 / 1010, WH * 0.30, 1.42, W * 0.655, H * 0.5], [plane[2][0] + WW * 279 / 1010, WH * 0.50, 0.98, W * 0.652, H * 0.5]];
      stops.push([plane[3][0] + aw[0] / 2, plane[3][1] + aw[1] / 2, 1, W * 0.655, H * 0.5]);
      stops.push([plane[4][0] + cw[0] / 2, plane[4][1] + cw[1] / 2, 1, W * 0.655, H * 0.5]);
      stops.push([plane[5][0] + mw[0] / 2, plane[5][1] + mw[1] / 2, 1, W * 0.655, H * 0.5]);
    }
  }

  function measure() {
    W = root.clientWidth; var stg = pinned && $(".pinned .pin .stage"); H = stg && stg.offsetHeight || window.innerHeight; A = W / H; small = W <= 760; CH = Math.max(H, cv.clientHeight || H); AC = W / CH;
    var top = window.scrollY, n;
    for (n in by) { var r = by[n].el.getBoundingClientRect(); by[n].top = r.top + top; by[n].h = r.height; }
    docH = root.scrollHeight;
    linkB = $(".foot-grid").getBoundingClientRect().bottom + window.scrollY;
    colW = cols.length > 1 ? cols[1].offsetLeft - cols[0].offsetLeft : 0;
    ropeH = rope.offsetHeight;
    if (pinned) {
      var st0 = one.parentElement.getBoundingClientRect(), o = one.getBoundingClientRect();
      frame0 = { l: o.left - st0.left, t: o.top - st0.top, w: o.width, h: o.height };
      R = { x0: frame0.l / W, x1: (frame0.l + frame0.w) / W, y1: 1 - frame0.t / CH, y0: 1 - (frame0.t + frame0.h) / CH };
      for (n in wipes) { wipes[n].w = wipes[n].a.offsetWidth; var wr = wipes[n].a; wipes[n].x = 0; while (wr && !wr.classList.contains("stage")) { wipes[n].x += wr.offsetLeft; wr = wr.offsetParent; } }
      var h = $("#hosts-title"), hb = $(".host-one");
      beamY = small ? 0 : H / 2 - hb.offsetHeight / 2 + h.offsetHeight + H * 0.022;
      chipW = chips.map(function (c) { return [c.offsetWidth, c.offsetHeight]; });
      seat = small ? phoneSeats() : wideSeat;
      dropH = drops[1].offsetHeight;
      flowPlan();
    }
    if (deskF && deskF.offsetParent) { var kp = deskF.style.transform; deskF.style.transform = "none"; tryAt = deskF.getBoundingClientRect().top + top; deskF.style.transform = kp; }
    var lr = $("[data-log]").getBoundingClientRect(), qs = sum.getBoundingClientRect();
    spine.top = by.story.top; spine.h = by.story.h; spine.x = ((lr.left - (small ? 20 : W * 0.045)) / W * 2 - 1) * AC;
    spine.stop = (qs.top + top + qs.height / 2 - spine.top) / spine.h;
    logs.forEach(function (li) { li._y = (li.getBoundingClientRect().top + top + 34 - spine.top) / spine.h; });
    rideMeasure(top);
    keys = film().filter(function (k) { return by[k.sec].h > 0; });
    keys.forEach(function (k) {
      var s = by[k.sec], pin = pinned && s.el.classList.contains("pin");
      k.at = pin ? s.top + (s.h - H) * (k.sec === "tabs" ? bend(k.p, TA, TB) : k.sec === "hosts" ? bend(k.p, HA, HB) : k.p) : s.top - H * 0.5 + s.h * k.p;
      if (k.sec === "hero") k.at = H * k.p;
      if (k.sec === "foot") k.at = lerp(by.end.top + by.end.h - H, docH - CH, k.p);
      k.row = idx[k.shape];
    });
    keys.sort(function (a, b) { return a.at - b.at; });
    force = true;
    if (motion) wake();
  }

  var FIELDS = ["x", "y", "scale", "yaw", "pitch", "hor", "water", "main", "gain", "amp", "stars", "thick", "count", "ys"];
  var st = { t: 0, a: 0, b: 0, m: 0, sky: 1, flow: 1, tint: [0, 0, 0], tint2: [0, 0, 0], edge: -1, soft: 0.34, sun: 0.74, pulse: 0, spark: 0, gp: new Float32Array(6), gg: new Float32Array(6), dr: [-1, 2, 0.05], mdr: [-1, 2, 0.05], tc: [0, 0, 0, 0], tc2: [0, 0, 0, 0], cx: [0, 0.05, 0], wr: [0, 0, 1, 1], day: 0, win: 0, path: 0, head: 0, closed: 0, trio: 0, lag: 1 };
  function pose(at) {
    if (fold.busy) at = by.tabs.top + bend(fold.e, TA, TB) * (by.tabs.h - H);
    if (sweep.busy) at = by.say.top + sweep.e * (by.say.h - H);
    if (pull.back) at = Math.min(at, by.hosts.top) + bend(pull.e, HA, HB) * (by.hosts.h - H);
    if (beam.busy) at = by.hosts.top + bend(beam.e, HA, HB) * (by.hosts.h - H);
    var i = 0, g, c;
    while (i < keys.length - 2 && keys[i + 1].at <= at) i++;
    var a = keys[i], b = keys[i + 1], p = cl((at - a.at) / Math.max(1, b.at - a.at), 0, 1), e = p * p * (3 - 2 * p);
    st.a = a.row; st.b = b.row; st.m = a.row === b.row ? 0 : p; st.lag = b.lag;
    for (var f = 0; f < FIELDS.length; f++) st[FIELDS[f]] = lerp(a[FIELDS[f]], b[FIELDS[f]], e);
    for (c = 0; c < 3; c++) st.tint[c] = lerp(a.tint[c], b.tint[c], e);
    for (g = 0; g < 6; g++) { st.gp[g] = st.m; st.gg[g] = 1; }
    st.dr[0] = -1; st.dr[1] = 2; st.dr[2] = 0.05; st.mdr[0] = -1; st.mdr[1] = 2;
    st.head = st.closed = st.trio = st.spark = st.day = st.win = st.path = 0; st.pulse = -9; st.cx[2] = 0; st.tc[3] = st.tc2[3] = 0; st.edge = -1;
    if (!pinned) { if (st.a !== idx.hero) st.gain *= at > by.tabs.top - H * 0.6 && at < by.calm2.top + by.calm2.h ? 0.5 * (1 - ss(by.tabs.top - H * 0.45, by.tabs.top - H * 0.15, at)) : at > by.end.top - H * 0.6 ? 0.45 * (1 - ss(by.end.top + by.end.h - H * 0.9, by.end.top + by.end.h - H * 0.4, at)) : 0.5; storyPose(); return; }
    var real = y;
    if (at > by.calm1.top - H && at < by.try.top + H * 0.3) factPose(prog("calm1", at));
    if (at < by.hosts.top) { flowPose(prog("flow", at)); if (pull.e > 0 && at > by.hosts.top - H * 1.7) { st.dr[1] = pullEnd(); st.dr[2] = 0.02; } }
    else if (at < by.say.top - H * 0.2) hostPose(bend(prog("hosts", at), HB, HA));
    else if (at < by.loop.top - H * 0.5) sayPose(prog("say", at));
    else if (at < by.loop.top + by.loop.h + H * 0.2) loopPose(prog("loop", at));
    else if (at > by.tabs.top - H && at < by.calm2.top + by.calm2.h + H) tabsPose(at, real);
    else if (bay.on) boardPose(ss(-0.3, -0.05, bay.q) * (1 - ss(1, 1.05, bay.q)));
    else if (at > by.end.top - H * 0.6) endPose(prog("end", at));
    storyPose(real);
    installPose(real);
  }
  function tcSet(t, rgb, k) { t[0] = rgb[0]; t[1] = rgb[1]; t[2] = rgb[2]; t[3] = k; }
  function flowPose(q) {
    if (q < -0.3) return;
    var w = ss(0.48, 0.58, q) * (1 - ss(0.80, 0.90, q)), g = ss(0.82, 0.92, q), on = ss(-0.3, 0, q), c = mixc(mixc([0.25, 0.62, 1], WARM, w), LEAF, g);
    tcSet(st.tc, c, 0.8 * on * (1 - ss(1.02, 1.25, q)));
    st.tint = mixc(st.tint, c, on * (1 - ss(1.02, 1.3, q)));
  }
  var HT = 0.42, HA = [0, 0.50, 0.60, 0.75, 1], HB = [0, 0.42, 0.50, 0.66, 1];
  function writeAt(q) { return ss(0, 1, (q - 0.60) / 0.15); }
  function pullEnd() {
    var u = cl(pull.e / 0.46, 0, 1), sc = small ? 0.744 : 1, from = ((AC * 1.04 + (small ? 0.12 : 0.35)) / sc + 2.2) / 6.2;
    return lerp(from, HT, (u + ss(0, 1, u)) / 2);
  }
  function hostPose(q) {
    if (st.a === idx.weave && st.b === idx.rails) for (var g = 0; g < 6; g++) st.gp[5 - g] = ss(0.08 + g * 0.06, 0.20 + g * 0.06, q);
    for (var k = 0; k < 6; k++) st.gg[k] = 1 + 0.9 * ss(0.50, 0.60, q) * (1 - ss(0.72, 0.84, q)) - 0.35 * ss(0.72, 0.84, q);
    st.dr[1] = q < 0.60 || pull.e < 0.46 ? pullEnd() : lerp(HT, 1.3, writeAt(q));
    st.dr[2] = 0.02;
    if (q > 0.58 && q < 0.8) { st.pulse = st.dr[1]; st.spark = ss(0.58, 0.62, q) * (1 - ss(0.72, 0.78, q)); }
  }
  function beamPx(q) {
    var t = lerp(HT, 1.3, writeAt(q)), sc = small ? 0.744 : 1;
    return q < 0.60 ? -1 : ((((-2.2 + 6.2 * t) * sc + (small ? -0.12 : -0.35)) / AC) + 1) / 2 * W;
  }
  var SW = 0.34, PRESS = 0.58;
  function edgeAt(q) { return q < SW ? lerp(-0.08, 1.08, ss(0.12, 0.29, q)) : lerp(1.08, -0.08, ss(0.38, 0.51, q)); }
  function sayPose(q) {
    var on = ss(-0.35, 0, q);
    if (q < 0.535) {
      st.cx[0] = edgeAt(q); st.cx[1] = 0.05; st.cx[2] = 1;
      tcSet(st.tc, WARM, 0.9 * on); tcSet(st.tc2, q < SW ? [0.25, 0.62, 1] : [0, 0, 0], q < SW ? 0.9 * on : 1);
      st.tint2 = q < SW ? mixc(st.tint, BLUE, on) : NIGHT;
      st.tint = WARM.slice();
      return;
    }
    if (q > 1.25) jump("press", 1);
    var m = timed("press", q >= PRESS ? 1 : 0, 640, 200), f = m <= 0 || m >= 1 ? 0 : m < 0.16 ? m / 0.16 : 1 - (m - 0.16) / 0.84;
    if (q < 1) st.tint = mixc(NIGHT, mixc(LEAF, [0.5, 1.6, 0.9], f), Math.min(1, m * 5));
    st.main *= 1 + 5 * f * f;
  }
  function loopPose(q) {
    st.closed = 1;
    var p = (q - 0.16) / 0.72, h = ss(0.09, 0.16, q), fill = timed("fill", q >= 0.88 ? 1 : 0, 700, 260);
    if (q > 1.3) jump("fill", 1);
    st.pulse = 0.75 + cl(p, 0, 1);
    st.head = h * (1 - fill); st.spark = 0.55 * h * (1 - fill);
    if (fill > 0) { st.cx[0] = lerp(-0.1, 1.1, outc(fill)); st.cx[1] = 0.08; st.cx[2] = 1; tcSet(st.tc, LEAF, 0.85); tcSet(st.tc2, LEAF, 0); st.tint2 = st.tint; }
    var cross = Math.max(1 - Math.abs(q - 0.34) / 0.07, 1 - Math.abs(q - 0.70) / 0.07, 0);
    st.gain *= 1 + 0.35 * cross;
  }
  var TA = [0, 0.27, 0.445, 0.54, 0.70, 1], TB = [0, 0.189, 0.469, 0.569, 0.769, 1];
  function bend(v, A, B) {
    if (v <= 0 || v >= 1) return v;
    var i = 0;
    while (v > A[i + 1]) i++;
    return lerp(B[i], B[i + 1], (v - A[i]) / (A[i + 1] - A[i]));
  }
  var fold = { e: -9, busy: false };
  function foldMove(ms) {
    var T = by.tabs, g = bend(prog("tabs", sy), TB, TA);
    if (!pinned || g < -0.6 || y > T.top + T.h + H * 0.3 || fold.e < -0.6) { fold.e = g; fold.busy = false; return false; }
    var e = fold.e, d = g - e, dt = Math.min(ms, 50);
    if (e > 1 && g > 1 || e < 0.27 && g < 0.27) { fold.e = g; fold.busy = false; return false; }
    if (d > 0 && e < 0.335 && g > 0.42) { e = 0.335; d = g - e; }
    if (d < 0 && e > 1) { e = 1; d = g - e; }
    var top = dt * (d > 0 ? (e < 0.445 ? 0.110 / 200 : 0.555 / 420) : (e > 0.445 ? 0.555 / 300 : 0.110 / 170));
    fold.busy = Math.abs(d) > top;
    fold.e = fold.busy ? e + (d > 0 ? top : -top) : g;
    return fold.busy;
  }
  function sweepMove(s, g, wins, ms, out) {
    var was = s.busy;
    if (out || s.e === undefined) { s.e = g; s.busy = false; return !!was; }
    var e = s.e, up = g > e, left = Math.min(ms, 50);
    for (var i = 0; i < wins.length; i++) {
      var w = wins[up ? i : wins.length - 1 - i], a = up ? w[0] : w[1], b = up ? w[1] : w[0];
      if (up ? e >= b || g <= a : e <= b || g >= a) continue;
      if (up ? e < a : e > a) e = a;
      var end = up ? Math.min(g, b) : Math.max(g, b), rate = (w[1] - w[0]) / w[root._fast ? 3 : 2], need = Math.abs(end - e);
      if (need > rate * left + 1e-9) { s.e = e + (up ? 1 : -1) * rate * left; s.busy = true; return true; }
      e = end; left -= need / rate;
    }
    s.e = g; s.busy = false; return !!was;
  }
  var sweep = {}, beam = {}, pull = {};
  var SAYW = [[0.12, 0.29, 280, 180], [0.38, 0.51, 280, 180]], BEAMW = [[0.60, 0.75, 320, 200]], PULLW = [[0, 0.46, 450, 260], [0.46, 0.60, 110, 70]];
  function lightMove(ms) {
    var S = by.say, B = by.hosts, on = sweepMove(sweep, prog("say", sy), SAYW, ms, !pinned || sy < S.top || y > S.top + S.h - H + 0.35 * H);
    var g = bend(prog("hosts", sy), HB, HA), low = !pinned || y > B.top + B.h - H + 0.5 * H, back = beam.e > 0.60 && g > 0;
    var goal = back ? Math.max(g, 0.60) : g, was = pull.e;
    if (sweepMove(pull, goal, PULLW, ms, low || y < B.top - 1.6 * H)) on = true;
    pull.back = pull.busy && pull.e < was;
    var hold = !low && g > 0.60 && pull.e < 0.46;
    if (sweepMove(beam, hold ? 0.60 : g, BEAMW, ms, low || g < 0)) on = true;
    if (hold) beam.busy = on = true;
    pull.back = pull.back && !beam.busy;
    return on;
  }
  function slitOpen(q) { return trav((q - 0.54) / 0.16); }
  function dayAt(at, real) {
    var T = by.tabs, q = fold.e;
    if (real > T.top + T.h - H - 2) return 1;
    return cl((q - 0.885) / 0.10, 0, 1);
  }
  function tabsPose(at, real) {
    var T = by.tabs, V = by.calm2, q = fold.e, open = slitOpen(q), end = T.top + T.h - H, off = dayAt(at, real) >= 1 ? 0 : Math.max(0, real - end) / CH, up = fold.busy ? Math.min(0, real - T.top) / CH : 0;
    off += up;
    if (!root.classList.contains("lit") || !pinned) { if (q > (pinned ? 0.5 : 0.3)) st.gain = 0; return; }
    st.win = q > 0.545 && off < 1 ? 1 : 0;
    if (st.a === st.b) st.m = 0;
    else if (st.b === idx.frame || st.b === idx.framev) { var inv = 0.5 - Math.sin(Math.asin(1 - 2 * open) / 3); for (var g = 0; g < 6; g++) st.gp[g] = inv; st.y = lerp(slitY, (R.y0 + R.y1) / 2, open) * 2 - 1; }
    st.wr[0] = R.x0; st.wr[2] = R.x1; st.wr[1] = lerp(slitY, R.y0, open) + off; st.wr[3] = lerp(slitY, R.y1, open) + off;
    st.day = dayAt(at, real);
    st.path = st.win ? ss(0.10, 0.9, open) * (1 - st.day) * (1 - 0.6 * ss(0.77, 0.84, q)) : 0;
    st.y += 2 * up;
    if (fold.busy && real > end) { st.gain = 0; }
    st.edge = 1 - (V.top + V.h - real) / CH;
    if (st.edge > 1.05) { st.day = st.win = 0; }
  }
  function solo(row) { st.a = st.b = row; st.m = 0; st.lag = 0; st.yaw = st.pitch = st.thick = 0; st.scale = st.ys = st.amp = 1; st.count = 24; for (var g = 0; g < 6; g++) { st.gp[g] = 0; st.gg[g] = 1; } }
  function storyPose(real) {
    if (real === undefined) real = y;
    if (real < spine.top - H || real > spine.top + spine.h) return;
    solo(idx.spine); st.x = spine.x;
    st.y = 1 - 2 * (spine.top - real) / CH; st.ys = spine.h * 2 / CH;
    st.dr[0] = 0.02; st.dr[1] = headAt(real); st.dr[2] = 0.006; st.gain = 0.55;
    if (!motion) { st.dr[1] = 0.97; return; }
    st.pulse = st.dr[1]; st.head = 0.62; st.spark = 0.3 + 0.7 * ss(0.05, 0, Math.abs(st.dr[1] - spine.stop));
  }
  function headAt(real) {
    var t = (real + H * 0.76 - spine.top) / spine.h, s = spine.stop, w = H * 0.10 / spine.h;
    if (t <= s) return Math.min(t, 0.97);
    if (t < s + w) return s;
    return Math.min(0.97, s + (t - s - w) * (1 + w / Math.max(0.05, 0.9 - s - w)));
  }
  function installPose(real) {
    var I = by.install;
    if (real < I.top - H || real > I.top + I.h) return;
    if (ride.up || !pinned) return;
    solo(idx.rest); st.x = 0;
    st.y = 1 - 2 * (ride.top - real) / CH;
    var t = ((ride.left + ride.head) / W * 2 - 1) * AC / 5 + 0.5;
    var w = ss(I.top - H, I.top - 0.55 * H, real) * (1 - ss(I.top + I.h - 0.75 * H, I.top + I.h - 0.25 * H, real));
    st.dr[1] = t; st.dr[2] = 0.03; st.tint = mixc(st.tint, mixc(BLUE, LEAF, ride.go), w); st.gain = 0.5 * cl(ride.v / 0.08, 0, 1);
    if (ride.v < 1) { st.pulse = t; st.spark = 0.35 * (1 - ride.go); }
  }
  var lane = $(".lane"), rail = $(".rail"), runL = $(".run"), stopsL = $$(".stop"), rider = $(".rider"), osBtn = $$(".os-tabs button");
  var ride = { v: motion ? 0 : 1, on: !motion, pts: [], a: 0, len: 1, up: false, top: 0, h: 0, x: 0, steps: [] };
  function rideMeasure(top) {
    var pan = $(".os-panel:not([hidden])"), li = $$(".steps li", pan), box = lane.getBoundingClientRect();
    ride.up = W < 1000; ride.steps = li;
    var o = $(".steps", pan).getBoundingClientRect(), w = lane.offsetParent.getBoundingClientRect(), side = $(".os-side", pan).getBoundingClientRect();
    ride.pts = li.map(function (el) { var b = el.getBoundingClientRect(); return ride.up ? b.top - w.top + 14 : b.left - box.left + 22; });
    ride.x = ride.up ? o.left - w.left + 18 : 0;
    ride.a = ride.up ? ride.pts[0] : 0;
    ride.len = ride.up ? ride.pts[2] - ride.pts[0] : box.width;
    ride.end = ride.up ? ride.pts[2] : side.right - box.left;
    ride.top = (ride.up ? o.top : box.top + 63) + top; ride.left = box.left;
    rail.style.transform = ride.up ? "translate3d(" + (ride.x - 1) + "px," + ride.a.toFixed(1) + "px,0) scaleY(" + ride.len.toFixed(1) + ")" : "none";
    stopsL.forEach(function (el, i) { el.style.transform = ride.up ? "translate3d(" + ride.x + "px," + ride.pts[i].toFixed(1) + "px,0)" : "translate3d(" + ride.pts[i].toFixed(1) + "px,62px,0)"; });
    runL._t = rider._t = null;
    rideDraw();
  }
  var LEGS = [0.10, 0.18, 0.42, 0.50, 0.76];
  function rideDraw() {
    var v = ride.v, p = ride.pts, s = ride.up ? p[0] - 0.01 : -60, f = v < LEGS[0] ? lerp(s, p[0], outc(v / LEGS[0])) : v < LEGS[1] ? p[0] : v < LEGS[2] ? lerp(p[0], p[1], trav((v - LEGS[1]) / (LEGS[2] - LEGS[1]))) : v < LEGS[3] ? p[1] : lerp(p[1], p[2], trav((v - LEGS[3]) / (LEGS[4] - LEGS[3])));
    ride.at = f;
    ride.go = cl((v - 0.80) / 0.14, 0, 1);
    var head = Math.max(0, lerp(f, ride.end, outc(ride.go)));
    if (ride.up) {
      put(rider, "translate3d(" + ride.x + "px," + f.toFixed(1) + "px,0)");
      put(runL, "translate3d(" + (ride.x - 1) + "px," + ride.a.toFixed(1) + "px,0) scaleY(" + Math.max(0, f - ride.a).toFixed(1) + ")");
    } else {
      put(rider, "translate3d(" + f.toFixed(1) + "px,62px,0)", cl(v / 0.06, 0, 1));
      put(runL, "scaleX(" + (head / ride.len).toFixed(4) + ")");
    }
    ride.head = head;
    for (var i = 0; i < 3; i++) flag(ride.steps[i], "lit", v >= [LEGS[0], LEGS[2] - 0.03, LEGS[4] - 0.03][i]);
    flag(lane, "started-up", v >= 0.90);
  }
  function rideMove(ms) {
    if (!ride.on && y + H * 0.80 > ride.top && y < ride.top) ride.on = true;
    if (!ride.on || ride.v >= 1) return false;
    ride.v = Math.min(1, ride.v + Math.min(ms, 50) / 2900);
    rideDraw();
    return true;
  }
  var BAY = [[0.32, 0.45, 0.72], [1.15, 0.52, 0.08], [0.5, 0.40, 1], LEAF];
  function boardPose(w) {
    var k = Math.min(2, Math.floor(bay.x)), land = 1 - bay.up;
    st.tint = mixc(st.tint, mixc(BAY[k], BAY[k + 1], ss(0.2, 0.8, bay.x - k)), w);
    st.main *= lerp(1, 0.7 + 1.5 * land, w);
  }
  var FACT = [BLUE, [1, 0.62, 0.22], DUSK, [0.25, 0.75, 1], LEAF], fact = { a: 0, b: 0 };
  function factPose(q) {
    var w = ss(-0.4, 0, q) * (1 - ss(1, 1.3, q)), f = timed("fact", 0, 1, 620);
    st.tint = mixc(st.tint, mixc(FACT[fact.b], FACT[fact.a], f), w);
    st.main *= 1 + 2.4 * f * f * w;
  }
  var ship = { x: 0, shift: 0, out: 0 };
  function shipMove(ms) {
    if (!pinned) return false;
    var d = y - by.end.top, k = ship.shift, g = d < H * 0.8 ? k * (cl((d - H * 0.3) / (H * 0.5), 0, 1) - 1) : ship.out * (d / H - 0.8) * 2, f = g - ship.x, cap = W * 0.25 * Math.min(ms, 50) / 1000;
    if (d < H * 0.02 || d > H * 1.06 || Math.abs(f) < 0.3) { ship.x = g; return false; }
    ship.x += cl(f * (1 - Math.exp(-ms / 90)), -cap, cap);
    return true;
  }
  function endPose(q) {
    var past = Math.max((q - 1) * 0.8, (y - by.end.top) / H - 0.8);
    if (pinned) q *= 1.6;
    if (st.a !== idx.boat && st.b !== idx.boat) return;
    var d = cl((q - 0.08) / 0.40, 0, 1), l = cl((q - 0.48) / 0.12, 0, 1), sail = timed("sail", q > 0.60 ? 1 : 0, 9000, 900);
    if (st.a !== idx.boat || st.b !== idx.boat) st.gain = 0;
    st.dr[0] = -1; st.dr[1] = d < 1 ? lerp(-0.02, lampT - 0.012, d) : lerp(lampT - 0.012, 1.02, l); st.dr[2] = 0.006;
    if (q < 0.03) st.gain = 0;
    if (d > 0 && l < 1) { st.pulse = st.dr[1]; st.spark = 0.45 * (1 - l); }
    var s = 1 - Math.pow(1 - sail, 2);
    if (pinned) { st.x += (0.05 + 0.02 * s) * AC * (small ? 0.4 : 1) + ship.x * 2 / CH; st.gain *= 1 - ss(0.06, 0.24, past); }
    else st.x += (0.05 * s + 0.02 * ss(0.6, 1, q)) * AC * (small ? 0.4 : 1);
    st.scale *= 1 - 0.05 * s;
  }

  function flag(el, name, on) { on = !!on; if (el["_" + name] !== on) { el["_" + name] = on; el.classList.toggle(name, on); } }
  function put(el, css, op) { if (el._t !== css) { el._t = css; el.style.transform = css; } if (op !== undefined) { op = op.toFixed(3); if (el._o !== op) { el._o = op; el.style.opacity = op; } } }
  function step(p, at) {
    if (at === p.at) return;
    p.at = at;
    p.el.setAttribute("data-at", at);
    p.parts.forEach(function (el) {
      var s = +el.getAttribute("data-s");
      el.classList.toggle("on", s === at);
      el.classList.toggle("past", s < at);
    });
  }
  function pick(p, q) {
    if (q < -0.10) return -1;
    var n = 0;
    while (n < p.cuts.length && q >= p.cuts[n] - (p.at > n ? 0.012 : 0)) n++;
    return n;
  }
  function wipe(name, from, to) {
    var w = wipes[name], a = cl(from - w.x, 0, w.w), b = cl(to - w.x, 0, w.w);
    if (b - a < 1) { put(w.a, "translate3d(0,0,0)", 0); return; }
    var x = a > 0 ? a : b - w.w;
    put(w.a, "translate3d(" + x.toFixed(1) + "px,0,0)", 1);
    put(w.b, "translate3d(" + (-x).toFixed(1) + "px,0,0)");
  }
  var aboard = null;
  function scenes(at) {
    at0 = at;
    var E = by.end, V = by.calm2, T = by.tabs, real = y, h = at / H;
    shade.style.opacity = lerp(small ? 0.55 : W < 1100 ? 0.45 : 0, 1, ss(0.03, 0.17, h)).toFixed(3);
    if (motion && h < 0.3) put(mirror, "translate3d(0," + (real * 1.62).toFixed(1) + "px,0) scaleY(" + (-0.62).toFixed(3) + ")", (1 - cl(h / 0.12, 0, 1)));
    var dock = at > Math.min(linkB - CH + 104, docH - CH - 3), low = at < H * 0.6, away = drawn && at > E.top - H * 0.3 && at < E.top + E.h - H * 0.35;
    var day = at > V.top - H * 0.5 && at < V.top + V.h - H * 0.6, text = !pinned || at > by.calm1.top + by.calm1.h - H * 0.9 && at < by.try.top - H * 0.5 || at > by.inside.top - H * 0.6;
    var wharf = !low && !dock && !day && !away && text;
    flag(body, "ship", away);
    flag(body, "wharf", wharf);
    flag(body, "still", day && small);
    flag(body, "boat-top", low || dock || wharf);
    var islit = root.classList.contains("lit"), bright = pinned && islit ? dayAt(at, real) >= 0.5 && real > T.top : real > (pinned ? T.top + (T.h - H) * 0.46 : V.top - 60);
    flag(body, "dawn", bright && real < V.top + V.h - H * 0.34);
    if (!motion) return;
    var full = !pinned || sweep.e >= PRESS;
    if ((!pinned || sweep.e !== undefined) && full !== aboard && window.pyCargo) { window.pyCargo(full, aboard !== null && !root._fast && Math.abs(y - at) < H * 0.6); aboard = full; }
    storyScene(real);
    tryScene(real);
    if (!pinned) return;
    for (var i = 0; i < pins.length; i++) {
      var p = pins[i];
      if (!p.sec.h) continue;
      var q = (at - p.sec.top) / Math.max(1, p.sec.h - H);
      if (q < -1.2 || q > 2.2) { if (p.near === false) continue; p.near = false; q = q < 0 ? -1.2 : 2.2; } else p.near = true;
      if (p.name === "tabs") q = fold.e;
      else if (p.name === "say") q = cl(sweep.e, -1.2, 2.2);
      else if (p.name === "hosts") q = cl(pull.back ? pull.e : beam.e, -1.2, 2.2);
      if (p.name === "calm1") { if (!root._fast || p.at < 0) { var was = p.at; step(p, pick(p, Math.max(q, 0))); if (was !== p.at) { fact.a = fact.b; fact.b = p.at; if (was >= 0) jump("fact", 1); } } }
      else if (p.cuts) step(p, pick(p, q));
      if (p.name === "hosts") hostScene(p, q);
      else if (p.name === "flow") flowScene(p, q);
      else if (p.name === "say") sayScene(p, q);
      else if (p.name === "loop") loopScene(p, q);
      else if (p.name === "tabs") chipScene(p, q);
      else if (p.name === "board") boardScene(p, q);
      else if (p.name === "end") { flag(p.el, "lit", q > -0.45); }
    }
  }
  function hostScene(p, q) {
    flag(p.el, "lit", q > 0.74 && q < 1.05);
    for (var i = 0; i < hostList.length; i++) {
      var sc = small ? 0.744 : 1, g = 2.5 - i, k = ss(0.14 + i * 0.06, 0.20 + i * 0.06, q);
      put(hostList[i], "translate3d(" + (W * 0.034 + 4).toFixed(1) + "px," + ((small ? H * 0.35 : beamY) - g * 0.23 * sc * CH * 0.5).toFixed(1) + "px,0)", (0.28 + 0.72 * k) * (small ? 1 - ss(0.50, 0.60, q) : 1 - 0.42 * ss(0.66, 0.85, q)));
    }
    wipe("hosts", -1e5, q >= 0.76 ? 1e5 : pull.e < 0.46 ? -1 : beamPx(q));
  }
  var AT = [[0, 0.10], [0.22, 0.30], [0.41, 0.49], [0.59, 0.685], [0.765, 0.88], [0.94, 1.01]];
  function flowScene(p, q) {
    var c = cl(q, 0, 1), i = 0, m = 0, k;
    while (i < 5 && c >= AT[i + 1][0]) i++;
    if (i < 5 && c > AT[i][1]) m = trav((c - AT[i][1]) / (AT[i + 1][0] - AT[i][1]));
    var a = stops[i], b = stops[Math.min(5, i + 1)], hold = cl((c - AT[i][0]) / (AT[i][1] - AT[i][0]), 0, 1);
    var push = 1 + 0.015 * lerp(hold, 0, m), s = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), m)) * push * (1 - (i > 0 && !small ? 0.10 : 0) * Math.sin(Math.PI * m));
    var fx = lerp(a[0], b[0], m), fy = lerp(a[1], b[1], m), sx = lerp(a[3], b[3], m), sy0 = lerp(a[4], b[4], m) + (1 - ss(-0.42, 0, q)) * H * 0.30;
    for (k = 0; k < figs.length; k++) {
      var me = k < 3 ? [k ? k : 0, k ? k : 2] : [k, k], near = i >= me[0] && i <= me[1] ? (i === me[1] ? 1 - m : 1) : i + 1 === me[0] ? m : 0, o;
      if (small) o = k === 0 ? (i === 0 ? 1 : i === 1 ? 1 - m : 0) : near; else if (k < 3) o = i < 2 ? 1 : i === 2 ? 1 - m : 0; else { var floor = i > k ? 0 : i === k ? 0.3 * (1 - m) : 0.3; o = (floor + (1 - floor) * near) * (k < 5 ? 1 - ss(0.93, 1, q) : 1); }
      put(figs[k], "translate3d(" + (sx + (plane[k][0] - fx) * s).toFixed(2) + "px," + (sy0 + (plane[k][1] - fy) * s).toFixed(2) + "px,0) scale(" + s.toFixed(4) + ")", o);
    }
    put(veil, "translateZ(0)", (small ? 1 : 1 - 0.45 * ss(0.50, 0.59, q)) * ss(0.11, 0.20, q) * (1 - ss(1.0, 1.06, Math.max(q, (y - p.sec.top) / Math.max(1, p.sec.h - H)))));
    put(wholeT, "none", ss(-0.5, -0.2, q) * (1 - ss(0.09, 0.135, q)));
    flag(p.el, "a1", q > 0.575); flag(p.el, "a2", q > 0.61); flag(p.el, "a3", q > 0.645);
    flag(p.el, "c1", q > 0.765); flag(p.el, "c2", q > 0.788); flag(p.el, "c4", q > 0.845);
  }
  function sayScene(p, q) {
    var x = edgeAt(q) * W, one1 = q < SW;
    wipe("say0", one1 ? x : 1e5, 1e5);
    wipe("say1", -1e5, x);
    wipe("say2", one1 ? 1e5 : x, 1e5);
    flag(p.el, "done", q >= PRESS);
    put(edge, "translate3d(" + x.toFixed(1) + "px,0,0)", x > -W * 0.07 && x < W * 1.07 ? 1 : 0);
  }
  function loopScene(p, q) {
    flag(p.el, "press", q > 0.335); flag(p.el, "k1", q > 0.385); flag(p.el, "k2", q > 0.50); flag(p.el, "k3", q > 0.58);
    flag(p.el, "sure", q > 0.80); flag(p.el, "fin", q > 0.88);
  }
  function tryScene(real) {
    if (!deskF || W < 1000) return;
    if (tryAt === undefined) return;
    var v = (real + H - tryAt) / H;
    if (v > 0.20) flag(by.try.el, "power", true);
    flag(by.try.el, "dim", v > 1.62);
    if (v < -0.3 || v > 2.6) return;
    var e = ss(0, 0.62, v);
    put(deskF, e >= 1 ? "none" : "scale(" + (0.92 + 0.08 * e).toFixed(4) + ")");
  }
  function chipScene(p, q) {
    var last = by.tabs.top + by.tabs.h - H, keep = fold.busy ? 1 - ss(last - H * 0.24, last - H * 0.04, y) : 1;
    var inn = ss(-0.75, -0.02, q), sl = H * (1 - slitHor), mid = small ? 0.36 : 0.44, wL = frame0.w;
    for (var i = 0; i < chips.length; i++) {
      var s = seat[i], d = trav((q - 0.27 - (i ? i - 1 : 13) * 0.0075) / 0.085), r = 1.5 - 0.5 * inn, slot = ((i === 0 ? 6 : i === 4 ? 0 : i * 5 % 14) - 6.5) / 14;
      var x = lerp(s[0] * r * W * mid, slot * wL, d), yy = lerp(s[1] * H * 0.5 + H * 0.5 - q * H * 0.05 * (small ? 1 : i % 3), sl, d) - H * 0.5;
      var kx = lerp(1, wL / 14 / Math.max(1, chipW[i][0]), d), ky = lerp(1, 0.05, d);
      put(chips[i], "translate(-50%,-50%) translate3d(" + x.toFixed(1) + "px," + yy.toFixed(1) + "px,0) rotate(" + (s[2] * (1 - d)).toFixed(2) + "deg) scale(" + kx.toFixed(3) + "," + ky.toFixed(3) + ")", inn * keep * (1 - ss(0.985, 1, d) * ss(0.44, 0.455, q)));
    }
    var sq = trav((q - 0.33) / 0.115);
    put(many, "translate3d(0," + ((sl - H * 0.5) * sq).toFixed(1) + "px,0) scaleY(" + (1 - 0.985 * sq).toFixed(4) + ")", sq >= 1 ? 0 : keep);
    var rise = outc((q - 0.825) / 0.06), room = H - frame0.t - frame0.h;
    put(drops[0], "translate3d(0," + (frame0.h * 0.27).toFixed(1) + "px,0)", ss(0.655, 0.70, q) * (1 - ss(0.755, 0.79, q)));
    put(drops[1], "translate3d(0," + lerp(-dropH, Math.max(2, (room - 92 - dropH) * 0.5), rise).toFixed(1) + "px,0)", rise > 0 ? 1 : 0);
    var ap = ss(0.775, 0.85, q);
    put(shot, "scale(" + (1.04 - 0.04 * ap).toFixed(4) + ")", ap);
    flag(p.el, "shot", q > 0.875);
    flag(p.el, "day", dayAt(at0, y) >= 0.3);
  }
  function bayGoal(q) {
    var v = cl((q - 0.06) / 0.80, 0, 1) * 3, k = Math.min(2, Math.floor(v));
    bay.pre = v - k > 0.36 && v - k < 0.55;
    return k + ss(0.43, 0.95, v - k);
  }
  function bayMove(ms) {
    var g = bay.goal, d = g - bay.x;
    if (!bay.on || Math.abs(d) < 0.0005 && Math.abs(bay.v) < 0.002) { bay.x = g; bay.v = 0; return false; }
    var dt = Math.min(ms, 22) / 1000, top = 2.8 + 1.9 * cl(Math.abs(d) - 0.5, 0, 1), want = cl(d * 12, -top, top);
    bay.v += (want - bay.v) * (1 - Math.exp(-18 * dt));
    var n = bay.x + bay.v * dt;
    if ((g - n) * d < 0) { n = g; bay.v = 0; }
    bay.x = n;
    return true;
  }
  function bayAim(q) {
    var g = bayGoal(q), way = q > bay.q ? 1 : q < bay.q ? -1 : bay.way;
    if (way !== bay.way) { bay.hold = null; bay.way = way; }
    if (!way) return g;
    if (bay.fast) {
      g = way > 0 ? Math.max(g, 3 * cl((q + 0.15) / 0.95, 0, 1)) : Math.min(g, 3 * cl((q - 0.20) / 0.95, 0, 1));
      if (bay.hold !== null) g = way > 0 ? Math.max(g, bay.hold) : Math.min(g, bay.hold);
      return bay.hold = g;
    }
    if (bay.hold === null) return g;
    bay.hold = way > 0 ? Math.min(3, Math.ceil(bay.hold - 0.02)) : Math.max(0, Math.floor(bay.hold + 0.02));
    if (way > 0 ? g >= bay.hold : g <= bay.hold) { bay.hold = null; return g; }
    return bay.hold;
  }
  function boardScene(p, q) {
    var past = H / Math.max(1, p.sec.h - H);
    bay.goal = bayAim(q); bay.q = q;
    if (q >= 1 + past || q <= -past) { bay.x = bay.goal = q > 0 ? 3 : 0; bay.v = 0; bay.hold = null; }
    var on = q > -0.5 && q < 1.5;
    if (on !== bay.on) { bay.on = on; if (on) { bay.x = q < 0.5 ? 0 : 3; bay.v = 0; } }
    bayDraw();
  }
  function bayDraw() {
    var x = bay.x, n = Math.round(x), off = Math.abs(x - n), go = off > 0.03 && !(n === 3 && off < 0.05) || Math.abs(bay.v) > 0.6 || bay.pre;
    var free = n === 3 && !go && bay.q > 0.90;
    bay.up = timed("lift", go ? 1 : 0, 180, 220); bay.n = n;
    var up = ss(0, 1, bay.up), let0 = timed("free", free ? 1 : 0, 700, 420), away = let0 * let0;
    put(track, "translate3d(" + (-x * colW).toFixed(1) + "px,0,0)");
    put(crane, "translate3d(0," + (-32 * up).toFixed(1) + "px,0)");
    put(rope, "translate3d(0," + (-away * ropeH).toFixed(1) + "px,0)", ropeH < H * 0.5 ? 1 - ss(0, 0.6, let0) : 1);
    for (var i = 0; i < 4; i++) {
      put(cols[i], "", 1 - 0.62 * Math.min(1, Math.abs(i - x)));
      put(slots[i], "", i === n ? 1 - up : 0);
    }
  }
  function storyScene(real) {
    var s = by.story;
    if (real < s.top - H * 1.2 || real > s.top + s.h + H * 0.2) { if (real > s.top) logs.forEach(function (li) { flag(li, "in", true); }); return; }
    var hd = headAt(real);
    flag(sum, "said", hd >= spine.stop - 0.004);
    logs.forEach(function (li) { flag(li, "in", hd >= Math.min(0.96, li._y)); });
  }
  function unpin() {
    figs.concat([one, shot, many, crane, rope, track, veil, edge, wholeT], drops, chips, hostList, cols, slots).forEach(function (el) { el.style.transform = ""; el.style.opacity = ""; el._t = el._o = null; });
    for (var n in wipes) [wipes[n].a, wipes[n].b].forEach(function (el) { el.style.transform = ""; el.style.opacity = ""; el._t = el._o = null; });
  }

  var last = 0, clock = 0, quiet = 0, force = true, intro = motion ? 0 : 1, shown = -1e9, drawn = false, raf = 0, speed = 1, blurred = false, since = 0, waiting = 0, busy = false, parked = false, lastV = y;
  function wake() {
    quiet = 0;
    if (raf) return;
    last = 0;
    flag(root, "idle", false);
    raf = requestAnimationFrame(frame);
  }
  function ignite() {
    if (intro >= 1 || sy > H * 0.5) return;
    var s = intro * 2.4, l = outc((s - 0.05) / 0.85), k = cl((s - 0.45) / 1.0, 0, 1), o = 0.5 + (-0.72 * AC) / 7;
    st.a = st.b = idx.hero; st.m = 0;
    for (var g = 0; g < 6; g++) st.gp[g] = 0;
    st.mdr[0] = o - 0.55 * l; st.mdr[1] = o + 0.75 * l; st.mdr[2] = 0.012 + 0.05 * l;
    st.main *= 1 + 1.6 * (1 - ss(0.2, 1.2, s)) * ss(0, 0.1, s);
    st.dr[0] = -1; st.dr[1] = lerp(0.02, 1.15, outc(k)); st.dr[2] = 0.16;
    st.gain *= ss(0.4, 0.9, s);
    if (s > 1.45) { st.pulse = lerp(0, 1.1, (s - 1.45) / 0.9); st.spark = 0.5 * Math.sin(Math.PI * cl((s - 1.45) / 0.95, 0, 1)); }
    st.stars *= ss(0.6, 1.8, s);
  }
  function paint() {
    pose(sy);
    ignite();
    st.t = clock + 20;
    if (light.draw(st)) { if (!drawn) { drawn = true; root.classList.add("drawn"); if (!light.gov.held) root.classList.add("lit"); force = true; } return true; }
    return false;
  }
  function frame(now) {
    raf = 0;
    var ms = last ? now - last : 16.7, dt = Math.min(ms, 50) / 1000, fresh = !last;
    last = now;
    y = window.scrollY;
    bar();
    var far = y - sy;
    sy = Math.abs(far) > H * 2.5 ? y : Math.abs(far) < 0.3 ? y : sy + far * (1 - Math.exp(-(14 + 34 * Math.min(1, Math.abs(far) / H)) * dt));
    var live = advance(ms), sp = fresh ? 0 : Math.abs(y - lastV) / Math.max(8, ms) * 1000 / H;
    lastV = y;
    if (pinned) { var quick = root._fast; flag(root, "fast", sp > 2.5 || quick && sp > 1.2); if (quick && !root._fast) force = true; }
    var hurry = bay.fast;
    bay.pace += (sp - bay.pace) * (1 - Math.exp(-ms / 80));
    bay.fast = bay.pace > 2.5 || hurry && bay.pace > 1.2;
    if (hurry && !bay.fast) force = true;
    if (foldMove(ms)) force = true;
    if (lightMove(ms)) force = true;
    if (shipMove(ms)) { live = true; quiet = 0; }
    if (rideMove(ms)) { live = true; quiet = 0; }
    var moving = sy !== shown || force;
    quiet = moving ? 0 : quiet + ms;
    if (bay.on && (bayMove(ms) || live) && !moving) { bayDraw(); quiet = 0; }
    if (moving) { force = false; scenes(sy); shown = sy; }
    var goal = blurred && quiet > 300 ? 0 : quiet > 17000 ? 0 : 1;
    speed += (goal - speed) * (1 - Math.exp(-(goal ? 6 : 1.6) * dt));
    if (goal && speed > 0.99) speed = 1;
    clock += dt * speed;
    var rest = quiet > 500 && intro >= 1, done = !light ? quiet > 500 : rest && !goal && speed < 0.02;
    if (light) {
      if (!drawn) { if (!fresh) light.gov.base(ms); }
      else if (!light.gov.held && !fresh && busy && quiet < 400 && intro >= 1) light.pace(ms);
      busy = quiet < 400;
      if (light.pending()) { waiting += ms; if (quiet > 160 || waiting > 900) { light.fit(); waiting = 0; } } else waiting = 0;
      if (light.gov.held) {
        root.classList.remove("lit");
        if (moving) parked = false;
        if (quiet > 200 && !parked) { parked = true; paint(); }
        done = quiet > 600 && parked;
      } else {
        since += ms;
        if (!rest || live || since >= (quiet > 3000 ? 48 : 30)) { since = 0; if (intro < 1 && drawn) intro = Math.min(1, intro + dt / 2.4); paint(); }
      }
    }
    if (done) { flag(root, "idle", true); return; }
    raf = requestAnimationFrame(frame);
  }
  function still() {
    y = sy = window.scrollY;
    bar();
    scenes(sy);
    if (!light) return;
    clock = 0;
    if (!paint()) setTimeout(still, 80);
  }

  var lastY = y;
  function bar() {
    var v = y, d = v - lastY;
    if (Math.abs(d) < 6 && v > 80) return;
    lastY = v;
    flag(root, "hud-off", d > 0 && v > 80 && !root.classList.contains("menu-open"));
  }
  window.addEventListener("scroll", function () { if (motion) wake(); else requestAnimationFrame(still); }, { passive: true });
  window.addEventListener("blur", function () { blurred = true; });
  window.addEventListener("focus", function () { blurred = false; if (motion) wake(); });
  document.addEventListener("visibilitychange", function () { if (light) light.gov.skip(); if (!document.hidden && motion) { last = 0; wake(); } });
  window.addEventListener("click", function (e) {
    if (!body.classList.contains("boat-top") && e.detail && !e.target.closest("a,button,input,summary,label,[role=application]") && e.target.matches("p,span,b,small,h1,h2,h3,li,dt,dd,td,th,code,time,article,img,figure,blockquote,footer,em,i")) e.preventDefault();
  }, true);

  var lw = 0, lh = 0, rt = 0, ran = 0;
  function resized() {
    ran = performance.now();
    var w = root.clientWidth, h = window.innerHeight;
    if (w === lw && Math.abs(h - lh) < 160) return;
    lw = w; lh = h;
    measure();
    if (light) light.fit();
    if (!motion) still();
  }
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resized, Math.max(0, 100 - (performance.now() - ran))); });
  if (motion) {
    var tall = window.matchMedia("(min-height:520px)");
    var onTall = function () {
      pinned = tall.matches;
      root.classList.toggle("pinned", pinned);
      if (!pinned) unpin();
      lw = root.clientWidth; lh = window.innerHeight;
      measure();
      if (light) light.fit();
    };
    if (tall.addEventListener) tall.addEventListener("change", onTall); else tall.addListener(onTall);
    if (tall.matches !== pinned) { pinned = tall.matches; root.classList.toggle("pinned", pinned); }
  }
  if ("ResizeObserver" in window) {
    var mt = 0;
    new ResizeObserver(function () { clearTimeout(mt); mt = setTimeout(function () { if (Math.abs(root.scrollHeight - docH) > 2) measure(); }, 160); }).observe(document.body);
  }
  lw = root.clientWidth; lh = window.innerHeight;
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  if (motion) {
    if (deskF) {
      var off = document.createElement("div"), glow = document.createElement("div");
      off.className = "desk-off"; glow.className = "desk-glow";
      deskF.appendChild(off); deskF.parentElement.appendChild(glow);
      $$(".dock .dk").forEach(function (d, i) { d.style.transitionDelay = (0.12 + i * 0.04).toFixed(2) + "s"; });
      setTimeout(function () { measure(); }, 0);
    }
    pins.forEach(function (p) { p.near = true; });
    $$(".versus tr").forEach(function (el, i) { el.style.setProperty("--dl", i * 0.07 + "s"); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    $$(".up,.versus table").forEach(function (el) { io.observe(el); });
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } }); }, { threshold: 0.45 });
    $$(".ft .ui").concat(words).forEach(function (el) { io2.observe(el); });
    $$(".os-tabs button").forEach(function (b) { b.addEventListener("click", function () { measure(); ride.v = 0; ride.on = true; rideDraw(); wake(); }); });
    $$(".crop-list img,.crop-diff img,.win-shot img,.one img").forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    var begin = function () { root.classList.add("go"); };
    if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('800 100px "Archivo"'), new Promise(function (r) { setTimeout(r, 900); })]).then(begin, begin); else begin();
    wake();
  } else {
    still();
  }
  window.pyState = function () { return { keys: keys, st: st, tw: tw, q: light && light.quality(), quiet: quiet, speed: speed, run: !!raf, intro: intro }; };
})();
