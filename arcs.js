'use strict';
// Project Arcs tab. Loaded by app.js the first time the tab is opened.
// One arch per project from Start Date to Current Completion. All figures come from the live data link (window.DRAW).
// District amounts come only from the district financial rows. No overdue wording is used.
(function () {
  var NS = 'http://www.w3.org/2000/svg', NAVY = '#27406b', DONE = '#2a9d8f', ONG = '#e9b44c', SKY = '#5aa9e6';
  var LP = [], YEAR = null, RB = {}, DF = {}, BOUND = false;

  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function n1(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function rs(x) { return '₹ ' + num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr'; }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function col(p) { return PAL[(Math.max(0, D.sec.indexOf(p.s)) + 1) % PAL.length]; }
  function pd(s) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function dt(d) { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function el(tag, a, text) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; return e; }

  function css() {
    if (document.getElementById('ar-css')) return;
    var s = document.createElement('style'); s.id = 'ar-css';
    s.textContent = [
      '.ar-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}',
      '.ar-btn{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:5px 11px;cursor:pointer;font:inherit;white-space:nowrap}',
      '.ar-lg{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:11.5px;color:var(--mut);margin-bottom:8px;align-items:center}.ar-lg i{display:inline-block;vertical-align:middle;margin-right:5px}',
      '.ar-sc{overflow-x:auto}.ar-sc svg{display:block}.ar-sc text{font-family:inherit}.ar-yr,.ar-hit{cursor:pointer}.ar-px{transition:opacity .15s}',
      '.ar-halo{paint-order:stroke;stroke:var(--card);stroke-width:4px;stroke-linejoin:round}',
      '@keyframes ar-grow{from{stroke-dasharray:0 100}}.ar-anim{animation:ar-grow 1.5s cubic-bezier(.2,.7,.2,1) both}',
      '@keyframes ar-pop{from{opacity:0}}.ar-fade{animation:ar-pop .5s ease both}',
      '@media(prefers-reduced-motion:reduce){.ar-anim,.ar-fade{animation:none}}',
      '.ar-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.ar-chips button{font-size:12px;text-align:left}',
      '#ar-tip{position:fixed;z-index:50;pointer-events:none;background:#1c2f52;color:#fff;font-size:12px;padding:7px 10px;border-radius:7px;max-width:320px;opacity:0}',
      '#ar-pop{position:fixed;z-index:60;width:390px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(15,25,45,.35);padding:16px;display:none}',
      '#ar-pop h3{margin:0 28px 4px 0;font-size:15px;line-height:1.3}#ar-pop .x{position:absolute;right:8px;top:8px;border:0;background:none;color:var(--mut);font-size:20px;cursor:pointer}',
      '.ar-bub{display:flex;justify-content:space-around;align-items:flex-end;text-align:center;margin:12px 0}.ar-c{border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:650;margin:0 auto 4px}',
      '.ar-pb{margin:8px 0}.ar-pb .t{display:flex;justify-content:space-between;font-size:12px}.ar-pb .b{height:9px;border-radius:5px;background:rgba(128,140,170,.25);overflow:hidden}.ar-pb .b i{display:block;height:100%}',
      '.ar-in{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:12.5px;margin:10px 0 0}.ar-in dt{color:var(--mut)}.ar-in dd{margin:0}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- tooltip and popup ----------
  function box(id) { var t = document.getElementById(id); if (!t) { t = document.createElement('div'); t.id = id; document.body.appendChild(t); } return t; }
  function showTip(html, e) {
    var t = box('ar-tip'); t.innerHTML = html; t.style.opacity = 1;
    var w = t.offsetWidth, h = t.offsetHeight, x = e.clientX + 14, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { var t = document.getElementById('ar-tip'); if (t) t.style.opacity = 0; }
  function closePop() { var p = document.getElementById('ar-pop'); if (p) p.style.display = 'none'; }
  function openPop(r, e) {
    var p = r.p, pop = box('ar-pop'), sa = num(p.sa), re = num(p.re), ex = num(p.ex);
    function bub(v, c, label, note) {
      var d = Math.round(60 + 55 * Math.sqrt(Math.max(sa > 0 ? v / sa : 0, 0)));
      return '<div><div class="ar-c" style="width:' + d + 'px;height:' + d + 'px;background:' + c + '">' + n1(v) + '</div><b>' + label + '</b><div class="sub2">' + note + '</div></div>';
    }
    function bar(label, v, c) { return '<div class="ar-pb"><div class="t"><span>' + label + '</span><b>' + Math.round(v) + '%</b></div><div class="b"><i style="width:' + Math.min(100, v) + '%;background:' + c + '"></i></div></div>'; }
    var dm = {};
    (DF[p.id] || []).forEach(function (x) { var d = canon(x['District']); dm[d] = (dm[d] || 0) + num(x['Utilized']); });
    var dl = Object.keys(dm).sort(function (a, b) { return dm[b] - dm[a]; });
    hideTip();
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Project details');
    pop.innerHTML = '<button class="x" aria-label="Close">×</button><h3>' + E(p.t) + '</h3><div class="sub2"><span style="color:' + col(p) + '">●</span> ' + E(p.s) + ' · ' + E(p.st) + '</div>' +
      '<div class="ar-bub">' + bub(sa, NAVY, 'Sanctioned', '₹ Cr') + bub(re, SKY, 'Released', Math.round(pc(re, sa)) + '% of sanctioned') + bub(ex, DONE, 'Utilized', Math.round(pc(ex, re)) + '% of released') + '</div>' +
      bar('Physical progress', num(p.ph), col(p)) + bar('Utilized of sanctioned', pc(ex, sa), NAVY) +
      '<dl class="ar-in"><dt>Start date</dt><dd>' + dt(r.s) + '</dd><dt>Completion</dt><dd>' + dt(r.e) + '</dd><dt>Department</dt><dd>' + E(p.dp || 'Not stated') + '</dd><dt>Agency</dt><dd>' + E(p.ag || 'Not stated') + '</dd><dt>Districts</dt><dd>' + E(p.ds.join(', ') || '—') + '</dd>' +
      (dl.length > 1 ? '<dt>Utilized by district</dt><dd>' + dl.map(function (d) { return E(d) + ': ' + rs(dm[d]); }).join('<br>') + '</dd>' : '') + '</dl>';
    pop.style.display = 'block'; pop.scrollTop = 0;
    var w = pop.offsetWidth, h = pop.offsetHeight, x = (e.clientX || innerWidth / 2) + 16, y = (e.clientY || innerHeight / 2) - 40;
    if (x + w > innerWidth - 8) x = Math.max(8, (e.clientX || 0) - w - 16);
    pop.style.left = x + 'px'; pop.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
    pop.querySelector('.x').onclick = closePop;
  }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
    document.addEventListener('mousedown', function (e) { var p = document.getElementById('ar-pop'); if (p && !p.contains(e.target) && !(e.target.closest && e.target.closest('[data-pid]'))) closePop(); });
    $('#tabs').addEventListener('click', function () { closePop(); hideTip(); });
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('#ar-host')) draw(false); }, 250); });
  }

  // ---------- the arches ----------
  function draw(animate) {
    var v = $('#v'), rows = [], miss = 0;
    closePop(); hideTip();
    LP.forEach(function (p) {
      var r = RB[p.id] || {}, s = pd(r['Start Date']), e = pd(r['Current Completion']) || pd(r['Scheduled Completion']);
      if (!s || !e) { miss++; return; }
      rows.push({ p: p, s: s, e: e < s ? s : e, done: p.st === 'Completed' });
    });
    var lg = '<span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + ';opacity:.25"></i>planned span</span><span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + '"></i>physical progress</span><span><i style="width:9px;height:9px;border-radius:50%;background:' + NAVY + '"></i>start</span><span><i style="width:11px;height:11px;border-radius:50%;background:' + DONE + '"></i>✓ completed</span><span><i style="width:11px;height:11px;border-radius:50%;border:2px solid ' + ONG + '"></i>not yet completed, completion date</span>' +
      uniq(rows.map(function (r) { return r.p.s; })).map(function (s) { return '<span><i style="width:10px;height:10px;border-radius:3px;background:' + col({ s: s }) + '"></i>' + E(s) + '</span>'; }).join('');
    var nd = rows.filter(function (r) { return r.done; }).length;
    v.innerHTML = '<div class="grid"><div class="card c12"><div class="ar-top"><div><h2>Project arcs: start to completion across the years</h2><div class="sub2">Arches above the year line are completed projects (' + nd + '), arches below are not yet completed (' + (rows.length - nd) + '). A higher arch means a longer project, a thicker line a bigger sanctioned amount. Click a dot or arch for details, or a year to highlight it.</div></div><button class="ar-btn" id="ar-re">↺ Replay</button></div>' +
      '<div class="ar-lg">' + lg + '</div><div class="ar-sc"><div id="ar-host"></div></div><div id="ar-fp"></div>' +
      (miss ? '<div class="sub2" style="margin:10px 0 0">' + miss + (miss === 1 ? ' project' : ' projects') + ' without a start or completion date ' + (miss === 1 ? 'is' : 'are') + ' not shown.</div>' : '') + '</div></div>';
    $('#ar-re').onclick = function () { draw(true); };
    var host = $('#ar-host');
    if (!rows.length) { host.innerHTML = '<div class="sub2">' + (LP.length ? 'No project dates to show.' : 'No projects match the current filters.') + '</div>'; return; }

    var today = new Date();
    var Y0 = Math.min.apply(null, rows.map(function (r) { return r.s.getFullYear(); }).concat([today.getFullYear()]));
    var Y1 = Math.max.apply(null, rows.map(function (r) { return r.e.getFullYear(); }).concat([today.getFullYear()])) + 1;
    if (YEAR !== null && (YEAR < Y0 || YEAR >= Y1)) YEAR = null;
    var W = Math.max(host.parentElement.clientWidth, (Y1 - Y0) * 90, 900), H = Math.round(Math.max(680, Math.min(820, W * .62))), ml = 20, mr = 20, top = 78, bot = 24;
    var ay = top + (H - top - bot) / 2, yTop = top + 6, yBot = H - bot, t0 = new Date(Y0, 0, 1), t1 = new Date(Y1, 0, 1);
    function x(d) { return ml + (d - t0) / (t1 - t0) * (W - ml - mr); }
    var svg = el('svg', { width: W, height: H, role: 'img', 'aria-label': 'Arc timeline of projects by year' });
    var mut = 'fill:var(--mut)', ink = 'fill:var(--ink)';
    function yearCounts(y) {
      return [rows.filter(function (r) { return r.s.getFullYear() === y; }).length,
        rows.filter(function (r) { return r.done && r.e.getFullYear() === y; }).length,
        rows.filter(function (r) { return !r.done && r.e.getFullYear() === y; }).length];
    }
    function yearHead(y) {
      var xa = x(new Date(y, 0, 1)), xb = x(new Date(y + 1, 0, 1)), m = (xa + xb) / 2, c = yearCounts(y);
      var g = el('g', { 'class': 'ar-yr', role: 'button', tabindex: 0, 'aria-label': 'Highlight ' + y });
      g.appendChild(el('rect', { x: xa, y: 0, width: xb - xa, height: H - 10, fill: '#7b8bb0', opacity: YEAR === y ? .18 : (y % 2 ? .02 : .07) }));
      g.appendChild(el('text', { x: m, y: 26, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, style: ink }, String(y)));
      g.appendChild(el('text', { x: m, y: 43, 'text-anchor': 'middle', 'font-size': 11, style: mut }, c[0] + ' started'));
      if (c[1]) g.appendChild(el('text', { x: m, y: 57, 'text-anchor': 'middle', 'font-size': 11, style: 'fill:' + DONE }, c[1] + ' done'));
      if (c[2]) g.appendChild(el('text', { x: m, y: c[1] ? 71 : 57, 'text-anchor': 'middle', 'font-size': 11, style: 'fill:#b97a00' }, c[2] + ' to complete'));
      function go() { YEAR = YEAR === y ? null : y; draw(false); }
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      svg.appendChild(g);
    }
    for (var y = Y0; y < Y1; y++) yearHead(y);
    svg.appendChild(el('rect', { x: ml, y: ay - 11, width: W - ml - mr, height: 22, rx: 11, style: 'fill:var(--card);stroke:var(--line)' }));
    for (y = Y0; y < Y1; y++) {
      var a = x(new Date(y, 0, 1)), b = x(new Date(y + 1, 0, 1));
      svg.appendChild(el('line', { x1: a, x2: a, y1: ay - 11, y2: ay + 11, style: 'stroke:var(--line)' }));
      svg.appendChild(el('text', { x: (a + b) / 2, y: ay + 4, 'text-anchor': 'middle', 'font-size': 11, style: mut }, String(y)));
    }
    svg.appendChild(el('text', { x: ml + 4, y: yTop + 14, 'font-size': 12, 'font-weight': 650, 'class': 'ar-halo', style: ink }, '↑ Completed projects'));
    svg.appendChild(el('text', { x: ml + 4, y: yBot - 6, 'font-size': 12, 'font-weight': 650, 'class': 'ar-halo', style: ink }, '↓ Not yet completed'));
    var tx = x(today);
    svg.appendChild(el('line', { x1: tx, x2: tx, y1: top - 4, y2: H - bot, style: 'stroke:var(--mut)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }));
    svg.appendChild(el('text', { x: tx + 4, y: ay - 16, 'font-size': 11, 'font-weight': 650, 'class': 'ar-halo', style: mut }, 'Today'));

    // stack the start and end dots on each side so they do not sit on top of each other
    var dots = [];
    rows.forEach(function (r) { r.side = r.done ? -1 : 1; r.a = { x: x(r.s), side: r.side, k: 0 }; r.b = { x: x(r.e), side: r.side, k: 1 }; dots.push(r.a, r.b); });
    [-1, 1].forEach(function (sd) {
      var placed = [];
      dots.filter(function (d) { return d.side === sd; }).sort(function (p, q) { return p.x - q.x || p.k - q.k; }).forEach(function (d) {
        var k = 0; while (placed.some(function (q) { return q.lv === k && Math.abs(q.x - d.x) < 11.5; })) k++;
        d.lv = k; placed.push(d); d.y = ay + sd * (22 + k * 12);
      });
    });
    var arcs = el('g', {}), marks = el('g', {}); svg.appendChild(arcs); svg.appendChild(marks);
    var fset = YEAR === null ? null : rows.filter(function (r) { return r.s.getFullYear() === YEAR || r.e.getFullYear() === YEAR; }).map(function (r) { return r.p.id; });
    var hover = null;
    function dim() {
      svg.querySelectorAll('[data-pid]').forEach(function (n) {
        var id = n.getAttribute('data-pid');
        n.style.opacity = (hover ? id === hover : (!fset || fset.indexOf(id) >= 0)) ? 1 : .1;
      });
    }
    rows.sort(function (p, q) { return p.s - q.s; }).forEach(function (r, i) {
      var p = r.p, s = r.a, e = r.b, side = r.side, c = col(p);
      var h = Math.abs(e.x - s.x) * .34 + ((i * 37) % 11) * 4, room = side < 0 ? Math.min(s.y, e.y) - yTop : yBot - Math.max(s.y, e.y);
      h = Math.max(12, Math.min(h, Math.max(room - 4, 12)));
      var k = h / .75, d = 'M' + s.x + ',' + s.y + ' C' + s.x + ',' + (s.y + side * k) + ' ' + e.x + ',' + (e.y + side * k) + ' ' + e.x + ',' + e.y;
      var sw = 1.3 + Math.sqrt(num(p.sa)) / 16;
      var g = el('g', { 'class': 'ar-px', 'data-pid': p.id });
      g.appendChild(el('path', { d: d, fill: 'none', stroke: c, 'stroke-width': sw, opacity: .22 }));
      if (p.ph > 0) g.appendChild(el('path', { d: d, fill: 'none', stroke: c, 'stroke-width': sw, pathLength: 100, style: 'stroke-dasharray:' + Math.min(100, p.ph) + ' 100' + (animate ? ';animation-delay:' + i * 30 + 'ms' : ''), 'class': animate ? 'ar-anim' : '' }));
      g.appendChild(el('path', { d: d, fill: 'none', stroke: 'transparent', 'stroke-width': Math.max(sw, 12), 'class': 'ar-hit' }));
      arcs.appendChild(g);
      var m = el('g', { 'class': 'ar-px', 'data-pid': p.id, tabindex: 0, role: 'button', 'aria-label': p.t });
      var in2 = el('g', animate ? { 'class': 'ar-fade', style: 'animation-delay:' + (300 + i * 30) + 'ms' } : {}); m.appendChild(in2);
      in2.appendChild(el('circle', { cx: s.x, cy: s.y, r: 4.5, fill: c, style: 'stroke:var(--card)', 'stroke-width': 1.5 }));
      if (r.done) {
        in2.appendChild(el('circle', { cx: e.x, cy: e.y, r: 7, fill: DONE, style: 'stroke:var(--card)', 'stroke-width': 1.5 }));
        in2.appendChild(el('text', { x: e.x, y: e.y + 3.4, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, style: 'fill:#fff' }, '✓'));
      } else in2.appendChild(el('circle', { cx: e.x, cy: e.y, r: 6.5, style: 'fill:var(--card);stroke:' + ONG, 'stroke-width': 2.5 }));
      [s, e].forEach(function (q) { in2.appendChild(el('circle', { cx: q.x, cy: q.y, r: 9, fill: 'transparent', 'class': 'ar-hit' })); });
      marks.appendChild(m);
      [g, m].forEach(function (n) {
        n.addEventListener('mouseenter', function () { hover = p.id; dim(); });
        n.addEventListener('mousemove', function (ev) { showTip('<b>' + E(cut(p.t, 90)) + '</b><br>' + dt(r.s) + ' → ' + dt(r.e) + '<br>Sanctioned ' + n1(p.sa) + ' · Utilized ' + n1(p.ex) + ' · ' + Math.round(p.ph) + '% done<br><i>Click for details</i>', ev); });
        n.addEventListener('mouseleave', function () { hover = null; dim(); hideTip(); });
        n.addEventListener('click', function (ev) { openPop(r, ev); });
      });
      m.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); var bb = m.getBoundingClientRect(); openPop(r, { clientX: bb.right, clientY: bb.top }); } });
    });
    host.appendChild(svg);
    dim();
    if (YEAR !== null) {
      var list = rows.filter(function (r) { return fset.indexOf(r.p.id) >= 0; }), c = yearCounts(YEAR), fp = $('#ar-fp');
      fp.innerHTML = '<h2 style="margin-top:10px">' + YEAR + ': ' + c[0] + ' started · ' + c[1] + ' completed · ' + c[2] + ' to complete <button class="ar-btn" id="ar-clr">Clear</button></h2><div class="ar-chips">' +
        list.map(function (r, i) { return '<button class="ar-btn" data-pid="' + E(r.p.id) + '" data-i="' + i + '"><span style="color:' + col(r.p) + '">●</span> ' + E(cut(r.p.t, 48)) + ' · ₹' + F(r.p.sa) + ' Cr</button>'; }).join('') + '</div>';
      $('#ar-clr').onclick = function () { YEAR = null; draw(false); };
      fp.querySelectorAll('.ar-chips button').forEach(function (b) { b.onclick = function (ev) { openPop(list[+b.getAttribute('data-i')], ev); }; });
    }
  }

  V.ar = function (P) {
    css(); bind(); LP = P;
    RB = {}; DF = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    draw(true);
  };
})();
