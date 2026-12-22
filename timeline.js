'use strict';
// Timeline tab. Loaded by app.js the first time the tab is opened.
// One row per project, grouped by sector: planned span (start to current completion), physical progress, start dot, end marker.
// Dates and district amounts come from the live data link (dates are day/month/year text). No overdue wording is used anywhere.
(function () {
  var RAW = null, RB = {}, DF = {}, LOADING = false, LERR = false, LP = [], BOUND = false, SC = [];
  var NS = 'http://www.w3.org/2000/svg', NAVY = '#27406b', DONE = '#2a9d8f', ONG = '#e9b44c';

  // ---------- helpers ----------
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sm(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function n1(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function rs(x) { return '₹ ' + num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr'; }
  function crs(x) { x = num(x); return x >= 1000 ? '₹ ' + n1(x / 1000) + 'k Cr' : '₹ ' + Math.round(x).toLocaleString('en-IN') + ' Cr'; }
  function pc0(v) { return Math.round(num(v) * 100) + '%'; }
  function sec(p) { return p.s || 'Other'; }
  function pal(i) { return (typeof PAL !== 'undefined' && PAL.length) ? PAL[i % PAL.length] : NAVY; }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function grp(list, fn) {
    var o = {}, ord = [];
    list.forEach(function (p) { var k = fn(p); if (!o[k]) { o[k] = []; ord.push(k); } o[k].push(p); });
    return ord.map(function (k) { return { k: k, l: o[k] }; });
  }
  function pd(s) {
    var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || ''));
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dfmt(d) { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) { if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); }
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ---------- styles ----------
  function css() {
    if (document.getElementById('tl-css')) return;
    var s = document.createElement('style'); s.id = 'tl-css';
    s.textContent = [
      '.tl-lg{display:flex;flex-wrap:wrap;gap:16px;font-size:11.5px;color:var(--mut);margin-bottom:10px;align-items:center}.tl-lg i{display:inline-block;vertical-align:middle;margin-right:5px}',
      '.tl-sc{overflow-x:auto}.tl-sc svg{display:block}.tl-sc svg text{font-family:inherit}',
      '.tl-row{cursor:pointer}.tl-row:focus{outline:none}.tl-hov{fill:var(--ink);opacity:0}.tl-row:hover .tl-hov,.tl-row:focus .tl-hov{opacity:.07}',
      '#tl-tip{position:fixed;z-index:50;pointer-events:none;background:#1c2f52;color:#fff;font-size:12px;padding:7px 10px;border-radius:7px;max-width:320px;opacity:0;transition:opacity .08s;line-height:1.4}',
      '#tl-pop{position:fixed;z-index:60;width:390px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(15,25,45,.35);padding:16px 16px 14px;display:none}',
      '#tl-pop .tl-x{position:absolute;right:8px;top:8px;border:0;background:transparent;font-size:20px;line-height:1;cursor:pointer;color:var(--mut);padding:4px 8px;border-radius:8px}#tl-pop .tl-x:hover{background:rgba(128,140,170,.18)}',
      '#tl-pop h3{margin:0 28px 3px 0;font-size:15px;line-height:1.3}.tl-meta{font-size:12px;color:var(--mut);margin-bottom:10px}',
      '.tl-bd{display:inline-block;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid currentColor}',
      '.tl-bub{display:flex;justify-content:space-around;align-items:flex-end;gap:4px;margin:8px 0 4px}.tl-b{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;flex:1}',
      '.tl-c{border-radius:50%;display:grid;place-items:center;font-weight:650;font-size:13px;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18)}.tl-b .lb{font-size:12px;font-weight:600}.tl-b .nt{font-size:11px;color:var(--mut);line-height:1.25}',
      '.tl-pb{margin:10px 0 2px}.tl-pb .t{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-bottom:3px}.tl-pb .t b{color:var(--ink)}.tl-pb .b{height:9px;border-radius:5px;background:rgba(128,140,170,.25);overflow:hidden}.tl-pb .b i{display:block;height:100%;border-radius:5px}',
      '.tl-in{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:12.5px;margin:12px 0 0;padding-top:10px;border-top:1px solid var(--line)}.tl-in dt{color:var(--mut)}.tl-in dd{margin:0}',
      '.tl-ds{margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px}.tl-ds .h{color:var(--mut);margin-bottom:4px}.tl-ds div.r{display:grid;grid-template-columns:110px 1fr 70px;gap:8px;align-items:center;margin:3px 0}.tl-ds .tr{height:7px;background:rgba(128,140,170,.25);border-radius:4px;overflow:hidden}.tl-ds .tr i{display:block;height:100%;background:#5aa9e6}.tl-ds .v{text-align:right}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- loading ----------
  function load() {
    if (RAW || LERR || LOADING) return;
    LOADING = true;
    fetch(C.dataUrl).then(function (r) { return r.json(); }).then(function (a) {
      RAW = a;
      (a.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
      (a.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
      LOADING = false; if ($('#tl-load')) draw();
    }).catch(function () { LOADING = false; LERR = true; if ($('#tl-load')) draw(); });
  }

  // ---------- tooltip and popup ----------
  function tipEl() { var t = document.getElementById('tl-tip'); if (!t) { t = document.createElement('div'); t.id = 'tl-tip'; document.body.appendChild(t); } return t; }
  function showTip(html, e) {
    var t = tipEl(); t.innerHTML = html; t.style.opacity = 1;
    var w = t.offsetWidth, h = t.offsetHeight, x = e.clientX + 14, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { var t = document.getElementById('tl-tip'); if (t) t.style.opacity = 0; }
  function popEl() { var p = document.getElementById('tl-pop'); if (!p) { p = document.createElement('div'); p.id = 'tl-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Project details'); document.body.appendChild(p); } return p; }
  function closePop() { var p = document.getElementById('tl-pop'); if (p) p.style.display = 'none'; }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
    document.addEventListener('mousedown', function (e) {
      var p = document.getElementById('tl-pop');
      if (p && p.style.display === 'block' && !p.contains(e.target) && !(e.target.closest && e.target.closest('.tl-row'))) closePop();
    });
  }
  function tipFor(r) {
    var p = r.p;
    return '<b>' + E(p.t || '') + '</b><br>' + dfmt(r.s) + ' → ' + dfmt(r.e) + '<br>Sanctioned ' + n1(p.sa) + ' · Utilized ' + n1(p.ex) + ' · ' + Math.round(num(p.ph)) + '% done<br><i>Click for details</i>';
  }
  function bubble(col, val, ref, label, note) {
    var d = Math.round(58 + 62 * Math.sqrt(Math.max(ref > 0 ? val / ref : 0, 0)));
    return '<div class="tl-b"><div class="tl-c" style="width:' + d + 'px;height:' + d + 'px;background:' + col + '">' + n1(val) + '</div><div><div class="lb">' + label + '</div><div class="nt">' + note + '</div></div></div>';
  }
  function bar(label, v, col) {
    return '<div class="tl-pb"><div class="t"><span>' + label + '</span><b>' + Math.round(v) + '%</b></div><div class="b"><i style="width:' + Math.min(100, Math.max(0, v)) + '%;background:' + col + '"></i></div></div>';
  }
  function openPop(r, e, col) {
    var p = r.p, pop = popEl(), sa = num(p.sa), re = num(p.re), ex = num(p.ex);
    var spend = sa > 0 ? ex / sa : 0, absorb = re > 0 ? ex / re : 0, done = p.st === 'Completed';
    var dur = Math.max(1, Math.round((r.e - r.s) / (864e5 * 30.44)));
    var badge = done ? '<span class="tl-bd" style="color:' + DONE + '">✓ Completed</span>' : '<span class="tl-bd" style="color:#b97a00">Ongoing</span>';
    // district amounts come from the MIS district financial data, one line per district
    var dm = {}, dl = [];
    (DF[p.id] || []).forEach(function (x) { var d = x['District']; if (!(d in dm)) { dm[d] = 0; dl.push(d); } dm[d] += num(x['Utilized']); });
    var mx = Math.max.apply(null, dl.map(function (d) { return dm[d]; }).concat([1]));
    hideTip();
    pop.innerHTML = '<button class="tl-x" aria-label="Close">×</button><h3>' + E(p.t || '') + '</h3>' +
      '<div class="tl-meta"><span style="color:' + col + '">●</span> ' + E(sec(p)) + ' &nbsp;' + badge + '</div>' +
      '<div class="tl-bub">' + bubble(NAVY, sa, sa, 'Sanctioned', '₹ Cr · approved cost') +
      bubble('#5aa9e6', re, sa, 'Released', '₹ Cr · ' + pc0(sa > 0 ? re / sa : 0) + ' of sanctioned') +
      bubble(DONE, ex, sa, 'Utilized', '₹ Cr · ' + pc0(spend) + ' of sanctioned<br>' + pc0(absorb) + ' of released') + '</div>' +
      bar('Physical progress', num(p.ph), col) + bar('Money spent (of sanctioned)', spend * 100, NAVY) +
      '<dl class="tl-in"><dt>Started</dt><dd>' + dfmt(r.s) + '</dd><dt>' + (done ? 'Completed' : 'Due') + '</dt><dd>' + dfmt(r.e) + ' <span style="color:var(--mut)">(' + dur + ' month plan)</span></dd>' +
      '<dt>Unspent cash</dt><dd>' + rs(Math.max(0, re - ex)) + ' released, not spent</dd><dt>Yet to release</dt><dd>' + rs(Math.max(0, sa - re)) + '</dd>' +
      (p.dp ? '<dt>Department</dt><dd>' + E(p.dp) + '</dd>' : '') + (p.ag ? '<dt>Agency</dt><dd>' + E(p.ag) + '</dd>' : '') +
      ((p.ds || []).length ? '<dt>Districts</dt><dd>' + E((p.ds || []).join(', ')) + '</dd>' : '') + '</dl>' +
      (dl.length > 1 ? '<div class="tl-ds"><div class="h">Utilized by district (₹ Cr)</div>' + dl.slice().sort(function (a, b) { return dm[b] - dm[a]; }).map(function (d) {
        return '<div class="r"><span>' + E(d) + '</span><span class="tr"><i style="width:' + (dm[d] / mx * 100) + '%"></i></span><span class="v">' + n1(dm[d]) + '</span></div>';
      }).join('') + '</div>' : '');
    pop.style.display = 'block';
    var w = pop.offsetWidth, h = pop.offsetHeight, x = (e.clientX || innerWidth / 2) + 16, y = (e.clientY || innerHeight / 2) - 40;
    if (x + w > innerWidth - 8) x = Math.max(8, (e.clientX || 0) - w - 16);
    y = Math.max(8, Math.min(y, innerHeight - h - 8));
    pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.scrollTop = 0;
    pop.querySelector('.tl-x').onclick = closePop;
  }

  // ---------- the timeline ----------
  function chart(rows, secs) {
    var host = $('#tl-host'); if (!host) return;
    var W = Math.max(host.parentElement.clientWidth, 980), L = 250, R = 20, T = 46, RH = 18, GH = 26;
    var y0 = Math.min.apply(null, rows.map(function (r) { return r.s.getFullYear(); }));
    var y1 = Math.max(new Date().getFullYear(), Math.max.apply(null, rows.map(function (r) { return r.e.getFullYear(); })));
    var t0 = new Date(y0, 0, 1), t1 = new Date(y1 + 1, 0, 1), today = new Date();
    function x(d) { return L + (d - t0) / (t1 - t0) * (W - L - R); }
    var groups = secs.map(function (s, i) { return { s: s, i: i, l: rows.filter(function (r) { return sec(r.p) === s; }).sort(function (a, b) { return a.s - b.s; }) }; }).filter(function (g) { return g.l.length; });
    var H = T + groups.reduce(function (t, g) { return t + GH + g.l.length * RH; }, 0) + 10;
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Project timeline' });
    var ink = 'fill:var(--ink)', mut = 'fill:var(--mut)';
    for (var y = y0; y <= y1 + 1; y++) {
      var xx = x(new Date(y, 0, 1));
      svg.appendChild(el('line', { x1: xx, x2: xx, y1: T - 6, y2: H - 6, style: 'stroke:var(--line)', 'stroke-opacity': .7 }));
      if (y <= y1) svg.appendChild(el('text', { x: xx + 4, y: T - 12, 'font-size': 11, style: mut }, String(y)));
    }
    var yy = T;
    groups.forEach(function (g) {
      var col = pal(g.i + 1);
      svg.appendChild(el('rect', { x: 0, y: yy, width: W, height: GH, fill: col, opacity: .09 }));
      svg.appendChild(el('rect', { x: 0, y: yy, width: 4, height: GH, fill: col }));
      svg.appendChild(el('text', { x: 12, y: yy + 17, 'font-size': 12.5, 'font-weight': 650, style: ink }, g.s));
      svg.appendChild(el('text', { x: W - R, y: yy + 17, 'font-size': 11.5, 'text-anchor': 'end', style: mut },
        g.l.length + (g.l.length > 1 ? ' projects' : ' project') + ' · ' + crs(sm(g.l.map(function (r) { return r.p; }), 'sa')) + ' sanctioned · ' + crs(sm(g.l.map(function (r) { return r.p; }), 'ex')) + ' utilized'));
      yy += GH;
      g.l.forEach(function (r) {
        var p = r.p, cy = yy + RH / 2, xs = x(r.s), xe = x(r.e), xp = xs + (xe - xs) * Math.min(100, Math.max(0, num(p.ph))) / 100;
        var gr = el('g', { 'class': 'tl-row', tabindex: 0, role: 'button', 'aria-label': (p.t || '') + ', ' + dfmt(r.s) + ' to ' + dfmt(r.e) });
        gr.appendChild(el('rect', { 'class': 'tl-hov', x: 0, y: yy, width: W, height: RH }));
        gr.appendChild(el('text', { x: 12, y: cy + 4, 'font-size': 11, style: mut }, cut(p.t || '', 38)));
        gr.appendChild(el('rect', { x: xs, y: cy - 3.5, width: Math.max(xe - xs, 2), height: 7, rx: 3.5, fill: col, opacity: .28 }));
        gr.appendChild(el('rect', { x: xs, y: cy - 3.5, width: Math.max(xp - xs, 2), height: 7, rx: 3.5, fill: col }));
        gr.appendChild(el('circle', { cx: xs, cy: cy, r: 4, fill: col, style: 'stroke:var(--card)', 'stroke-width': 1.5 }));
        if (p.st === 'Completed') {
          gr.appendChild(el('circle', { cx: xe, cy: cy, r: 6.5, fill: DONE, style: 'stroke:var(--card)', 'stroke-width': 1.5 }));
          gr.appendChild(el('text', { x: xe, y: cy + 3.4, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, style: 'fill:#fff' }, '✓'));
        } else gr.appendChild(el('circle', { cx: xe, cy: cy, r: 6, style: 'fill:var(--card);stroke:' + ONG, 'stroke-width': 2.5 }));
        gr.appendChild(el('rect', { x: xs - 6, y: yy, width: Math.max(xe - xs, 2) + 12, height: RH, fill: 'transparent' }));
        gr.addEventListener('click', function (e) { openPop(r, e, col); });
        gr.addEventListener('mousemove', function (e) { showTip(tipFor(r), e); });
        gr.addEventListener('mouseleave', hideTip);
        gr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var b = gr.getBoundingClientRect(); openPop(r, { clientX: b.right, clientY: b.top }, col); } });
        svg.appendChild(gr);
        yy += RH;
      });
    });
    var tx = x(today);
    svg.appendChild(el('line', { x1: tx, x2: tx, y1: T - 6, y2: H - 6, style: 'stroke:var(--mut)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }));
    svg.appendChild(el('text', { x: tx, y: T - 32, 'font-size': 11, 'font-weight': 650, 'text-anchor': 'middle', style: mut }, 'Today'));
    host.innerHTML = ''; host.appendChild(svg);
  }

  // ---------- page ----------
  V.tl = function (P) {
    css(); bind(); LP = P;
    if (!RAW && !LERR) { $('#v').innerHTML = '<div class="grid"><div class="card c12" id="tl-load"><h2>Project timeline</h2><div class="sub2">Loading…</div></div></div>'; load(); return; }
    draw();
  };

  function draw() {
    var v = $('#v'); if (!v) return;
    closePop(); hideTip();
    var P = LP;
    if (LERR) { v.innerHTML = '<div class="grid"><div class="card c12"><h2>Project timeline</h2><div class="sub2">Dates are not available right now. Please try again later.</div></div></div>'; return; }
    if (!P.length) { v.innerHTML = '<div class="grid"><div class="card c12"><h2>Project timeline</h2><div class="sub2">No projects match the current filters.</div></div></div>'; return; }
    var rows = [], miss = 0;
    P.forEach(function (p) {
      var r = RB[p.id] || {}, s = pd(r['Start Date']), e = pd(r['Current Completion']) || pd(r['Scheduled Completion']);
      if (!s || !e) { miss++; return; }
      if (e < s) e = s;
      rows.push({ p: p, s: s, e: e });
    });
    var secs = grp(P, sec).sort(function (a, b) { return sm(b.l, 'sa') - sm(a.l, 'sa'); }).map(function (x) { return x.k; });
    var lg = '<span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + ';opacity:.28"></i>planned span</span>' +
      '<span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + '"></i>physical progress</span>' +
      '<span><i style="width:9px;height:9px;border-radius:50%;background:' + NAVY + '"></i>start</span>' +
      '<span><i style="width:11px;height:11px;border-radius:50%;background:' + DONE + ';color:#fff;font-size:9px;line-height:11px;text-align:center;font-style:normal;font-weight:700">✓</i>completed</span>' +
      '<span><i style="width:11px;height:11px;border-radius:50%;border:2px solid ' + ONG + ';background:var(--card)"></i>ongoing, due date</span>' +
      '<span><i style="width:0;height:12px;border-left:2px dashed var(--mut)"></i>today</span>';
    v.innerHTML = '<div class="grid"><div class="card c12"><h2>Project timeline: when each project started, where it stands, and when it is due</h2>' +
      '<div class="sub2">Each row is a project. The faded bar is the planned span, the solid part is physical progress. Click any dot or bar for its sanctioned, released and utilized amounts.</div>' +
      '<div class="tl-lg">' + lg + '</div><div class="tl-sc"><div id="tl-host"></div></div>' +
      (miss ? '<div class="sub2" style="margin:10px 0 0">' + miss + (miss === 1 ? ' project' : ' projects') + ' without a start or completion date ' + (miss === 1 ? 'is' : 'are') + ' not shown.</div>' : '') + '</div></div>';
    if (!rows.length) { $('#tl-host').innerHTML = '<div class="sub2">No project dates to show.</div>'; return; }
    chart(rows, secs);
  }
})();
