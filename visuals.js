'use strict';
// Visuals tab. Loaded by app.js the first time the tab is opened.
// Order: gauge and waterfall, eight charts in two columns, treemap last. Every chart carries data labels.
// Start dates come from the live data link (day/month/year text); only the year is used.
(function () {
  var RAW = null, RB = {}, LOADING = false, LERR = false, LP = [], CFG = {}, REG = false, RSZ = false;
  var NAVY = '#27406b';
  var COL = { Ongoing: '#5aa9e6', Completed: '#2a9d8f', 'Not Started': '#8a94a8' };

  // ---------- helpers ----------
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sm(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function pct(a, b) { return b > 0 ? a / b * 100 : 0; }
  function n2(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fc(x) { x = num(x); return x >= 100 ? Math.round(x).toLocaleString('en-IN') : x.toLocaleString('en-IN', { maximumFractionDigits: 1 }); }
  function rs(x) { return '₹' + n2(x) + ' Cr'; }
  function sec(p) { return p.s || 'Other'; }
  function stc(s) { return COL[s] || '#8a94a8'; }
  function pal(i) { return (typeof PAL !== 'undefined' && PAL.length) ? PAL[i % PAL.length] : NAVY; }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 2) + '…' : s; }
  function yr(s) { var m = /(?:19|20)\d{2}/.exec(String(s || '')); return m ? +m[0] : 0; }
  function grp(list, fn) {
    var o = {}, ord = [];
    list.forEach(function (p) { var k = fn(p); if (!o[k]) { o[k] = []; ord.push(k); } o[k].push(p); });
    return ord.map(function (k) { return { k: k, l: o[k] }; });
  }
  function byFunds(a, b) { return sm(b.l, 'sa') - sm(a.l, 'sa'); }
  function yrow(p) { var r = RB[p.id] || {}; return yr(r['Start Date']); }
  function noteFor(n) { return n ? n + (n === 1 ? ' project' : ' projects') + ' without a start date ' + (n === 1 ? 'is' : 'are') + ' not shown' : ''; }
  function boxN(cls, title, sub, id, note) {
    var h = box(cls, title, sub, id);
    return note ? h.slice(0, -6) + '<div class="sub2" style="margin:8px 0 0">' + E(note) + '</div></div>' : h;
  }
  function nodata(cls, title, msg) { return '<div class="card ' + cls + '"><h2>' + E(title) + '</h2><div class="sub2">' + E(msg) + '</div></div>'; }
  function common(extra) {
    var o = { layout: { padding: { top: 20, right: 14 } }, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { ticks: { callback: function (v) { return F(v); } } } } };
    return Object.assign(o, extra || {});
  }

  // ---------- data labels (drawn by a small plugin of our own, only on charts listed in CFG) ----------
  var LBL = {
    id: 'xvl',
    afterDatasetsDraw: function (chart) {
      var cfg = CFG[chart.canvas && chart.canvas.id]; if (!cfg) return;
      var ctx = chart.ctx, ink = getComputedStyle(document.body).color, horiz = chart.options.indexAxis === 'y';
      ctx.save(); ctx.font = '600 10.5px Inter,Segoe UI,sans-serif'; ctx.textBaseline = 'middle';
      chart.data.datasets.forEach(function (ds, di) {
        if (!chart.isDatasetVisible(di)) return;
        chart.getDatasetMeta(di).data.forEach(function (el, i) {
          var raw = ds.data[i]; if (raw === null || raw === undefined) return;
          var t = cfg.fmt(raw, i, di, el); if (!t && t !== 0) return;
          var x, y;
          if (cfg.pos === 'center') { var c = el.getCenterPoint(); x = c.x; y = c.y; ctx.textAlign = 'center'; ctx.fillStyle = cfg.col ? cfg.col(di) : '#fff'; }
          else if (horiz) { x = el.x + 6; y = el.y; ctx.textAlign = 'left'; ctx.fillStyle = ink; }
          else { x = el.x; y = el.y - 10; ctx.textAlign = 'center'; ctx.fillStyle = ink; }
          ctx.fillText(String(t), x, y);
        });
      });
      ctx.restore();
    }
  };
  function reg() { if (!REG && typeof Chart !== 'undefined' && Chart.register) { Chart.register(LBL); REG = true; } }

  // ---------- styles ----------
  function css() {
    if (document.getElementById('vx-css')) return;
    var s = document.createElement('style'); s.id = 'vx-css';
    s.textContent = [
      '.vx5{grid-column:span 5}.vx6{grid-column:span 6}.vx7{grid-column:span 7}.vx12{grid-column:span 12}',
      '@media(max-width:900px){.vx5,.vx6,.vx7,.vx12{grid-column:span 12}}',
      '.vx-gs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.vx-gs div{border:1px solid var(--line);border-radius:8px;padding:8px 10px}',
      '.vx-gs span{display:block;font-size:10.5px;color:var(--mut);margin-bottom:2px}.vx-gs b{font-size:12.5px}',
      '.vx-tm{position:relative;width:100%;height:460px;border-radius:8px;overflow:hidden;background:rgba(128,140,170,.08)}',
      '.vx-tc{position:absolute;box-sizing:border-box;border:1.5px solid var(--card);padding:5px 7px;color:#fff;font-size:11px;line-height:1.25;overflow:hidden;text-shadow:0 1px 2px rgba(0,0,0,.45)}',
      '.vx-mx{width:100%;border-collapse:collapse;font-size:12.5px}.vx-mx th,.vx-mx td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right}.vx-mx th:first-child,.vx-mx td:first-child{text-align:left}.vx-mx tr[data-s]{cursor:pointer}.vx-mx tr[data-s]:hover{background:rgba(90,169,230,.12)}.vx-mx i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px}.vx-pb{display:inline-block;width:80px;height:5px;margin-right:8px;background:var(--line);border-radius:3px;vertical-align:middle}.vx-pb b{display:block;height:100%;background:#2a9d8f;border-radius:3px}' +
      '.vx-tc b{display:block;font-weight:600}.vx-tc span{opacity:.92}.vx-oth{background:#6b7590;cursor:pointer}.vx-b{margin-left:10px;border:1px solid var(--line);border-radius:7px;background:var(--card);color:var(--ink);padding:3px 10px;cursor:pointer;font:inherit}',
      '.vx-lg{display:flex;gap:16px;flex-wrap:wrap;font-size:11px;color:var(--mut);margin-top:10px}.vx-lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- loading ----------
  function load() {
    if (RAW || LERR || LOADING) return;
    LOADING = true;
    fetch(C.dataUrl).then(function (r) { return r.json(); }).then(function (a) {
      RAW = a; (a.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
      LOADING = false; if ($('#vxl')) draw();
    }).catch(function () { LOADING = false; LERR = true; if ($('#vxl')) draw(); });
  }

  // ---------- gauge ----------
  function gauge(u, r) {
    var v = pct(u, r), vv = Math.min(100, v);
    return '<svg viewBox="0 0 240 150" style="width:100%;max-width:340px;display:block;margin:6px auto 0" role="img" aria-label="Utilization of released ' + v.toFixed(1) + ' percent">' +
      '<path d="M 30 120 A 90 90 0 0 1 210 120" fill="none" stroke="rgba(128,140,170,.25)" stroke-width="20" pathLength="100"/>' +
      '<path d="M 30 120 A 90 90 0 0 1 210 120" fill="none" stroke="#2a9d8f" stroke-width="20" pathLength="100" stroke-dasharray="' + vv + ' 100"/>' +
      '<text x="120" y="108" text-anchor="middle" font-size="30" font-weight="700" fill="currentColor">' + v.toFixed(1) + '%</text>' +
      '<text x="30" y="144" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">0%</text><text x="210" y="144" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">100%</text></svg>';
  }

  // ---------- treemap (squarified, drawn with plain boxes) ----------
  function worst(row, side) {
    var s = row.reduce(function (a, x) { return a + x.a; }, 0), mx = Math.max.apply(null, row.map(function (x) { return x.a; })), mn = Math.min.apply(null, row.map(function (x) { return x.a; }));
    return Math.max(side * side * mx / (s * s), s * s / (side * side * mn));
  }
  function squarify(items, W, H) {
    var total = items.reduce(function (a, x) { return a + x.v; }, 0), out = [], rest, rect = { x: 0, y: 0, w: W, h: H };
    rest = items.map(function (x) { return { it: x, a: x.v / total * W * H }; });
    while (rest.length) {
      var side = Math.min(rect.w, rect.h), row = [], best = Infinity, i = 0;
      while (i < rest.length) {
        var cand = row.concat(rest[i]), w2 = worst(cand, side);
        if (row.length && w2 > best) break;
        row = cand; best = w2; i++;
      }
      rest = rest.slice(row.length);
      var sa = row.reduce(function (a, x) { return a + x.a; }, 0), pos;
      if (rect.w >= rect.h) {
        var cw = sa / rect.h; pos = rect.y;
        row.forEach(function (x) { var hh = x.a / cw; out.push({ it: x.it, x: rect.x, y: pos, w: cw, h: hh }); pos += hh; });
        rect.x += cw; rect.w -= cw;
      } else {
        var rh = sa / rect.w; pos = rect.x;
        row.forEach(function (x) { var ww = x.a / rh; out.push({ it: x.it, x: pos, y: rect.y, w: ww, h: rh }); pos += ww; });
        rect.y += rh; rect.h -= rh;
      }
    }
    return out;
  }
  var REST = false;
  function tm() {
    var box0 = $('#vx-tm'); if (!box0) return;
    var secs = grp(LP, sec).sort(byFunds).map(function (x) { return x.k; });
    var items = LP.filter(function (p) { return num(p.sa) > 0; }).sort(function (a, b) { return num(b.sa) - num(a.sa); }).map(function (p) { return { v: num(p.sa), p: p }; });
    if (!items.length) { box0.innerHTML = '<div class="sub2" style="padding:20px">No sanctioned amounts to show.</div>'; return; }
    var other = items.slice(15);
    if (!other.length) REST = false;
    if (REST) items = other;
    else if (other.length) { items = items.slice(0, 15); var ov = other.reduce(function (a, x) { return a + x.v; }, 0), at = 0; while (at < items.length && items[at].v > ov) at++; items.splice(at, 0, { v: ov, n: other.length }); }
    $('#vx-tms').innerHTML = (REST ? 'The other ' + other.length + ' projects <button type="button" id="vx-back" class="vx-b">← Back to the 15 largest</button>' : 'The 15 largest projects by sanctioned amount (₹ Cr). Click “Other projects” to see the rest. Colours show the sector.');
    if (REST) $('#vx-back').onclick = function () { REST = false; tm(); };
    var W = box0.clientWidth || 900, H = box0.clientHeight || 460;
    box0.innerHTML = squarify(items, W, H).map(function (c) {
      if (!c.it.p) return '<div class="vx-tc vx-oth" role="button" tabindex="0" style="left:' + c.x.toFixed(1) + 'px;top:' + c.y.toFixed(1) + 'px;width:' + c.w.toFixed(1) + 'px;height:' + c.h.toFixed(1) + 'px" title="' + E(c.it.n + ' other projects · ' + rs(c.it.v)) + '"><b>Other projects (' + c.it.n + ')</b><span>' + fc(c.it.v) + ' Cr</span></div>';
      var p = c.it.p, big = c.w > 80 && c.h > 38, col = pal(secs.indexOf(sec(p)));
      return '<div class="vx-tc" style="left:' + c.x.toFixed(1) + 'px;top:' + c.y.toFixed(1) + 'px;width:' + c.w.toFixed(1) + 'px;height:' + c.h.toFixed(1) + 'px;background:' + col + '" title="' + E((p.t || '') + ' · ' + rs(p.sa)) + '">' +
        (big ? '<b>' + E(cut(p.t || '', c.w > 220 ? 80 : 45)) + '</b><span>' + fc(p.sa) + ' Cr</span>' : '') + '</div>';
    }).join('');
    var o = box0.querySelector('.vx-oth');
    if (o) { o.onclick = function () { REST = true; tm(); }; o.onkeydown = function (e) { if (e.key === 'Enter') o.onclick(); }; }
  }

  // ---------- page ----------
  V.vi = function (P) {
    css(); reg(); LP = P;
    if (!RAW && !LERR) { $('#v').innerHTML = '<div class="card" id="vxl"><h2>Insights</h2><div class="sub2">Loading…</div></div>'; load(); return; }
    draw();
  };

  function draw() {
    var v = $('#v'); if (!v) return;
    var P = LP;
    if (typeof CH !== 'undefined') Object.keys(CH).forEach(function (k) { try { CH[k].destroy(); } catch (e) { } });
    if (typeof CH !== 'undefined') CH = {};
    if (!P.length) { v.innerHTML = '<div class="card"><div class="sub2">No projects match the current filters.</div></div>'; return; }
    CFG = {};
    var has = !!RAW, S = sm(P, 'sa'), R = sm(P, 're'), U = sm(P, 'ex');
    var secG = grp(P, sec).sort(byFunds), secs = secG.map(function (x) { return x.k; }), secL = secs.map(function (s) { return cut(s, 24); });
    var stsG = grp(P, function (p) { return p.st || 'Unknown'; }), sts = stsG.map(function (x) { return x.k; }).sort();

    // start-year data
    var yrs = [], sy = {}, noStart = 0;
    if (has) {
      P.forEach(function (p) { var y = yrow(p); if (!y) { noStart++; return; } (sy[y] = sy[y] || []).push(p); });
      yrs = Object.keys(sy).map(Number).sort(function (a, b) { return a - b; });
    }
    var note = noteFor(noStart);

    // released funds by district
    var dRows = [], dNames = [], dVals = [];
    if (has) {
      var ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
      var dm = {};
      (RAW.districtFinancials || []).forEach(function (r) {
        if (!ids[r['Project ID']]) return;
        var d = (typeof canon === 'function') ? canon(r['District']) : r['District'];
        if (FL.d && !same(d, FL.d)) return;
        dm[d] = (dm[d] || 0) + num(r['Released']);
      });
      dRows = Object.keys(dm).filter(function (d) { return dm[d] > 0; }).sort(function (a, b) { return dm[b] - dm[a]; });
      dNames = dRows; dVals = dRows.map(function (d) { return dm[d]; });
    }

    // active per year
    var ay = [], ac = [];
    if (has && yrs.length) {
      var lo = yrs[0], hi = lo;
      var span = [];
      P.forEach(function (p) {
        var s0 = yrow(p); if (!s0) return;
        var e0 = yr((RB[p.id] || {})['Current Completion']) || num(p.yr) || s0; if (e0 < s0) e0 = s0;
        span.push([s0, e0]); if (e0 > hi) hi = e0;
      });
      for (var y = lo; y <= hi; y++) { ay.push(y); ac.push(span.filter(function (s) { return s[0] <= y && y <= s[1]; }).length); }
    }

    var na = 'This chart needs data that is not available right now. Please try again later.';
    function yb(t, sub, id, n) { return has ? boxN('vx6', t, sub, id, n) : nodata('vx6', t, na); }
    var html = '<div class="grid" id="vx">' +
      box('vx7', 'Sanctioned to utilized', '₹ Cr · from the sanctioned amount down to what is utilized', 'w1') +
      '<div class="card vx5"><h2>Utilization of released</h2><div class="sub2">Utilized ÷ released, for the projects shown</div>' + gauge(U, R) +
      '<div class="vx-gs"><div><span>Released</span><b>' + rs(R) + '</b></div><div><span>Utilized</span><b>' + rs(U) + '</b></div><div><span>Not yet utilized</span><b>' + rs(Math.max(0, R - U)) + '</b></div></div></div>' +
      box('vx6', 'Sanctioned share by sector', 'Click a slice to filter', 's1') +
      box('vx6', 'Money by district', '₹ Cr · full bar is the sanctioned amount', 'ds') +
      '<div class="card vx12"><h2>Sanctioned by project</h2><div class="sub2" id="vx-tms"></div><div class="vx-tm" id="vx-tm"></div><div class="vx-lg">' +
      secs.map(function (s, i) { return '<span><i style="background:' + pal(i) + '"></i>' + E(s) + '</span>'; }).join('') + '</div></div>' +
      box('vx6', 'Top five departments by expenditure', '₹ Cr · utilized amount', 'r1') +
      yb('Year-wise and cumulative sanction', '₹ Cr · by project start year', 'c1', note) +
      yb('Projects active each year', 'From start year to completion year; a project with no completion date counts in its start year only', 'a1', note) +
      box('vx6', 'Status of projects by sector', 'Number of projects · click a bar to filter', 't1') +
      box('vx6', 'Projects by physical progress', 'Number of projects in each band', 'h1') +
      box('vx6', 'Financial progress of completed projects', 'Utilized ÷ Sanctioned', 'h2') +
      box('vx6', 'Physical and financial progress by sector', 'Average physical progress, and Utilized ÷ Sanctioned', 'pf') +
      box('vx6', 'Fund position by sector', 'Share of the sanctioned amount', 'f1') +
      '<div class="card vx12"><h2>Sector performance matrix</h2><div class="sub2">Click a row to filter · amounts in ₹ Cr</div><div style="overflow-x:auto"><table class="vx-mx"><tr><th>Sector</th><th>Projects</th><th>Sanctioned</th><th>Released</th><th>Expended</th><th>Avg progress</th><th>Completed</th></tr>' +
      secG.map(function (g, i) { var ph = sm(g.l, 'ph') / g.l.length; return '<tr tabindex="0" data-s="' + E(g.k) + '"><td><i style="background:' + pal(i) + '"></i>' + E(g.k) + '</td><td>' + g.l.length + '</td><td>' + F(sm(g.l, 'sa')) + '</td><td>' + F(sm(g.l, 're')) + '</td><td>' + F(sm(g.l, 'ex')) + '</td><td><span class="vx-pb"><b style="width:' + Math.min(100, ph) + '%"></b></span>' + Math.round(ph) + '%</td><td>' + g.l.filter(function (p) { return p.st === 'Completed'; }).length + '/' + g.l.length + '</td></tr>'; }).join('') + '</table></div></div></div>';
    v.innerHTML = html;

    // 1. waterfall
    CFG.w1 = { pos: 'end', fmt: function (r) { return fc(r[1] - r[0]); } };
    mk('w1', 'bar', { labels: ['Sanctioned', 'Not yet released', 'Released', 'Released but not utilized', 'Utilized'],
      datasets: [{ data: [[0, S], [Math.min(R, S), Math.max(R, S)], [0, R], [Math.min(U, R), Math.max(U, R)], [0, U]], backgroundColor: [NAVY, '#c9d6ee', '#5aa9e6', '#e9b44c', '#2a9d8f'], borderRadius: 4 }] }, common({ plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { label: function (c) {
        var a = c.raw[1] - c.raw[0], of = c.dataIndex === 1 ? [S, 'Sanctioned'] : c.dataIndex === 3 ? [R, 'Released'] : null;
        return rs(a) + (of ? ' (' + pct(a, of[0]).toFixed(1) + '% of ' + of[1] + ')' : ''); } } } } }));

    // 2. sanctioned share by sector
    var tot = S || 1;
    CFG.s1 = { pos: 'center', fmt: function (val) { var p = val / tot * 100; return p >= 4 ? p.toFixed(0) + '%' : ''; } };
    mk('s1', 'doughnut', { labels: secs, datasets: [{ data: secG.map(function (x) { return sm(x.l, 'sa'); }), backgroundColor: secs.map(function (s, i) { return pal(i); }), borderWidth: 0 }] },
      { cutout: '52%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, onClick: function (e, el) { if (el.length && typeof setF === 'function') setF('s', secs[el[0].index]); } });

    var leg = { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } };
    var ids = {}, dd = {}; P.forEach(function (p) { ids[p.id] = 1; });
    ((window.DRAW || {}).districtFinancials || []).forEach(function (x) { var d = canon(x['District']); if (!ids[x['Project ID']] || (typeof FL !== 'undefined' && FL.d && !same(d, FL.d))) return; var o = dd[d] || (dd[d] = [0, 0, 0]); o[0] += +x['Sanctioned'] || 0; o[1] += +x['Released'] || 0; o[2] += +x['Utilized'] || 0; });
    var dn = Object.keys(dd).sort(function (a, b) { return dd[b][0] - dd[a][0]; });
    function part(label, col, f) { return { label: label, backgroundColor: col, data: dn.map(function (d) { return Math.max(0, f(dd[d])); }) }; }
    mk('ds', 'bar', { labels: dn, datasets: [part('Utilized', '#2a9d8f', function (o) { return o[2]; }), part('Released, not utilized', '#e9b44c', function (o) { return o[1] - o[2]; }), part('Not yet released', '#c9d6ee', function (o) { return o[0] - o[1]; })] },
      { plugins: { legend: leg.legend, tooltip: { mode: 'index', intersect: false, callbacks: { label: function (c) { return c.dataset.label + ': ' + rs(c.raw); }, footer: function (l) { var o = dd[l[0].label]; return 'Sanctioned: ' + rs(o[0]) + '\nReleased: ' + rs(o[1]); } } } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, ticks: { callback: function (t) { return F(t); } } } } });
    var dp = {}, all = 0; P.forEach(function (p) { all += +p.ex || 0; if (p.dp) dp[p.dp] = (dp[p.dp] || 0) + (+p.ex || 0); });
    var five = Object.keys(dp).sort(function (a, b) { return dp[b] - dp[a]; }).slice(0, 5);
    CFG.r1 = { pos: 'end', fmt: function (val) { return fc(val); } };
    mk('r1', 'bar', { labels: five.map(function (d) { return cut(d.replace(/ Department$/, ''), 26); }), datasets: [{ data: five.map(function (d) { return dp[d]; }), backgroundColor: ['#27406b', '#2a9d8f', '#e9b44c', '#e76f51', '#7c6bd6'], borderRadius: 3 }] },
      { indexAxis: 'y', layout: { padding: { right: 44 } }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (l) { return five[l[0].dataIndex]; }, label: function (c) { return rs(c.raw) + ' (' + pct(c.raw, all).toFixed(1) + '% of all expenditure)'; } } } }, scales: { x: { ticks: { callback: function (t) { return F(t); } } }, y: { grid: { display: false } } } });
    [].forEach.call(document.querySelectorAll('.vx-mx tr[data-s]'), function (tr) { tr.onclick = function () { setF('s', tr.getAttribute('data-s')); }; tr.onkeydown = function (e) { if (e.key === 'Enter') tr.onclick(); }; });

    // 4. status of projects by sector
    CFG.t1 = { pos: 'center', fmt: function (val, i, di, el) { return val > 0 && Math.abs(el.width) > 16 ? val : ''; } };
    mk('t1', 'bar', { labels: secL, datasets: sts.map(function (s) { return { label: s, backgroundColor: stc(s), data: secG.map(function (x) { return x.l.filter(function (p) { return (p.st || 'Unknown') === s; }).length; }) }; }) },
      { indexAxis: 'y', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { stacked: true, ticks: { stepSize: 1 } }, y: { stacked: true, grid: { display: false } } },
        onClick: function (e, el) { if (el.length && typeof setF === 'function') setF('s', secs[el[0].index]); } });

    // 5. fund position by sector (100% stacked)
    var fp = secG.map(function (x) {
      var s = sm(x.l, 'sa'), r = sm(x.l, 're'), u = sm(x.l, 'ex'), a = u, b = Math.max(0, r - u), c = Math.max(0, s - r), t = a + b + c || 1;
      return [a / t * 100, b / t * 100, c / t * 100];
    });
    CFG.f1 = { pos: 'center', fmt: function (val) { return val >= 6 ? Math.round(val) + '%' : ''; }, col: function (di) { return di === 0 ? '#fff' : '#1c2f52'; } };
    mk('f1', 'bar', { labels: secL, datasets: [['Utilized', '#2a9d8f'], ['Released, not utilized', '#e9b44c'], ['Not yet released', '#c9d6ee']].map(function (a, di) { return { label: a[0], backgroundColor: a[1], data: fp.map(function (r) { return r[di]; }) }; }) },
      { indexAxis: 'y', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { stacked: true, max: 100, ticks: { callback: function (t) { return t + '%'; } } }, y: { stacked: true, grid: { display: false } } } });

    if (has) {
      var year = yrs.map(function (y) { return sm(sy[y], 'sa'); }), run = 0, cum = year.map(function (x) { run += x; return run; });
      CFG.c1 = { pos: 'end', fmt: function (val, i, di) { return di === 0 && i === 0 ? '' : fc(val); } };
      mk('c1', 'bar', { labels: yrs.map(String), datasets: [{ type: 'line', label: 'Cumulative sanction', data: cum, borderColor: '#e76f51', backgroundColor: '#e76f51', pointRadius: 4, fill: false }, { label: 'Sanctioned in the year', data: year, backgroundColor: '#5aa9e6', borderRadius: 3 }] },
        common({ plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } } }));
    }

    function band(id, list, val) {
      var bins = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      list.forEach(function (p) { var x = val(p); bins[x >= 99.999 ? 10 : Math.min(9, Math.max(0, Math.floor(x / 10)))]++; });
      CFG[id] = { pos: 'end', fmt: function (n, i) { return n > 0 || i === 10 ? n : ''; } };
      mk(id, 'bar', { labels: bins.map(function (x, i) { return i === 10 ? '100%' : i === 9 ? '90–<100%' : i * 10 + '–' + (i + 1) * 10 + '%'; }), datasets: [{ data: bins, backgroundColor: bins.map(function (x, i) { return i === 10 ? '#27406b' : '#8ab17d'; }), borderRadius: 3 }] },
        common({ scales: { x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 45, font: { size: 10 } } }, y: { beginAtZero: true, ticks: { precision: 0 } } } }));
    }
    band('h1', P, function (p) { return num(p.ph); });
    band('h2', P.filter(function (p) { return p.st === 'Completed' && num(p.sa) > 0; }), function (p) { return pct(num(p.ex), num(p.sa)); });

    CFG.pf = { pos: 'end', fmt: function (n) { return Math.round(n) + '%'; } };
    mk('pf', 'bar', { labels: secL, datasets: [{ label: 'Physical progress', backgroundColor: '#1f8a80', data: secG.map(function (x) { return sm(x.l, 'ph') / x.l.length; }) }, { label: 'Financial progress', backgroundColor: '#e8891c', data: secG.map(function (x) { return pct(sm(x.l, 'ex'), sm(x.l, 'sa')); }) }] },
      { indexAxis: 'y', layout: { padding: { right: 34 } }, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + c.raw.toFixed(1) + '%'; } } } }, scales: { x: { min: 0, max: 100 }, y: { grid: { display: false } } } });

    if (has) {
      // 9. projects active each year
      CFG.a1 = { pos: 'end', fmt: function (val) { return val; } };
      mk('a1', 'line', { labels: ay.map(String), datasets: [{ data: ac, borderColor: pal(4), backgroundColor: pal(4), stepped: true, pointRadius: 3, fill: false }] },
        common({ scales: { x: { grid: { display: false } }, y: { ticks: { stepSize: 1 } } } }));
    }

    // 10. treemap
    tm();
    if (!RSZ) { RSZ = true; var t = null; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if ($('#vx-tm')) tm(); }, 150); }); }
  }
})();
