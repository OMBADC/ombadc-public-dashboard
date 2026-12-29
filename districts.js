'use strict';
// Districts tab. Loaded by app.js the first time the tab is opened. Everything comes from the live data and map.svg.
(function () {
  var RAW = null, SVG = '', RB = {}, SEL = '';
  var OM = '#27406b', AMB = '#e9b44c';

  function css() {
    if (document.getElementById('di-css')) return;
    var s = document.createElement('style'); s.id = 'di-css';
    s.textContent = '.mh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.mh h2{margin:0;flex:1}.hint{font-size:11px;background:rgba(90,169,230,.15);color:var(--navy);border-radius:4px;padding:3px 9px}' +
      '.zb{width:26px;height:26px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:5px;font-weight:700;cursor:pointer}.lg{display:flex;gap:12px;font-size:11px;color:var(--mut);flex-wrap:wrap;margin-top:6px}.lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}' +
      '.dm{background:rgba(128,140,170,.07);border-radius:8px;overflow:hidden;touch-action:none}.dm svg{display:block;width:100%;height:auto;max-height:620px;cursor:grab}.dm path{fill:#d3d9e5;stroke:#fff;stroke-width:.8;vector-effect:non-scaling-stroke}.dm path.on{fill:' + OM + ';cursor:pointer}.dm path.on:hover{fill:#3d5e99}.dm path.sel{fill:' + AMB + '}' +
      '.dm text{font:600 7px Inter,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#1c2f52;stroke-width:2px}.dm text.c{font-weight:500;font-size:6px}' +
      '#ov2{position:fixed;inset:0;background:rgba(15,25,45,.55);z-index:40;display:flex;align-items:center;justify-content:center;padding:18px}#md{background:var(--card);color:var(--ink);border-radius:12px;width:820px;max-width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35)}' +
      '#mh{background:linear-gradient(120deg,#1c2f52,#27406b);color:#fff;padding:18px 22px}#mh h3{margin:0;font-size:22px}#mh small{color:#9fc3ea;letter-spacing:.08em;text-transform:uppercase;font-size:10px}.x2{float:right;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fff;border-radius:6px;width:30px;height:30px;font-size:16px;cursor:pointer}' +
      '.mk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 10px}.mk>div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:10px 12px}.mk>div.k1{background:rgba(90,169,230,.22);border-color:rgba(90,169,230,.5);border-top:3px solid #5aa9e6}.mk>div.k2{background:rgba(138,177,125,.22);border-color:rgba(138,177,125,.5);border-top:3px solid #8ab17d}.mk>div.k3{background:rgba(233,180,76,.2);border-color:rgba(233,180,76,.5);border-top:3px solid #e9b44c}.mk b{display:block;font-size:22px}.mk span{font-size:10px;color:#9fc3ea;text-transform:uppercase;letter-spacing:.07em}' +
      '.mb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mb>div{background:rgba(255,255,255,.07);border-radius:6px;padding:8px 12px;font-size:11px;color:#c9dbf2}.mb b{float:right;color:#fff}.pbar{height:5px;background:rgba(128,140,170,.25);border-radius:3px;overflow:hidden;margin-top:5px}.pbar u{display:block;height:100%}' +
      '#mbody{overflow:auto;padding:14px 22px 22px}.sf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.sf button{border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:5px;padding:4px 11px;font-size:11px;cursor:pointer}.sf button.on{background:var(--navy);color:var(--card);border-color:var(--navy)}' +
      '.pc{border:1px solid var(--line);border-left:3px solid var(--navy);border-radius:7px;padding:11px 14px;margin-bottom:9px}.pc h4{margin:0 0 5px;font-size:13px;font-weight:600}.tg{display:inline-block;color:#fff;font-size:9px;font-weight:700;border-radius:3px;padding:2px 8px;text-transform:uppercase;letter-spacing:.04em}' +
      '.pm{display:grid;grid-template-columns:1fr 1fr;gap:3px 14px;margin:8px 0;font-size:11px;color:var(--mut)}.pm b{display:block;color:var(--ink);font-weight:600}.pp{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:10.5px;color:var(--mut)}.pp span b{float:right;color:var(--ink)}@media(max-width:700px){.mk,.mb,.pm,.pp{grid-template-columns:1fr}}';
    s.textContent += '.dx6{grid-column:span 6}.dx12{grid-column:span 12}@media(max-width:900px){.dx6,.dx12{grid-column:span 12}}.dfx{display:flex}.dfx>.card{flex:1;display:flex;flex-direction:column;min-width:0}.dfx .ch{flex:1 1 0;min-height:300px;height:auto;position:relative}.hmw{overflow:auto}.hmt{width:100%;min-width:680px;border-collapse:separate;border-spacing:3px;font-size:12px}' +
      '.hmt th{font-size:10px;font-weight:500;color:var(--mut);text-align:center;padding:4px 2px;vertical-align:bottom;line-height:1.2}.hmt th.tt{font-weight:600}' +
      '.hmt td{text-align:center;padding:9px 4px;border-radius:3px;color:var(--ink)}.hmt td.dn{text-align:left;color:var(--mut);padding-left:2px;white-space:nowrap}.hmt td.e{color:var(--mut);opacity:.55}.hmt .tt{font-weight:700;color:var(--ink)}';
    // pop-up: deep teal green header, and one colour each for Sanctioned, Released and Utilized
    s.textContent += '#mh{background:linear-gradient(120deg,#0d3b35,#12735f)}#mh small{color:#a9e3d3}#mh .mk>div.k1,#mh .mk>div.k2,#mh .mk>div.k3{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-top:3px solid #a9e3d3}.sf button.on{background:#12735f;border-color:#12735f;color:#fff}.pc{border-left-width:3px}' +
      '.am{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#mh .am{margin-top:10px}.am>div{border-radius:8px;padding:8px 12px;border-top:3px solid var(--c);background:rgba(128,140,170,.08)}#mh .am>div{background:#fff}.am span{display:block;font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--c)}.am b{display:block;font-size:14px;color:var(--c);font-variant-numeric:tabular-nums}#mh .am b{font-size:20px}.pc .am{margin:0 0 9px}.pc .am>div{background:color-mix(in srgb,var(--c) 10%,transparent)}.pc .am b{color:var(--ink)}@media(max-width:700px){.am{gap:6px}#mh .am b{font-size:15px}.am>div{padding:6px 8px}#md{display:block;overflow:auto}#mbody{overflow:visible}#mh .mk{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#mh .mk>div{padding:7px 8px}#mh .mk span{font-size:8.5px;letter-spacing:0}.mb{gap:6px}}';
    s.textContent += '.dm{position:relative;background:#01070b;border:1px solid #14414f;border-radius:14px;overflow:hidden;touch-action:pan-y;min-height:300px}.dm canvas{display:block;width:100%;cursor:grab;touch-action:pan-y}' +
      '.hp{position:absolute;right:14px;top:14px;width:270px;max-height:calc(100% - 28px);overflow:auto;color:#eaffff;background:rgba(3,24,32,.88);border:1px solid rgba(120,235,255,.4);border-radius:12px;padding:14px;box-shadow:0 0 30px rgba(90,240,255,.18)}.hp[hidden]{display:none}.hp small{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#6fffd2}.hp h3{margin:2px 0 10px;font-size:20px}.hp p{margin:8px 0 0;font-size:11px;color:#7fbfca}' +
      '.hk{display:grid;grid-template-columns:1fr 1fr;gap:6px}.hk div{background:rgba(120,235,255,.07);border:1px solid rgba(120,235,255,.2);border-radius:8px;padding:7px 8px}.hk span{display:block;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:#7fbfca}.hk b{font-size:14px}.hx{position:absolute;right:8px;top:8px;background:none;border:0;color:#eaffff;font-size:20px;cursor:pointer}' +
      '.ho{width:100%;margin-top:10px;font:inherit;font-weight:600;color:#012029;background:#8ff8ff;border:0;border-radius:8px;padding:8px;cursor:pointer}@media(max-width:700px){.hp{left:8px;right:8px;top:auto;bottom:8px;width:auto;max-height:52%;padding:10px}.hk{grid-template-columns:repeat(3,1fr)}.hp p{display:none}}' +
      '.dchips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.dchips button{display:flex;gap:8px;align-items:baseline;font:inherit;font-size:12.5px;background:#06222c;color:#eaffff;border:1px solid #1d5666;border-radius:99px;padding:6px 13px;cursor:pointer}.dchips button:hover,.dchips button.on{border-color:#8ff8ff;box-shadow:0 0 10px rgba(110,240,255,.45)}.dchips span{font-size:11px;color:#7fdcea}';
    document.head.appendChild(s);
  }

  // Sanctioned, Released, Utilized boxes (Rs Cr)
  function amounts(a) {
    return '<div class="am">' + [['Sanctioned', a.sa, '#6c5bd0'], ['Released', a.re, '#a86f00'], ['Utilized', a.ex, '#cc5236']].map(function (x) {
      return '<div style="--c:' + x[2] + '"><span>' + x[0] + '</span><b>₹ ' + x[1].toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr</b></div>';
    }).join('') + '</div>';
  }

  function load() {
    if (RAW) return Promise.resolve();
    return Promise.all([fetch(C.dataUrl).then(function (r) { return r.json(); }), fetch('map.svg').then(function (r) { return r.text(); })]).then(function (a) {
      RAW = a[0]; SVG = a[1]; RB = {};
      (RAW.projects || []).forEach(function (p) { RB[p['Project ID']] = p; });
    });
  }

  function inD(P, n) { return P.filter(function (p) { return p.ds.some(function (d) { return same(d, n); }); }); }

  V.di = function (P) {
    css();
    $('#v').innerHTML = '<div class="grid"><div class="card dx12"><div class="mh"><h2>Project districts — Odisha</h2><span class="hint">Click a district · scroll to zoom · drag to turn</span><button class="zb" id="zp" title="Pause movement">❚❚</button><button class="zb" id="zi" title="Zoom in">+</button><button class="zb" id="zr" title="Reset">⊙</button><button class="zb" id="zo" title="Zoom out">−</button></div>' +
      '<div class="dm" id="dm">Loading map…</div><div class="dchips" id="dchips"></div><div class="lg"><span>Glowing volumes are OMBADC districts. Taller means more sanctioned amount.</span></div></div>' +
      '<div class="dx12 dfx" id="dr1"></div><div class="card dx12" id="dh"></div><div class="dx6 dfx" id="dr2"></div><div class="dx6 dfx" id="dr3"></div></div>';
    load().then(function () { map(P); side(P); heat(P); }).catch(function () { $('#dm').textContent = 'Map unavailable. Please try again later.'; });
  };

  // ---------- holographic district map (canvas). Height and glow follow the district's sanctioned amount ----------
  var GEO = null;
  function geometry() {
    if (GEO) return GEO;
    var doc = new DOMParser().parseFromString(SVG, 'image/svg+xml');
    function inside(x, y, rings) { var c = false; rings.forEach(function (r) { for (var i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; }); return c; }
    GEO = Array.prototype.map.call(doc.querySelectorAll('#districts path'), function (p) {
      var rings = p.getAttribute('d').split(/[Zz]/).map(function (part) {
        var v = (part.match(/-?\d+(\.\d+)?/g) || []).map(Number), out = [], i;
        for (i = 0; i + 1 < v.length; i += 2) { var last = out[out.length - 1]; if (!last || Math.hypot(v[i] - last[0], v[i + 1] - last[1]) > 2.2) out.push([v[i], v[i + 1]]); }
        return out;
      }).filter(function (r) { return r.length > 2; });
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      rings.forEach(function (r) { r.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
      var pts = [], x, y;
      for (y = y0 + 2; y < y1; y += 5) for (x = x0 + 2; x < x1; x += 5) if (inside(x, y, rings)) pts.push([x, y]);
      return { name: p.getAttribute('data-name'), rings: rings, pts: pts, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    });
    return GEO;
  }

  function map(P) {
    var box = $('#dm'); if (!box) return;
    var geo = geometry(), rows = RAW.districtFinancials || [], ids = {}, byId = {};
    P.forEach(function (p) { ids[p.id] = 1; byId[p.id] = p; });
    var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    box.innerHTML = '<canvas aria-label="Holographic map of Odisha project districts"></canvas><div class="hp" hidden></div>';
    var cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), panel = box.querySelector('.hp');

    var found = [], isP = {}, seen = {};
    geo.forEach(function (g) {
      var hit = D.dist.filter(function (d) { return same(d, g.name); })[0];
      if (!hit || seen[hit]) return; seen[hit] = 1;
      var list = inD(P, hit); if (!list.length) return;
      var mine = rows.filter(function (r) { return ids[r['Project ID']] && same(canon(r['District']), hit); });
      function t(k) { return mine.reduce(function (a, r) { return a + (+r[k] || 0); }, 0); }
      var per = {}; mine.forEach(function (r) { per[r['Project ID']] = (per[r['Project ID']] || 0) + (+r['Sanctioned'] || 0); });
      var f = { n: hit, g: g, cnt: list.length, sa: t('Sanctioned'), re: t('Released'), ex: t('Utilized'), ph: sum(list, 'ph') / list.length, per: per, list: list, lift: 0 };
      found.push(f); isP[g.name] = f;
    });
    var mx = Math.max.apply(null, found.map(function (f) { return f.sa; }).concat([1]));
    found.forEach(function (f) { f.h = 16 + 62 * Math.sqrt(f.sa / mx); });

    var chips = $('#dchips');
    chips.innerHTML = found.slice().sort(function (a, b) { return b.sa - a.sa; }).map(function (f) { return '<button type="button" data-n="' + E(f.n) + '"><b>' + E(f.n) + '</b><span>' + f.cnt + ' · ₹' + F(f.sa) + ' Cr</span></button>'; }).join('');

    // camera: eased towards its targets
    var home = { x: 372, y: 248, z: 1 };
    var cam = { x: home.x, y: home.y, z: 1, yaw: -.1, pitch: .92 }, to = { x: home.x, y: home.y, z: 1, yaw: -.1, pitch: .92 };
    var W = 0, H = 0, dpr = 1, S = 1, sel = null, hov = null, paused = still, T = 0, born = null, mouse = null, drag = null, pinch = null;
    var dust = [], labs = [], tops = [], orbs = [], orbHit = null, sinY, cosY, sinP, cosP;

    function size() {
      W = box.clientWidth; H = W < 700 ? 420 : 620; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      S = Math.min(W / (W < 700 ? 640 : 860), H / 585);
      dust = []; for (var i = 0; i < Math.round(W * H / 5200); i++) dust.push([Math.random() * W, Math.random() * H, Math.random() * 1.3 + .3, Math.random() * 6.3]);
    }
    function P3(x, y, z) {
      var dx = x - cam.x, dy = y - cam.y, rx = dx * cosY - dy * sinY, ry = dx * sinY + dy * cosY, depth = ry * cosP + z * sinP, k = 1500 / (1500 - depth), s = S * cam.z * k;
      return [W * (sel && W >= 700 ? .42 : .5) + rx * s, H * (sel && W < 700 ? .34 : .54) + (ry * sinP - z * cosP) * s, depth, s];
    }
    function path(rings, z) { ctx.beginPath(); rings.forEach(function (r) { r.forEach(function (q, i) { var a = P3(q[0], q[1], z); if (i) ctx.lineTo(a[0], a[1]); else ctx.moveTo(a[0], a[1]); }); ctx.closePath(); }); }
    function ring(x, y, z, r, from, to2) { ctx.beginPath(); for (var i = 0; i <= 90; i++) { var a = from + (to2 - from) * i / 90, q = P3(x + Math.cos(a) * r, y + Math.sin(a) * r, z); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
    function inPoly(x, y, rings) { var c = false; rings.forEach(function (r) { for (var i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; }); return c; }

    function draw() {
      sinY = Math.sin(cam.yaw); cosY = Math.cos(cam.yaw); sinP = Math.sin(cam.pitch); cosP = Math.cos(cam.pitch);
      var rise = still ? 1 : Math.min(1, (T - born) / 2200);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createRadialGradient(W / 2, H * .58, 10, W / 2, H * .55, Math.max(W, H) * .75);
      bg.addColorStop(0, '#0c3a47'); bg.addColorStop(.45, '#061b25'); bg.addColorStop(1, '#01070b'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      dust.forEach(function (d) { ctx.fillStyle = 'rgba(150,235,255,' + (.12 + .3 * Math.abs(Math.sin(T / 900 + d[3]))) + ')'; ctx.fillRect(d[0], (d[1] - T * .004 * d[2] % H + H) % H, d[2], d[2]); });

      // projector beam rising from below
      var base = P3(372, 300, -130), l = P3(70, 300, 0), r = P3(660, 300, 0);
      var beam = ctx.createLinearGradient(0, base[1], 0, l[1] - 120);
      beam.addColorStop(0, 'rgba(90,240,255,.13)'); beam.addColorStop(1, 'rgba(90,240,255,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(base[0] - 22, base[1]); ctx.lineTo(l[0], l[1] - 120); ctx.lineTo(r[0], r[1] - 120); ctx.lineTo(base[0] + 22, base[1]); ctx.fill();

      // turning instrument rings and ticks
      ctx.lineWidth = 1;
      [[300, .10, .16], [345, -.07, .12], [395, .045, .09], [455, -.03, .06]].forEach(function (c, i) {
        var a = T / 1000 * c[1];
        ctx.strokeStyle = 'rgba(120,235,255,' + c[2] + ')'; ring(372, 300, -6, c[0], a, a + 6.2832);
        ctx.strokeStyle = 'rgba(190,250,255,' + (c[2] * 2.6) + ')'; ctx.lineWidth = 2; ring(372, 300, -6, c[0], a * 2 + i * 1.7, a * 2 + i * 1.7 + .9); ctx.lineWidth = 1;
        if (i % 2 === 0) { ctx.beginPath(); for (var t = 0; t < 72; t++) { var an = a + t * .08727, p = P3(372 + Math.cos(an) * c[0], 300 + Math.sin(an) * c[0], -6), q = P3(372 + Math.cos(an) * (c[0] + (t % 6 ? 6 : 14)), 300 + Math.sin(an) * (c[0] + (t % 6 ? 6 : 14)), -6); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke(); }
      });

      // the whole state as a point cloud with a travelling scan
      var sweep = still ? -999 : (T / 9 % 900) - 80;
      geo.forEach(function (g) {
        if (isP[g.name]) return;
        g.pts.forEach(function (q) {
          var near = Math.abs(q[0] - sweep) < 9, a = P3(q[0], q[1], near ? 5 : 0);
          ctx.fillStyle = near ? 'rgba(220,255,255,.95)' : 'rgba(70,190,220,' + (sel ? .2 : .34) + ')';
          ctx.fillRect(a[0], a[1], near ? 2 : 1.3, near ? 2 : 1.3);
        });
        ctx.strokeStyle = 'rgba(110,225,255,.22)'; ctx.lineWidth = .8; path(g.rings, 0); ctx.stroke();
      });

      // project districts as glowing volumes, far ones first
      tops = [];
      var order = found.map(function (f) { return { f: f, d: P3(f.g.x, f.g.y, 0)[2] }; }).sort(function (a, b) { return a.d - b.d; });
      order.forEach(function (o, idx) {
        var f = o.f, k = Math.max(0, Math.min(1, rise * 1.7 - idx * .09)); k = 1 - Math.pow(1 - k, 3);
        f.lift += ((hov === f || sel === f ? 14 : 0) - f.lift) * (still ? 1 : .15);
        var h = (f.h + f.lift) * k, on = sel === f, c = on ? '255,196,92' : hov === f ? '170,255,235' : '92,232,255', al = sel && !on ? .3 : 1;
        ctx.lineWidth = .8;
        ctx.strokeStyle = 'rgba(' + c + ',' + .22 * al + ')'; ctx.beginPath();
        f.g.rings.forEach(function (rg) { for (var i = 0; i < rg.length; i += 3) { var a = P3(rg[i][0], rg[i][1], 0), b = P3(rg[i][0], rg[i][1], h); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } }); ctx.stroke();
        for (var lv = 0; lv < 4; lv++) { ctx.strokeStyle = 'rgba(' + c + ',' + (.1 + lv * .04) * al + ')'; path(f.g.rings, h * lv / 4); ctx.stroke(); }
        path(f.g.rings, h); ctx.fillStyle = 'rgba(' + c + ',' + (on ? .2 : .11) * al + ')'; ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(' + c + ',' + .18 * al + ')'; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = 'rgba(' + c + ',' + .95 * al + ')'; ctx.lineWidth = on ? 2 : 1.3; ctx.stroke();
        f.g.pts.forEach(function (q, i) {
          var glint = Math.abs(q[0] - sweep) < 9, a = P3(q[0], q[1], h);
          ctx.fillStyle = glint ? 'rgba(255,255,255,.95)' : 'rgba(' + c + ',' + .55 * al + ')'; ctx.fillRect(a[0], a[1], glint ? 2.2 : 1.3, glint ? 2.2 : 1.3);
          if (i % 7 === 0) { var u = still ? .5 : (T / 2600 + i * .137) % 1, b = P3(q[0], q[1], h + u * 46); ctx.fillStyle = 'rgba(' + c + ',' + Math.sin(u * 3.14) * .8 * al + ')'; ctx.fillRect(b[0], b[1], 1.6, 1.6); }
        });
        var poly = f.g.rings.map(function (rg) { return rg.map(function (q) { return P3(q[0], q[1], h); }); });
        tops.push({ f: f, poly: poly, c: P3(f.g.x, f.g.y, h) });
      });

      // the chosen district: orbiting shells and one orb for each project
      orbs = [];
      if (sel) {
        var cx = sel.g.x, cy = sel.g.y, z = sel.h + 14, rad = Math.max(sel.g.w, sel.g.h) * .55 + 8;
        for (var s = 0; s < 3; s++) { ctx.strokeStyle = 'rgba(255,205,110,' + (.45 - s * .1) + ')'; ctx.lineWidth = 1; var a0 = T / (900 + s * 500) * (s % 2 ? -1 : 1); ring(cx, cy, z + s * 18, rad * (1 + s * .18), a0, a0 + 4.6); }
        var list = sel.list.slice().sort(function (a, b) { return (sel.per[b.id] || 0) - (sel.per[a.id] || 0); }), top = Math.max(sel.per[list[0].id] || 0, 1);
        list.forEach(function (p, i) {
          var an = i * 2.3999 + T / 5200, rr = rad * (.22 + .9 * Math.sqrt((i + .5) / list.length)), ox = cx + Math.cos(an) * rr, oy = cy + Math.sin(an) * rr, oz = sel.h + 30 + 34 * Math.sin(i * 1.7) * .5 + 18 + 3 * Math.sin(T / 600 + i);
          var a = P3(ox, oy, oz), g0 = P3(ox, oy, sel.h), r0 = (2.6 + 5 * Math.sqrt((sel.per[p.id] || 0) / top)) * Math.min(1.8, Math.sqrt(a[3]));
          var col = PAL[(Math.max(0, D.sec.indexOf(p.s)) + 1) % PAL.length];
          ctx.strokeStyle = 'rgba(160,240,255,.25)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(a[0], a[1]); ctx.stroke();
          var glow = ctx.createRadialGradient(a[0], a[1], 0, a[0], a[1], r0 * 3.2); glow.addColorStop(0, col); glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(a[0], a[1], r0 * 3.2, 0, 7); ctx.fill();
          ctx.fillStyle = '#eaffff'; ctx.beginPath(); ctx.arc(a[0], a[1], r0 * .55, 0, 7); ctx.fill();
          ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(a[0], a[1], r0, 0, 7); ctx.stroke();
          orbs.push({ p: p, x: a[0], y: a[1], r: r0 + 4, sa: sel.per[p.id] || 0 });
        });
      }

      // floating labels in two columns
      ctx.globalCompositeOperation = 'source-over'; labs = [];
      if (W >= 700 && !sel) {
        var srt = tops.slice().sort(function (a, b) { return a.c[0] - b.c[0]; }), half = Math.ceil(srt.length / 2);
        [srt.slice(0, half), srt.slice(half)].forEach(function (colm, ci) {
          colm.sort(function (a, b) { return a.c[1] - b.c[1]; });
          var lw = 176, x = ci ? W - lw - 14 : 14, last = 0;
          colm.forEach(function (o, j) {
            var y = Math.max(last + 8, Math.min(o.c[1] - 40, H - 54 * (colm.length - j) - 40)); y = Math.max(y, 14); last = y + 46;
            var ax = ci ? x : x + lw, ay = y + 23, hot = hov === o.f;
            ctx.strokeStyle = 'rgba(130,240,255,' + (hot ? .95 : .5) + ')'; ctx.lineWidth = 1; ctx.setLineDash([2, 5]); ctx.lineDashOffset = -T / 60;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (ci ? -26 : 26), ay); ctx.lineTo(o.c[0], o.c[1]); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#eaffff'; ctx.beginPath(); ctx.arc(o.c[0], o.c[1], 2.6, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(3,24,32,.78)'; ctx.fillRect(x, y, lw, 46);
            ctx.strokeStyle = 'rgba(120,235,255,' + (hot ? 1 : .38) + ')'; ctx.strokeRect(x + .5, y + .5, lw - 1, 45);
            ctx.strokeStyle = '#8ff8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, y); ctx.lineTo(x + 10, y); ctx.moveTo(x + lw - 10, y + 46); ctx.lineTo(x + lw, y + 46); ctx.lineTo(x + lw, y + 36); ctx.stroke();
            ctx.textAlign = 'left'; ctx.fillStyle = '#eaffff'; ctx.font = '700 12.5px Inter,sans-serif'; ctx.fillText(o.f.n.toUpperCase(), x + 12, y + 19);
            ctx.fillStyle = '#7fdcea'; ctx.font = '500 11px Inter,sans-serif'; ctx.fillText(o.f.cnt + (o.f.cnt === 1 ? ' project' : ' projects') + ' · ₹' + F(o.f.sa) + ' Cr', x + 12, y + 36);
            labs.push({ f: o.f, x: x, y: y, w: lw, h: 46 });
          });
        });
      }

      // scan lines and a slow refresh band
      ctx.fillStyle = 'rgba(0,0,0,.16)'; for (var yy = 0; yy < H; yy += 3) ctx.fillRect(0, yy, W, 1);
      if (!still) { var by = (T / 14) % (H + 160) - 80, band = ctx.createLinearGradient(0, by - 60, 0, by + 4); band.addColorStop(0, 'rgba(120,240,255,0)'); band.addColorStop(1, 'rgba(120,240,255,.09)'); ctx.fillStyle = band; ctx.fillRect(0, by - 60, W, 64); }

      // name of the orb under the pointer
      if (orbHit) {
        var o2 = orbs.filter(function (o) { return o.p.id === orbHit; })[0];
        if (o2) {
          ctx.font = '600 12px Inter,sans-serif';
          var name = o2.p.t.length > 62 ? o2.p.t.slice(0, 61) + '…' : o2.p.t, tw = Math.min(W - 16, Math.max(ctx.measureText(name).width, 120) + 22);
          var tx = Math.max(8, Math.min(W - tw - 8, o2.x + 14)), ty = Math.max(8, o2.y - 52);
          ctx.fillStyle = 'rgba(3,24,32,.94)'; ctx.fillRect(tx, ty, tw, 40); ctx.strokeStyle = '#8ff8ff'; ctx.lineWidth = 1; ctx.strokeRect(tx + .5, ty + .5, tw - 1, 39);
          ctx.textAlign = 'left'; ctx.fillStyle = '#eaffff'; ctx.fillText(name, tx + 11, ty + 17); ctx.font = '500 11px Inter,sans-serif'; ctx.fillStyle = '#ffd58a'; ctx.fillText('₹' + o2.sa.toFixed(2) + ' Cr in ' + sel.n, tx + 11, ty + 32);
        }
      }
    }

    function select(f) {
      sel = f; orbHit = null; hov = null;
      Array.prototype.forEach.call(chips.children, function (c) { c.classList.toggle('on', !!f && c.getAttribute('data-n') === f.n); });
      if (!f) { to.x = home.x; to.y = home.y; to.z = 1; panel.hidden = true; }
      else {
        to.x = f.g.x; to.y = f.g.y; to.z = Math.max(1.7, Math.min(3, 250 / Math.max(f.g.w, f.g.h)));
        panel.innerHTML = '<button type="button" class="hx" aria-label="Back to the full map">×</button><small>District</small><h3>' + E(f.n) + '</h3><div class="hk">' +
          [['Projects', f.cnt], ['Physical progress', f.ph.toFixed(1) + '%'], ['Sanctioned', '₹' + F(f.sa) + ' Cr'], ['Released', '₹' + F(f.re) + ' Cr'], ['Utilized', '₹' + F(f.ex) + ' Cr'], ['Financial progress', (f.sa > 0 ? f.ex / f.sa * 100 : 0).toFixed(1) + '%']].map(function (k) { return '<div><span>' + k[0] + '</span><b>' + k[1] + '</b></div>'; }).join('') +
          '</div><button type="button" class="ho">Open full details ▸</button><p>Each orb is a project. Point at one for its name.</p>';
        panel.hidden = false;
        panel.querySelector('.hx').onclick = function () { select(null); };
        panel.querySelector('.ho').onclick = function () { openPop(f.n, P); };
      }
      if (paused) snap();
    }
    function step() { cam.x += (to.x - cam.x) * .08; cam.y += (to.y - cam.y) * .08; cam.z += (to.z - cam.z) * .08; cam.yaw += (to.yaw + (sel || drag ? 0 : Math.sin(T / 5200) * .09) - cam.yaw) * .08; cam.pitch += (to.pitch - cam.pitch) * .08; }
    function snap() { cam.x = to.x; cam.y = to.y; cam.z = to.z; cam.yaw = to.yaw; cam.pitch = to.pitch; draw(); }

    // pointer, wheel and buttons
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function hitAt(m) {
      var i, o;
      for (i = 0; i < orbs.length; i++) if (Math.hypot(orbs[i].x - m[0], orbs[i].y - m[1]) <= orbs[i].r) return { orb: orbs[i] };
      for (i = 0; i < labs.length; i++) { o = labs[i]; if (m[0] >= o.x && m[0] <= o.x + o.w && m[1] >= o.y && m[1] <= o.y + o.h) return { f: o.f }; }
      for (i = tops.length - 1; i >= 0; i--) if (inPoly(m[0], m[1], tops[i].poly)) return { f: tops[i].f };
      return null;
    }
    var pointers = {};
    cv.addEventListener('pointerdown', function (e) {
      pointers[e.pointerId] = pos(e); var k = Object.keys(pointers);
      if (k.length === 2) pinch = { d: Math.hypot(pointers[k[0]][0] - pointers[k[1]][0], pointers[k[0]][1] - pointers[k[1]][1]), z: to.z };
      drag = { m: pos(e), yaw: to.yaw, pitch: to.pitch, moved: false }; if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', function (e) {
      mouse = pos(e); if (pointers[e.pointerId]) pointers[e.pointerId] = mouse;
      var k = Object.keys(pointers);
      if (pinch && k.length === 2) { to.z = Math.max(.7, Math.min(4.5, pinch.z * Math.hypot(pointers[k[0]][0] - pointers[k[1]][0], pointers[k[0]][1] - pointers[k[1]][1]) / pinch.d)); if (drag) drag.moved = true; if (paused) snap(); return; }
      if (drag) {
        var dx = mouse[0] - drag.m[0], dy = mouse[1] - drag.m[1];
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        if (drag.moved) { to.yaw = drag.yaw + dx * .006; if (e.pointerType !== 'touch') to.pitch = Math.max(.35, Math.min(1.45, drag.pitch + dy * .005)); if (paused) snap(); return; }
      }
      var h = hitAt(mouse); orbHit = h && h.orb ? h.orb.p.id : null; hov = h && h.f ? h.f : null; cv.style.cursor = h ? 'pointer' : 'grab'; if (paused) draw();
    });
    function end(e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch = null; }
    cv.addEventListener('pointerup', function (e) {
      var was = drag && drag.moved; drag = null; end(e); if (was) return;
      var h = hitAt(pos(e));
      if (h && h.orb) openPop(sel.n, P); else if (h && h.f) select(h.f); else if (sel) select(null);
    });
    cv.addEventListener('pointercancel', function (e) { drag = null; end(e); });
    cv.addEventListener('pointerleave', function () { hov = null; orbHit = null; });
    // the wheel zooms the map; once fully zoomed out, scrolling down moves the page again
    cv.addEventListener('wheel', function (e) {
      if (e.deltaY > 0 && to.z <= .71) return;
      e.preventDefault(); to.z = Math.max(.7, Math.min(4.5, to.z * (e.deltaY < 0 ? 1.13 : 1 / 1.13))); if (paused) snap();
    }, { passive: false });
    $('#zi').onclick = function () { to.z = Math.min(4.5, to.z * 1.3); if (paused) snap(); };
    $('#zo').onclick = function () { to.z = Math.max(.7, to.z / 1.3); if (paused) snap(); };
    $('#zr').onclick = function () { to.yaw = -.1; to.pitch = .92; select(null); if (paused) snap(); };
    var pb = $('#zp');
    function label() { pb.textContent = paused ? '▶' : '❚❚'; pb.title = paused ? 'Play movement' : 'Pause movement'; }
    pb.onclick = function () { paused = !paused; label(); }; label();
    Array.prototype.forEach.call(chips.children, function (c) {
      var f = found.filter(function (x) { return x.n === c.getAttribute('data-n'); })[0];
      c.onclick = function () { select(sel === f ? null : f); };
    });

    size(); born = performance.now(); T = born; if (still) draw();
    var seenNow = true, last = performance.now(), width = box.clientWidth;
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { seenNow = en[0].isIntersecting; }).observe(cv);
    (function loop(now) {
      if (!cv.isConnected) return;
      requestAnimationFrame(loop);
      var dt = now ? Math.min(60, Math.max(0, now - last)) : 16; last = now || last;
      if (box.clientWidth !== width && box.clientWidth) { width = box.clientWidth; size(); if (paused) draw(); }
      if (!seenNow) return;
      if (paused) { if (!still && T - born < 2200) { T += dt; draw(); } return; }
      T += dt; step(); draw();
    })();
  }

  function side(P) {
    var ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
    var rows = (RAW.districtFinancials || []).filter(function (r) { return ids[r['Project ID']]; });
    var ds = D.dist.slice().sort(function (a, b) { return tot(b) - tot(a); });
    function tot(d) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r['Sanctioned'] || 0); }, 0); }
    function by(d, key) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r[key] || 0); }, 0); }
    var prof = RAW.districtProfile || [];
    $('#dr1').innerHTML = box('', 'Funds by district', 'Sanctioned, released and utilized (₹ Cr) · a project counts in every district it covers', 'd1');
    $('#dr2').innerHTML = prof.length ? box('', 'Villages and blocks covered', 'Per district', 'd2') : '';
    $('#dr3').innerHTML = prof.length ? box('', 'Population covered', 'Persons per district', 'd3') : '';
    mk('d1', 'bar', { labels: ds, datasets: [['Sanctioned', 'Sanctioned', PAL[0]], ['Released', 'Released', PAL[1]], ['Utilized', 'Utilized', PAL[2]]].map(function (a) { return { label: a[0], backgroundColor: a[2], borderRadius: 3, data: ds.map(function (d) { return by(d, a[1]); }) }; }) },
      { plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { grid: { display: false } }, y: { ticks: { callback: function (v) { return F(v); } } } } });
    if (prof.length) {
      var pl = prof.map(function (r) { return canon(r['District']); });
      mk('d2', 'bar', { labels: pl, datasets: [{ type: 'bar', label: 'Blocks', data: prof.map(function (r) { return +r['Blocks'] || 0; }), backgroundColor: PAL[0], yAxisID: 'y' }, { type: 'line', label: 'Villages', data: prof.map(function (r) { return +r['Villages'] || 0; }), borderColor: PAL[3], backgroundColor: PAL[3], yAxisID: 'y1', tension: 0 }] }, { plugins: { legend: { position: 'bottom' } }, scales: { y: { position: 'left' }, y1: { position: 'right', grid: { drawOnChartArea: false } } } });
      mk('d3', 'bar', { labels: pl, datasets: [{ label: 'Population', data: prof.map(function (r) { return +r['Population'] || 0; }), backgroundColor: PAL[1], borderRadius: 3 }] }, { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: function (v) { return (v / 100000).toFixed(0) + 'L'; } } } } });
    }
  }

  // District x sector heatmap: sanctioned amount (Rs Cr) of each district and sector, darker means more funding.
  function heat(P) {
    var h = $('#dh'); if (!h) return;
    var byId = {}; P.forEach(function (p) { byId[p.id] = p; });
    var cell = {}, dt = {}, st = {}, mx = 0;
    (RAW.districtFinancials || []).forEach(function (r) {
      var p = byId[r['Project ID']]; if (!p) return;
      var dn = D.dist.filter(function (x) { return same(x, canon(r['District'])); })[0]; if (!dn) return;
      var s = p.s || 'Other', v = +r['Sanctioned'] || 0, key = dn + '|' + s;
      cell[key] = (cell[key] || 0) + v; dt[dn] = (dt[dn] || 0) + v; st[s] = (st[s] || 0) + v;
      if (cell[key] > mx) mx = cell[key];
    });
    var rowsD = D.dist.filter(function (d) { return dt[d] > 0; }).sort(function (a, b) { return dt[b] - dt[a]; });
    var cols = Object.keys(st).filter(function (s) { return st[s] > 0; }).sort(function (a, b) { return a.localeCompare(b); });
    var top = '<h2>District × sector heatmap</h2><div class="sub2">Sanctioned ₹ Cr · darker = more funding · a project counts in every district it covers</div>';
    if (!rowsD.length || !cols.length) { h.innerHTML = top + '<div class="sub2">No district funds match the current filters.</div>'; return; }
    function fmt(v) { var r = Math.round(v); return r === 0 ? '<1' : r.toLocaleString('en-IN'); }
    var head = '<tr><th></th>' + cols.map(function (c) { return '<th>' + E(c) + '</th>'; }).join('') + '<th class="tt">Total</th></tr>';
    var body = rowsD.map(function (d) {
      return '<tr><td class="dn">' + E(d) + '</td>' + cols.map(function (c) {
        var v = cell[d + '|' + c] || 0;
        if (!(v > 0)) return '<td class="e">–</td>';
        var a = 0.12 + 0.88 * (v / mx);
        return '<td style="background:rgba(42,157,143,' + a.toFixed(2) + ');color:' + (a > 0.55 ? '#fff' : 'var(--ink)') + '" title="' + E(d + ' · ' + c + ' · ₹' + v.toFixed(2) + ' Cr') + '">' + fmt(v) + '</td>';
      }).join('') + '<td class="tt">' + fmt(dt[d]) + '</td></tr>';
    }).join('');
    h.innerHTML = top + '<div class="hmw"><table class="hmt"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }

  function openPop(n, P) {
    SEL = n; document.querySelectorAll('#dm path').forEach(function (p) { p.classList.toggle('sel', p.getAttribute('data-hit') === n); });
    var L = inD(P, n), secs = uniq(L.map(function (p) { return p.s; })), f = 'All';
    // Financial figures come from the district financial rows (copied from the MIS District Financial module), never from project totals.
    var inL = {}, DM = {};
    L.forEach(function (p) { inL[p.id] = 1; });
    (RAW.districtFinancials || []).forEach(function (r) {
      var pid = r['Project ID']; if (!inL[pid] || !same(canon(r['District']), n)) return;
      DM[pid] = DM[pid] || { sa: 0, re: 0, ex: 0 }; DM[pid].sa += +r['Sanctioned'] || 0; DM[pid].re += +r['Released'] || 0; DM[pid].ex += +r['Utilized'] || 0;
    });
    var o = document.createElement('div'); o.id = 'ov2';
    function bar(v, c) { return '<div class="pbar"><u style="width:' + Math.min(100, v) + '%;background:' + c + '"></u></div>'; }
    o.innerHTML = '<div id="md"><div id="mh"><button class="x2" aria-label="Close">✕</button><h3>' + E(n) + '</h3><small>OMBADC District · Odisha</small>' +
      '<div id="mt"></div></div>' +
      '<div id="mbody"><div class="sf" id="sf"></div><div id="pl"></div></div></div>';
    document.body.appendChild(o);
    function close() { o.remove(); SEL = ''; document.querySelectorAll('#dm path').forEach(function (p) { p.classList.remove('sel'); }); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    o.onclick = function (e) { if (e.target === o) close(); }; o.querySelector('.x2').onclick = close;
    function list() {
      $('#sf').innerHTML = ['All'].concat(secs).map(function (s) { return '<button class="' + (s === f ? 'on' : '') + '" data-s="' + E(s) + '">' + E(s) + '</button>'; }).join('');
      var l = L.filter(function (p) { return f === 'All' || p.s === f; });
      // header figures follow the sector button chosen
      var t = { sa: 0, re: 0, ex: 0 };
      l.forEach(function (p) { var d = DM[p.id]; if (d) { t.sa += d.sa; t.re += d.re; t.ex += d.ex; } });
      var ph = l.length ? sum(l, 'ph') / l.length : 0, fp = t.sa > 0 ? t.ex / t.sa * 100 : 0;
      $('#mt').innerHTML = '<div class="mk"><div class="k1"><b>' + l.length + '</b><span>Total projects undertaken</span></div><div class="k2"><b>' + ph.toFixed(1) + '%</b><span>Avg physical progress</span></div><div class="k3"><b>' + fp.toFixed(1) + '%</b><span>Financial progress</span></div></div>' + amounts(t) +
        '<div class="mb" style="margin-top:10px"><div>Physical progress <b>' + ph.toFixed(1) + '%</b>' + bar(ph, '#8ab17d') + '</div><div>Financial progress <b>' + fp.toFixed(1) + '%</b>' + bar(fp, '#e9b44c') + '</div></div>';
      $('#pl').innerHTML = l.map(function (p, i) {
        var r = RB[p.id] || {}, ba = r['Board Approval Date'] || '', st = r['Start Date'] || '', cc = r['Current Completion'] || '', col = PAL[(secs.indexOf(p.s) + 1) % PAL.length], dm = DM[p.id], hasF = !!(dm && dm.sa > 0), sp = hasF ? dm.ex / dm.sa * 100 : 0;
        var m = [];
        if (ba) m.push(['Board approval', ba]);
        if (st || cc) m.push(['Execution period', (st || '—') + ' to ' + (cc || '—')]);
        if (p.dp) m.push(['Line department', p.dp]);
        if (p.ag) m.push(['Executing agency', p.ag]);
        return '<div class="pc" style="border-left-color:' + col + '"><h4>#' + (i + 1) + ' · ' + E(p.t) + '</h4><span class="tg" style="background:' + col + '">' + E(p.s) + '</span><div class="pm">' +
          m.map(function (x) { return '<div>' + E(x[0]) + '<b>' + E(x[1]) + '</b></div>'; }).join('') + '</div>' + (dm ? amounts(dm) : '') + '<div class="pp"><span>Physical <b>' + p.ph.toFixed(0) + '%</b>' + bar(p.ph, '#8ab17d') + '</span>' + (hasF ? '<span>Financial <b>' + sp.toFixed(0) + '%</b>' + bar(sp, '#e9b44c') + '</span>' : '') + '</div></div>';
      }).join('') || '<div class="sub2">No projects match the current filters.</div>';
    }
    $('#sf').onclick = function (e) { var b = e.target.closest('button'); if (b) { f = b.getAttribute('data-s'); list(); } };
    list();
  }
})();
