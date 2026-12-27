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
    s.textContent += '.dm{background:radial-gradient(ellipse at 50% 55%,rgba(42,157,143,.16),rgba(90,169,230,.05) 60%,transparent 80%),linear-gradient(rgba(39,64,107,.06) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,rgba(39,64,107,.06) 1px,transparent 1px) 0 0/32px 32px;border:1px solid var(--line);border-radius:12px}.dm svg{max-height:680px;cursor:default}' +
      '.dm path.base{fill:#e3e8f2;stroke:#fff;stroke-width:.9;vector-effect:non-scaling-stroke}.dm .d3{cursor:pointer}.dm path.wall{fill:#1b4f5e;stroke:#1b4f5e;stroke-width:.5;vector-effect:non-scaling-stroke}.dm path.top{stroke:#d9fff6;stroke-width:1.3;vector-effect:non-scaling-stroke}.dm .d3.hov path.top{filter:brightness(1.18)}.dm path.top.sel{fill:' + AMB + ' !important}' +
      '.dm .lab{cursor:pointer;outline:none}.dm .box{fill:var(--card);stroke:var(--line)}.dm .lab.hov .box,.dm .lab:focus-visible .box{stroke:#2a9d8f;stroke-width:2.5}.dm .lead{fill:none;stroke:#2a9d8f;stroke-width:1.4;stroke-dasharray:2 6;stroke-linecap:round;animation:dflow 1.4s linear infinite}@keyframes dflow{to{stroke-dashoffset:-16}}.dm .dot{fill:#e9b44c;stroke:#fff;stroke-width:1.5}' +
      '.dm text.ln{font:700 14px Inter,sans-serif;fill:var(--ink);stroke:none;text-anchor:start;pointer-events:none}.dm text.ls{font:500 11.5px Inter,sans-serif;fill:var(--mut);stroke:none;text-anchor:start;pointer-events:none}' +
      '.dchips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.dchips button{display:flex;gap:8px;align-items:baseline;font:inherit;font-size:12.5px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:6px 13px;cursor:pointer}.dchips button:hover{border-color:#2a9d8f}.dchips span{font-size:11px;color:var(--mut)}@media(prefers-reduced-motion:reduce){.dm .lead{animation:none}}';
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
    $('#v').innerHTML = '<div class="grid"><div class="card dx12"><div class="mh"><h2>Project districts — Odisha</h2><span class="hint">Click a district · + − or Ctrl + scroll to zoom</span><button class="zb" id="zi" title="Zoom in">+</button><button class="zb" id="zr" title="Reset">⊙</button><button class="zb" id="zo" title="Zoom out">−</button></div>' +
      '<div class="dm" id="dm">Loading map…</div><div class="dchips" id="dchips"></div><div class="lg"><span>Raised areas are OMBADC districts. Taller and darker means more sanctioned amount.</span></div></div>' +
      '<div class="dx12 dfx" id="dr1"></div><div class="card dx12" id="dh"></div><div class="dx6 dfx" id="dr2"></div><div class="dx6 dfx" id="dr3"></div></div>';
    load().then(function () { map(P); side(P); heat(P); }).catch(function () { $('#dm').textContent = 'Map unavailable. Please try again later.'; });
  };

  // raised 3D map: project districts stand up from the Odisha map; taller means more sanctioned amount
  function map(P) {
    var box = $('#dm'); if (!box) return;
    box.innerHTML = SVG;
    var NS = 'http://www.w3.org/2000/svg', TL = .8, svg = box.querySelector('svg'), g = svg.querySelector('#districts');
    var narrow = box.clientWidth < 700, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function el(tag, a, text) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; return e; }
    var rows = RAW.districtFinancials || [], ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
    var found = [], seen = {};
    g.querySelectorAll('path').forEach(function (p) {
      var nm = p.getAttribute('data-name'), hit = D.dist.filter(function (d) { return same(d, nm); })[0];
      p.removeAttribute('style'); p.removeAttribute('fill'); p.setAttribute('class', 'base');
      if (!hit || seen[hit]) return; seen[hit] = 1;
      var cnt = inD(P, hit).length; if (!cnt) return;
      var sa = rows.filter(function (r) { return ids[r['Project ID']] && same(canon(r['District']), hit); }).reduce(function (x, r) { return x + (+r['Sanctioned'] || 0); }, 0);
      var bb = p.getBBox();
      found.push({ n: hit, p: p, cnt: cnt, sa: sa, x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, bottom: bb.y + bb.height });
    });
    var all = g.getBBox(), mx = Math.max.apply(null, found.map(function (f) { return f.sa; }).concat([1]));
    var side = narrow ? 4 : 215, vx = all.x - side, vy = all.y * TL - 48, vw = all.width + side * 2, vh = all.height * TL + 62;
    svg.setAttribute('viewBox', vx + ' ' + vy + ' ' + vw + ' ' + vh);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.removeAttribute('width'); svg.removeAttribute('height');
    var world = el('g', {}), tilt = el('g', { transform: 'scale(1,' + TL + ')' });
    svg.appendChild(world); world.appendChild(tilt); tilt.appendChild(g);

    // back districts are drawn first so the front ones stand over them
    found.sort(function (a, b) { return a.bottom - b.bottom; }).forEach(function (f) {
      var share = Math.sqrt(f.sa / mx), d = f.p.getAttribute('d'), tf = f.p.getAttribute('transform') || '';
      f.h = 12 + 30 * share; f.lift = 0;
      var grp = el('g', { 'class': 'd3' });
      f.layers = [];
      for (var i = 0; i < 12; i++) { var side3 = el('path', { d: d, transform: tf, 'class': 'wall' }); var w = el('g', {}); w.appendChild(side3); grp.appendChild(w); f.layers.push(w); }
      var top = el('path', { d: d, transform: tf, 'class': 'top', 'data-hit': f.n });
      top.style.fill = 'rgb(' + [42, 157, 143].map(function (c, i) { return Math.round(c + ([39, 64, 107][i] - c) * share); }).join(',') + ')';
      f.top = el('g', {}); f.top.appendChild(top); grp.appendChild(f.top);
      grp.appendChild(el('title', {}, f.n + ' · ' + f.cnt + ' projects · ₹' + F(f.sa) + ' Cr'));
      f.grp = grp; tilt.appendChild(grp);
      f.p.style.display = 'none';
    });
    function place(f, k) {
      var h = (f.h + f.lift) * k / TL;
      f.layers.forEach(function (w, i) { w.setAttribute('transform', 'translate(0,' + (-h * i / 12) + ')'); });
      f.top.setAttribute('transform', 'translate(0,' + (-h) + ')');
    }

    // floating labels in two columns (wide screens); buttons under the map on every screen
    if (!narrow) {
      var labs = el('g', {}); world.appendChild(labs);
      var order = found.slice().sort(function (a, b) { return a.x - b.x; }), half = Math.ceil(order.length / 2);
      [order.slice(0, half), order.slice(half)].forEach(function (colm, ci) {
        colm.sort(function (a, b) { return a.y - b.y; });
        var lw = 176, lx = ci ? vx + vw - lw - 6 : vx + 6, last = vy + 6 - 56;
        colm.forEach(function (f, j) {
          var ly = Math.max(last + 56, Math.min(f.y * TL - 60, vy + vh - 56 * (colm.length - j))); last = ly;
          var ax = ci ? lx : lx + lw, ay = ly + 23, tx = f.x, ty = f.y * TL - f.h;
          var lab = el('g', { 'class': 'lab', tabindex: 0, role: 'button', 'aria-label': f.n });
          lab.appendChild(el('path', { 'class': 'lead', d: 'M' + ax + ' ' + ay + 'Q' + (ax + tx) / 2 + ' ' + ay + ' ' + tx + ' ' + ty }));
          lab.appendChild(el('circle', { cx: tx, cy: ty, r: 4, 'class': 'dot' }));
          lab.appendChild(el('rect', { x: lx, y: ly, width: lw, height: 46, rx: 10, 'class': 'box' }));
          lab.appendChild(el('text', { x: lx + 12, y: ly + 20, 'class': 'ln' }, f.n));
          lab.appendChild(el('text', { x: lx + 12, y: ly + 36, 'class': 'ls' }, f.cnt + (f.cnt === 1 ? ' project' : ' projects') + ' · ₹' + F(f.sa) + ' Cr'));
          labs.appendChild(lab); f.lab = lab;
        });
      });
    }
    var chips = $('#dchips');
    chips.innerHTML = found.slice().sort(function (a, b) { return b.sa - a.sa; }).map(function (f) { return '<button type="button" data-n="' + E(f.n) + '"><b>' + E(f.n) + '</b><span>' + f.cnt + ' · ₹' + F(f.sa) + ' Cr</span></button>'; }).join('');

    var moved = false;
    function hover(f, on) { f.lift = on ? 9 : 0; place(f, 1); f.grp.classList.toggle('hov', on); if (f.lab) f.lab.classList.toggle('hov', on); }
    found.forEach(function (f) {
      var chip = [].filter.call(chips.children, function (c) { return c.getAttribute('data-n') === f.n; })[0];
      [f.grp, f.lab, chip].filter(Boolean).forEach(function (t) {
        t.addEventListener('mouseenter', function () { hover(f, true); });
        t.addEventListener('mouseleave', function () { hover(f, false); });
        t.addEventListener('click', function () { if (!moved) openPop(f.n, P); });
        t.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && t.tagName !== 'BUTTON') { e.preventDefault(); openPop(f.n, P); } });
      });
    });

    // rise from the map once
    if (still) found.forEach(function (f) { place(f, 1); });
    else {
      found.forEach(function (f) { place(f, 0); });
      var t0 = null;
      requestAnimationFrame(function step(t) {
        if (!svg.isConnected) return;
        if (t0 === null) t0 = t;
        var all1 = true;
        found.forEach(function (f, i) { var k = Math.max(0, Math.min(1, (t - t0 - i * 90) / 800)); if (k < 1) all1 = false; place(f, 1 - Math.pow(1 - k, 3)); });
        if (!all1) requestAnimationFrame(step);
      });
    }

    // zoom with buttons or Ctrl + scroll (plain scroll still moves the page); drag only when zoomed
    var k = 1, px = 0, py = 0, drag = null;
    function ap() { world.setAttribute('transform', 'translate(' + px + ',' + py + ') scale(' + k + ')'); box.style.touchAction = k > 1 ? 'none' : 'pan-y'; svg.style.cursor = k > 1 ? 'grab' : 'default'; }
    function clamp() { px = Math.max(Math.min(px, vx * (1 - k)), (vx + vw) * (1 - k)); py = Math.max(Math.min(py, vy * (1 - k)), (vy + vh) * (1 - k)); }
    function pt(e) { var m = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(m); }
    function zoom(f, cx, cy) { var nk = Math.min(5, Math.max(1, k * f)); px = cx - (cx - px) * (nk / k); py = cy - (cy - py) * (nk / k); k = nk; clamp(); ap(); }
    svg.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); var q = pt(e); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, q.x, q.y); }, { passive: false });
    svg.addEventListener('pointerdown', function (e) { moved = false; if (k > 1) drag = pt(e); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var q = pt(e), dx = q.x - drag.x, dy = q.y - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; if (moved) { px += dx; py += dy; clamp(); ap(); drag = q; } });
    function up() { drag = null; setTimeout(function () { moved = false; }, 0); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointerleave', up);
    $('#zi').onclick = function () { zoom(1.35, vx + vw / 2, vy + vh * .35); }; $('#zo').onclick = function () { zoom(1 / 1.35, vx + vw / 2, vy + vh * .35); };
    $('#zr').onclick = function () { k = 1; px = 0; py = 0; ap(); };
    ap();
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
