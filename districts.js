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
      '.mk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 10px}.mk div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:10px 12px}.mk b{display:block;font-size:22px}.mk span{font-size:10px;color:#9fc3ea;text-transform:uppercase;letter-spacing:.07em}' +
      '.mb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mb div{background:rgba(255,255,255,.07);border-radius:6px;padding:8px 12px;font-size:11px;color:#c9dbf2}.mb b{float:right;color:#fff}.pbar{height:5px;background:rgba(128,140,170,.25);border-radius:3px;overflow:hidden;margin-top:5px}.pbar u{display:block;height:100%}' +
      '#mbody{overflow:auto;padding:14px 22px 22px}.sf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.sf button{border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:5px;padding:4px 11px;font-size:11px;cursor:pointer}.sf button.on{background:var(--navy);color:var(--card);border-color:var(--navy)}' +
      '.pc{border:1px solid var(--line);border-left:3px solid var(--navy);border-radius:7px;padding:11px 14px;margin-bottom:9px}.pc h4{margin:0 0 5px;font-size:13px;font-weight:600}.tg{display:inline-block;color:#fff;font-size:9px;font-weight:700;border-radius:3px;padding:2px 8px;text-transform:uppercase;letter-spacing:.04em}' +
      '.pm{display:grid;grid-template-columns:1fr 1fr;gap:3px 14px;margin:8px 0;font-size:11px;color:var(--mut)}.pm b{display:block;color:var(--ink);font-weight:600}.pp{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:10.5px;color:var(--mut)}.pp span b{float:right;color:var(--ink)}@media(max-width:700px){.mk,.mb,.pm,.pp{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }

  function load() {
    if (RAW) return Promise.resolve();
    return Promise.all([fetch(C.dataUrl).then(function (r) { return r.json(); }), fetch('map.svg').then(function (r) { return r.text(); })]).then(function (a) {
      RAW = a[0]; SVG = a[1]; RB = {};
      (RAW.projects || []).forEach(function (p) { RB[p['Project ID']] = p; });
    });
  }

  function inD(P, n) { return P.filter(function (p) { return p.ds.some(function (d) { return same(d, n); }); }); }
  function spend(p) { return pc(p.ex, p.sa); }

  V.di = function (P) {
    css();
    $('#v').innerHTML = '<div class="grid"><div class="card" style="grid-column:span 7"><div class="mh"><h2>Project districts — Odisha</h2><span class="hint">Click · Scroll to zoom · Drag to pan</span><button class="zb" id="zi" title="Zoom in">+</button><button class="zb" id="zr" title="Reset">⊙</button><button class="zb" id="zo" title="Zoom out">−</button></div>' +
      '<div class="dm" id="dm">Loading map…</div><div class="lg"><span><i style="background:' + OM + '"></i>OMBADC districts</span><span><i style="background:#d3d9e5"></i>Other districts</span><span><i style="background:' + AMB + '"></i>Selected</span></div></div>' +
      '<div style="grid-column:span 5;display:flex;flex-direction:column;gap:14px" id="dr"></div></div>';
    load().then(function () { map(P); side(P); }).catch(function () { $('#dm').textContent = 'Map unavailable. Please try again later.'; });
  };

  function map(P) {
    var box = $('#dm'); if (!box) return;
    box.innerHTML = SVG;
    var svg = box.querySelector('svg'), g = svg.querySelector('#districts'), ns = 'http://www.w3.org/2000/svg';
    var k = 1, tx = 0, ty = 0, drag = null, moved = false;
    g.querySelectorAll('path').forEach(function (p) {
      var nm = p.getAttribute('data-name'), hit = D.dist.filter(function (d) { return same(d, nm); })[0];
      if (!hit) return;
      p.classList.add('on'); p.setAttribute('data-hit', hit);
      p.addEventListener('click', function () { if (!moved) openPop(hit, P); });
      var b = p.getBBox(), n = inD(P, hit).length;
      [[hit, -2, ''], [n + (n === 1 ? ' project' : ' projects'), 6, 'c']].forEach(function (l) {
        var t = document.createElementNS(ns, 'text'); t.setAttribute('x', b.x + b.width / 2); t.setAttribute('y', b.y + b.height / 2 + l[1]);
        if (l[2]) t.setAttribute('class', l[2]); t.textContent = l[0]; g.appendChild(t);
      });
    });
    function ap() { g.setAttribute('transform', 'translate(' + tx + ',' + ty + ') scale(' + k + ')'); }
    function clamp() { tx = Math.min(0, Math.max(700 * (1 - k), tx)); ty = Math.min(0, Math.max(600 * (1 - k), ty)); }
    function zoom(f, cx, cy) { var nk = Math.min(8, Math.max(1, k * f)); tx = cx - (cx - tx) * (nk / k); ty = cy - (cy - ty) * (nk / k); k = nk; clamp(); ap(); }
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) / r.width * 700, (e.clientY - r.top) / r.height * 600); }, { passive: false });
    svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; moved = false; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return; var r = svg.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      if (moved && k > 1) { tx += dx * 700 / r.width; ty += dy * 600 / r.height; clamp(); ap(); }
      drag.x = e.clientX; drag.y = e.clientY;
    });
    window.addEventListener('pointerup', function () { drag = null; setTimeout(function () { moved = false; }, 0); });
    $('#zi').onclick = function () { zoom(1.4, 350, 300); }; $('#zo').onclick = function () { zoom(1 / 1.4, 350, 300); };
    $('#zr').onclick = function () { k = 1; tx = 0; ty = 0; ap(); };
  }

  function side(P) {
    var ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
    var rows = (RAW.districtFinancials || []).filter(function (r) { return ids[r['Project ID']]; });
    var ds = D.dist.slice().sort(function (a, b) { return tot(b) - tot(a); });
    function tot(d) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r['Sanctioned'] || 0); }, 0); }
    function by(d, key) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r[key] || 0); }, 0); }
    var h = box('', 'Funds by district', 'Sanctioned, released and utilized (₹ Cr) · a project counts in every district it covers', 'd1');
    var prof = RAW.districtProfile || [];
    if (prof.length) h += box('', 'Villages and blocks covered', 'Per district', 'd2') + box('', 'Population covered', 'Persons per district', 'd3');
    $('#dr').innerHTML = h;
    mk('d1', 'bar', { labels: ds, datasets: [['Sanctioned', 'Sanctioned', PAL[0]], ['Released', 'Released', PAL[1]], ['Utilized', 'Utilized', PAL[2]]].map(function (a) { return { label: a[0], backgroundColor: a[2], borderRadius: 3, data: ds.map(function (d) { return by(d, a[1]); }) }; }) },
      { plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { grid: { display: false } }, y: { ticks: { callback: function (v) { return F(v); } } } } });
    if (prof.length) {
      var pl = prof.map(function (r) { return canon(r['District']); });
      mk('d2', 'bar', { labels: pl, datasets: [{ type: 'bar', label: 'Blocks', data: prof.map(function (r) { return +r['Blocks'] || 0; }), backgroundColor: PAL[0], yAxisID: 'y' }, { type: 'line', label: 'Villages', data: prof.map(function (r) { return +r['Villages'] || 0; }), borderColor: PAL[3], backgroundColor: PAL[3], yAxisID: 'y1', tension: 0 }] }, { plugins: { legend: { position: 'bottom' } }, scales: { y: { position: 'left' }, y1: { position: 'right', grid: { drawOnChartArea: false } } } });
      mk('d3', 'bar', { labels: pl, datasets: [{ label: 'Population', data: prof.map(function (r) { return +r['Population'] || 0; }), backgroundColor: PAL[1], borderRadius: 3 }] }, { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: function (v) { return (v / 100000).toFixed(0) + 'L'; } } } } });
    }
  }

  function openPop(n, P) {
    SEL = n; document.querySelectorAll('#dm path').forEach(function (p) { p.classList.toggle('sel', p.getAttribute('data-hit') === n); });
    var L = inD(P, n), secs = uniq(L.map(function (p) { return p.s; })), f = 'All';
    var ph = L.length ? sum(L, 'ph') / L.length : 0, fp = L.length ? L.reduce(function (x, p) { return x + spend(p); }, 0) / L.length : 0;
    var o = document.createElement('div'); o.id = 'ov2';
    function bar(v, c) { return '<div class="pbar"><u style="width:' + Math.min(100, v) + '%;background:' + c + '"></u></div>'; }
    o.innerHTML = '<div id="md"><div id="mh"><button class="x2" aria-label="Close">✕</button><h3>' + E(n) + '</h3><small>OMBADC District · Odisha</small>' +
      '<div class="mk"><div><b>' + L.length + '</b><span>Total projects undertaken</span></div><div><b>' + ph.toFixed(1) + '%</b><span>Avg physical progress</span></div><div><b>' + fp.toFixed(1) + '%</b><span>Avg financial progress</span></div></div>' +
      '<div class="mb"><div>Physical progress <b>' + ph.toFixed(1) + '%</b>' + bar(ph, '#8ab17d') + '</div><div>Financial progress <b>' + fp.toFixed(1) + '%</b>' + bar(fp, '#5aa9e6') + '</div></div></div>' +
      '<div id="mbody"><div class="sf" id="sf"></div><div id="pl"></div></div></div>';
    document.body.appendChild(o);
    function close() { o.remove(); SEL = ''; document.querySelectorAll('#dm path').forEach(function (p) { p.classList.remove('sel'); }); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    o.onclick = function (e) { if (e.target === o) close(); }; o.querySelector('.x2').onclick = close;
    function list() {
      $('#sf').innerHTML = ['All'].concat(secs).map(function (s) { return '<button class="' + (s === f ? 'on' : '') + '" data-s="' + E(s) + '">' + E(s) + '</button>'; }).join('');
      var l = L.filter(function (p) { return f === 'All' || p.s === f; });
      $('#pl').innerHTML = l.map(function (p, i) {
        var r = RB[p.id] || {}, ba = r['Board Approval Date'] || '', st = r['Start Date'] || '', cc = r['Current Completion'] || '', col = PAL[(secs.indexOf(p.s) + 1) % PAL.length], sp = spend(p);
        var m = [];
        if (ba) m.push(['Board approval', ba]);
        if (st || cc) m.push(['Execution period', (st || '—') + ' to ' + (cc || '—')]);
        if (p.dp) m.push(['Line department', p.dp]);
        if (p.ag) m.push(['Executing agency', p.ag]);
        return '<div class="pc" style="border-left-color:' + col + '"><h4>#' + (i + 1) + ' · ' + E(p.t) + '</h4><span class="tg" style="background:' + col + '">' + E(p.s) + '</span><div class="pm">' +
          m.map(function (x) { return '<div>' + E(x[0]) + '<b>' + E(x[1]) + '</b></div>'; }).join('') + '</div><div class="pp"><span>Physical <b>' + p.ph.toFixed(0) + '%</b>' + bar(p.ph, '#8ab17d') + '</span><span>Financial <b>' + sp.toFixed(0) + '%</b>' + bar(sp, '#5aa9e6') + '</span></div></div>';
      }).join('') || '<div class="sub2">No projects match the current filters.</div>';
    }
    $('#sf').onclick = function (e) { var b = e.target.closest('button'); if (b) { f = b.getAttribute('data-s'); list(); } };
    list();
  }
})();
