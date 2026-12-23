'use strict';
// Landing page (first screen). The background and rings start at once; app.js calls window.LANDSET() when the data is ready.
// Every figure is read live from the same data as the dashboard (D and DRAW from app.js). Nothing is typed in by hand.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = innerWidth, H = innerHeight, mouse = { x: -999, y: -999 }, BUB = [], running = false;
  var COLS = ['#27406b', '#2a9d8f', '#e9b44c', '#e76f51', '#7b6cd9', '#5aa9e6', '#8ab17d'];
  var ICON = {
    drop: '<path d="M12 3c3.6 4.3 6 7.3 6 10.2a6 6 0 0 1-12 0C6 10.3 8.4 7.3 12 3z"/><path d="M9.5 14a2.6 2.6 0 0 0 2.3 2.3"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.6V16c0 1.6 3 3 6 3s6-1.4 6-3v-4.4"/><path d="M22 9v6"/>',
    plus: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6.5 7.5-6.5 0 4.5-3 6.5-7.5 6.5z"/><path d="M12 15c0-3.2-2.2-5-6-5 0 3.2 2.2 5 6 5z"/>',
    road: '<path d="M8 3 5 21"/><path d="M16 3l3 18"/><path d="M12 4v3"/><path d="M12 10v3"/><path d="M12 16v3"/>',
    waves: '<path d="M3 8c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/><path d="M3 13c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/><path d="M3 18c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>',
    leaf: '<path d="M5 19C5 10 10.5 4.5 20 4c0 9.5-5.5 15-15 15z"/><path d="M5 19c3-5 6-8 10-10"/>',
    dot: '<circle cx="12" cy="12" r="5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'
  };
  function iconFor(n) {
    n = String(n).toLowerCase();
    return /conserv|recharge/.test(n) ? 'waves' : /drink|water/.test(n) ? 'drop' : /educ/.test(n) ? 'cap' : /health/.test(n) ? 'plus' : /liveli/.test(n) ? 'sprout' : /road|connect/.test(n) ? 'road' : /environ/.test(n) ? 'leaf' : 'dot';
  }
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fin(v, d) { d = d || 0; return num(v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function open() { var l = $('#land'); return l && !l.classList.contains('off'); }

  // ---------- constellation background (starts straight away) ----------
  (function () {
    var cv = $('#lbg'); if (!cv) return;
    var ctx = cv.getContext('2d'), w, h, dpr, pts = [], lt = performance.now();
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(w * h / 16000, 28, 90));
      pts = Array.from({ length: n }, function () { return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, r: Math.random() * 1.5 + .5 }; });
    }
    size(); addEventListener('resize', size);
    function draw(now) {
      if (!open()) return;
      var dt = Math.min(.05, (now - lt) / 1000); lt = now; ctx.clearRect(0, 0, w, h);
      pts.forEach(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = 'rgba(39,64,107,.34)'; ctx.fill();
      });
      for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
        var a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { ctx.strokeStyle = 'rgba(42,111,184,' + (.2 * (1 - d / 120)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (!reduce) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // ---------- floating figure bubbles (they float outside the sector ring, so nothing overlaps) ----------
  var OB = { cx: 0, cy: 0, R: 0 };
  function layout() {
    W = innerWidth; H = innerHeight; OB.cx = W / 2; OB.cy = H / 2;
    var ring = $('#lorb .ring'); var rr = ring ? ring.offsetWidth / 2 : 0, pad = W < 700 ? 40 : 66; OB.R = rr + pad;
    var land = W >= H * 1.05, free = land ? (W - 2 * OB.R) / 2 : (H - 2 * OB.R) / 2;
    var base = clamp(Math.min(free * .94, (land ? H : W) * .24) / 1.18, 66, 128);
    var side = [0, 0], cnt = [Math.ceil(BUB.length / 2), Math.floor(BUB.length / 2)];
    BUB.forEach(function (b, i) {
      b.r = base * b.size / 2; b.el.style.width = b.el.style.height = (b.r * 2) + 'px'; b.v.style.fontSize = Math.max(14, b.r * .34) + 'px';
      var sd = i % 2, k = side[sd]++, n = Math.max(1, cnt[sd]);
      if (b.x == null || b.placed !== land) {
        if (land) { b.x = sd ? W - (W / 2 - OB.R) / 2 : (W / 2 - OB.R) / 2; b.y = H * (k + 1) / (n + 1); }
        else { b.y = sd ? H - (H / 2 - OB.R) / 2 : (H / 2 - OB.R) / 2; b.x = W * (k + 1) / (n + 1); }
        var sp = 26 + Math.random() * 14, th = Math.random() * 6.28; b.vx = Math.cos(th) * sp; b.vy = Math.sin(th) * sp; b.placed = land;
      }
      b.x = clamp(b.x, b.r, W - b.r); b.y = clamp(b.y, b.r + 34, H - b.r - 36); place(b);
    });
  }
  function place(b) { b.el.style.transform = 'translate3d(' + (b.x - b.r).toFixed(1) + 'px,' + (b.y - b.r).toFixed(1) + 'px,0)'; }
  addEventListener('resize', function () { if (BUB.length) layout(); });
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  var last = performance.now();
  function step(now) {
    if (!open()) { running = false; return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var i, j;
    BUB.forEach(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
      if (b.y < b.r + 34) { b.y = b.r + 34; b.vy = Math.abs(b.vy); } if (b.y > H - b.r - 36) { b.y = H - b.r - 36; b.vy = -Math.abs(b.vy); }
      // keep out of the sector ring
      var dx = b.x - OB.cx, dy = b.y - OB.cy, dd = Math.hypot(dx, dy) || .01, mn = OB.R + b.r;
      if (dd < mn) {
        var nx = dx / dd, ny = dy / dd; b.x = OB.cx + nx * mn; b.y = OB.cy + ny * mn;
        var vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
        b.x = clamp(b.x, b.r, W - b.r); b.y = clamp(b.y, b.r + 34, H - b.r - 36);
      }
      var mx = b.x - mouse.x, my = b.y - mouse.y, md = Math.hypot(mx, my); if (md < b.r + 60) { b.vx += mx / md * 200 * dt; b.vy += my / md * 200 * dt; }
      var sp = Math.hypot(b.vx, b.vy), tgt = 34; if (sp > 0) { var k = 1 + (tgt - sp) / sp * .02; b.vx *= k; b.vy *= k; var m = Math.min(1, 120 / sp); b.vx *= m; b.vy *= m; }
    });
    for (i = 0; i < BUB.length; i++) for (j = i + 1; j < BUB.length; j++) {
      var a = BUB[i], c = BUB[j], dx2 = c.x - a.x, dy2 = c.y - a.y, d = Math.hypot(dx2, dy2) || .01, mm = a.r + c.r + 6;
      if (d < mm) {
        var nx2 = dx2 / d, ny2 = dy2 / d, ov = (mm - d) / 2; a.x -= nx2 * ov; a.y -= ny2 * ov; c.x += nx2 * ov; c.y += ny2 * ov;
        var rv = (c.vx - a.vx) * nx2 + (c.vy - a.vy) * ny2; if (rv < 0) { a.vx += nx2 * rv; a.vy += ny2 * rv; c.vx -= nx2 * rv; c.vy -= ny2 * rv; }
      }
    }
    BUB.forEach(place); requestAnimationFrame(step);
  }

  // ---------- called by app.js when the data is ready ----------
  window.LANDSET = function () {
    var Dd = (typeof D !== 'undefined') ? D : null, Cc = (typeof C !== 'undefined') ? C : {}, raw = window.DRAW || {};
    if (!Dd || !Dd.P) return;
    var P = Dd.P, i;

    // sectors: counts and sanctioned amounts straight from the published projects
    var sm = {}, order = [];
    P.forEach(function (p) { var s = p.s || 'Other'; if (!sm[s]) { sm[s] = { n: s, p: 0, s: 0 }; order.push(s); } sm[s].p++; sm[s].s += num(p.sa); });
    var secs = order.map(function (k) { return sm[k]; }).sort(function (a, b) { return b.s - a.s; });
    var orbit = $('#lorb');
    if (orbit) {
      orbit.innerHTML = '<div class="ring"></div><div class="ring b"></div>';
      secs.forEach(function (s, i) {
        var a = (360 / secs.length) * i - 90, dly = (i * .5).toFixed(1) + 's', col = COLS[i % COLS.length];
        var sp = document.createElement('div'); sp.className = 'spoke'; sp.style.cssText = '--a:' + a + 'deg;--c:' + col + ';--d:' + dly; orbit.appendChild(sp);
        var nd = document.createElement('div'); nd.className = 'node'; nd.style.cssText = '--a:' + a + 'deg;--c:' + col + ';--d:' + dly;
        nd.innerHTML = '<div class="in"><div class="disc" tabindex="0" role="img" aria-label="' + esc(s.n) + ': ' + s.p + ' projects, ' + fin(s.s) + ' crore sanctioned"><svg viewBox="0 0 24 24">' + ICON[iconFor(s.n)] + '</svg></div>' +
          '<div class="lab">' + esc(cut(s.n, 22)) + '</div><div class="tx">' + esc(s.n) + '<br><b>' + s.p + '</b> ' + (s.p === 1 ? 'project' : 'projects') + ' · <b>₹' + fin(s.s) + ' Cr</b></div></div>';
        orbit.appendChild(nd);
      });
    }

    // figures: projects, sanctioned, districts, population covered, utilized
    var tot = P.reduce(function (t, p) { t.sa += num(p.sa); t.ex += num(p.ex); return t; }, { sa: 0, ex: 0 });
    var pop = 0, prof = raw.districtProfile || []; prof.forEach(function (r) { pop += num(r['Population']); });
    var nd = (Dd.dist || []).length;
    var items = [
      { l: 'Projects', val: P.length, f: function (x) { return fin(x); }, sub: 'across ' + secs.length + (secs.length === 1 ? ' sector' : ' sectors'), c: COLS[5], size: 1.0 },
      { l: 'Sanctioned', val: tot.sa, f: function (x) { return fin(x); }, sub: '₹ crore', c: COLS[0], size: 1.18 },
      { l: 'Districts', val: nd, f: function (x) { return fin(x); }, sub: 'covered', c: COLS[1], size: .9 }
    ];
    if (pop > 0) items.push({ l: 'Population covered', val: pop, f: function (x) { return x >= 1e7 ? (x / 1e7).toFixed(2) + ' Cr' : (x / 1e5).toFixed(1) + ' L'; }, sub: 'people', c: COLS[4], size: 1.04 });
    items.push({ l: 'Utilized', val: tot.ex, f: function (x) { return fin(x); }, sub: '₹ crore', c: COLS[2], size: 1.0 });
    var host = $('#lbub'); host.innerHTML = ''; BUB = [];
    items.forEach(function (b, i) {
      var e = document.createElement('div'); e.className = 'bubble'; e.style.cssText = '--c:' + b.c + ';--pd:' + (.5 + i * .18).toFixed(2) + 's';
      e.innerHTML = '<div class="glass"></div><div class="bi"><span class="bl">' + esc(b.l) + '</span><b class="bv">0</b><span class="bs">' + esc(b.sub) + '</span></div>';
      host.appendChild(e); b.el = e; b.v = e.querySelector('.bv'); b.x = null; BUB.push(b);
    });
    var t0 = performance.now();
    function count(now) {
      var f = Math.min(1, (now - t0 - 700) / 2200), e = f <= 0 ? 0 : 1 - Math.pow(1 - f, 3);
      BUB.forEach(function (b) { b.v.textContent = b.f(b.val * e); });
      if (f < 1 && open()) requestAnimationFrame(count);
    }
    if (reduce) BUB.forEach(function (b) { b.v.textContent = b.f(b.val); }); else requestAnimationFrame(count);
    layout();
    if (!running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(step); }

    var ft = $('#lfoot');
    if (ft) ft.innerHTML = '© ' + esc(Cc.footer || 'OMBADC') + (pop > 0 ? '<span class="note">Population covered: sum of the ' + prof.length + ' districts shown</span>' : '');
  };
})();
