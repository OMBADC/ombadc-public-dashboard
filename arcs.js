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
      '.ar-vw{border-top:1px solid var(--line);margin-top:14px;padding-top:12px}.ar-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.ar-tabs [aria-pressed="true"]{background:#27406b;border-color:#27406b;color:#fff}',
      '.ar-rg{display:flex;flex-wrap:wrap;gap:20px 36px;align-items:center;justify-content:center}.ar-rl{display:flex;gap:10px;margin:10px 0}.ar-rl i{width:14px;height:14px;border-radius:50%;margin-top:3px}'
    ].join('') + ".ar-max{position:fixed;inset:0;z-index:40;margin:0;border-radius:0;padding:8px 12px;overflow:hidden}.ar-max .ar-top h2{margin:0;font-size:15px}.ar-max .ar-top .sub2{display:none}.ar-max .ar-lg{margin:6px 0 4px;font-size:11px;gap:4px 12px}.ar-max>.sub2{display:none}.ar-max .ar-sc{overflow:hidden}.ar-max #ar-view:not(:empty){position:absolute;right:12px;top:52px;bottom:12px;width:min(780px,94%);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:0 14px 14px;box-shadow:0 12px 34px rgba(0,0,0,.25)}.ar-max #ar-fp:not(:empty){position:absolute;left:12px;bottom:12px;width:min(520px,90%);max-height:40%;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:0 12px 10px}";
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
  // ---------- the project view: money river, project road, rings ----------
  var SELID = null, VIEW = 'river', ROWS = [], SVG = null;
  function mark() {
    if (!SVG) return;
    SVG.querySelectorAll('.ar-mk').forEach(function (n) { n.remove(); });
    var r = ROWS.filter(function (x) { return x.p.id === SELID; })[0]; if (!r) return;
    [r.a, r.b].forEach(function (q) { SVG.appendChild(el('circle', { 'class': 'ar-mk', cx: q.x, cy: q.y, r: 11, fill: 'none', style: 'stroke:var(--ink);pointer-events:none', 'stroke-width': 2 })); });
  }
  function closeView() { SELID = null; var h = $('#ar-view'); if (h) h.innerHTML = ''; mark(); }
  function openView(id, scroll) { SELID = id; view(); mark(); if (scroll) $('#ar-view').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  function T(svg, x, y, text, size, style, anchor, weight) { svg.appendChild(el('text', { x: x, y: y, 'font-size': size || 12, 'text-anchor': anchor || 'start', 'font-weight': weight || 400, style: style || 'fill:var(--ink)' }, text)); }
  var MUT = 'fill:var(--mut)';

  function districtsOf(p) {
    var m = {};
    (DF[p.id] || []).forEach(function (x) { var d = canon(x['District']); m[d] = (m[d] || 0) + num(x['Utilized']); });
    return Object.keys(m).map(function (k) { return { d: k, u: m[k] }; }).sort(function (a, b) { return b.u - a.u; });
  }

  function river(host, r, W) {
    var p = r.p, sa = num(p.sa), re = num(p.re), ex = num(p.ex), ds = districtsOf(p).filter(function (d) { return d.u > 0; });
    W = Math.max(W, 620);
    var n = ds.length, H = Math.max(300, n * 46 + 90), cy = H / 2 + 14, TH = 150, gap = 14;
    var base = Math.max(sa, re, ex, 1), h = function (v) { return Math.max(3, v / base * TH); };
    var x = [20, W * .26, W * .52, W - 190];
    var s = el('svg', { width: W, height: H, role: 'img', 'aria-label': 'Money flow from sanctioned to utilized' });
    function flow(x1, c1, h1, x2, c2, h2, fill, op) {
      var m = (x1 + x2) / 2;
      s.appendChild(el('path', { d: 'M' + x1 + ',' + (c1 - h1 / 2) + ' C' + m + ',' + (c1 - h1 / 2) + ' ' + m + ',' + (c2 - h2 / 2) + ' ' + x2 + ',' + (c2 - h2 / 2) + ' L' + x2 + ',' + (c2 + h2 / 2) + ' C' + m + ',' + (c2 + h2 / 2) + ' ' + m + ',' + (c1 + h1 / 2) + ' ' + x1 + ',' + (c1 + h1 / 2) + 'Z', fill: fill, opacity: op }));
    }
    flow(x[0], cy, h(sa), x[1], cy, h(re), NAVY, .3); flow(x[1], cy, h(re), x[2], cy, h(ex), SKY, .45);
    [['Sanctioned', sa, NAVY, ''], ['Released', re, SKY, Math.round(pc(re, sa)) + '% of sanctioned'], ['Utilized', ex, DONE, Math.round(pc(ex, re)) + '% of released']].forEach(function (a, i) {
      s.appendChild(el('rect', { x: x[i] - 4, y: cy - h(a[1]) / 2, width: 8, height: h(a[1]), rx: 3, fill: a[2] }));
      T(s, x[i] - 4, 20, a[0], 12, MUT); T(s, x[i] - 4, 39, rs(a[1]), 15, null, 'start', 700); T(s, x[i] - 4, 54, a[3], 11, MUT);
    });
    if (n) {
      var tot = ds.reduce(function (t, d) { return t + d.u; }, 0), from = cy - h(ex) / 2, avail = H - 80 - (n - 1) * gap, to = 70;
      var hs = ds.map(function (d) { return Math.max(3, Math.min(TH, avail) * d.u / tot); });
      to = cy - (hs.reduce(function (t, v) { return t + v; }, 0) + (n - 1) * 30) / 2;
      to = Math.max(70, to);
      var step = n > 1 ? 30 : 0;
      ds.forEach(function (d, i) {
        var hh = h(ex) * d.u / tot, mid = to + hs[i] / 2;
        flow(x[2], from + hh / 2, hh, x[3], mid, hs[i], DONE, .35);
        s.appendChild(el('rect', { x: x[3], y: to, width: 8, height: hs[i], rx: 3, fill: DONE }));
        T(s, x[3] + 16, mid - 2, d.d, 12.5, null, 'start', 650); T(s, x[3] + 16, mid + 13, rs(d.u) + ' utilized', 11, MUT);
        from += hh; to += hs[i] + step;
      });
      s.setAttribute('height', Math.max(H, to + 10));
    } else T(s, x[3], cy, 'No district figures', 12, MUT);
    host.appendChild(s);
  }

  function road(host, r, W) {
    var p = r.p; W = Math.max(W, 620);
    var H = 270, L = 50, R = W - 50, y = 110, ph = Math.max(0, Math.min(100, num(p.ph))), today = new Date();
    var span = Math.max(1, r.e - r.s), passed = Math.max(0, Math.min(1, (today - r.s) / span));
    function x(f) { return L + f * (R - L); }
    var s = el('svg', { width: W, height: H, role: 'img', 'aria-label': 'Project road from start to completion' });
    s.appendChild(el('rect', { x: L, y: y - 16, width: R - L, height: 32, rx: 16, fill: '#8b95ab', opacity: .35 }));
    if (ph > 0) s.appendChild(el('rect', { x: L, y: y - 16, width: Math.max(32, x(ph / 100) - L), height: 32, rx: 16, fill: DONE }));
    s.appendChild(el('line', { x1: L + 14, x2: R - 14, y1: y, y2: y, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '12 10' }));
    var first = r.s.getFullYear() + 1, last = r.e.getFullYear(), every = Math.max(1, Math.ceil((last - first + 1) / 10));
    for (var yr = first; yr <= last; yr += every) {
      var fx = x((new Date(yr, 0, 1) - r.s) / span);
      s.appendChild(el('line', { x1: fx, x2: fx, y1: y - 16, y2: y - 40, style: 'stroke:var(--mut)' }));
      s.appendChild(el('path', { d: 'M' + fx + ',' + (y - 40) + ' l18,5 l-18,6 z', fill: ONG }));
      T(s, fx, y - 44, String(yr), 11, MUT, 'middle');
    }
    [[L, 'Start', dt(r.s), 'start'], [R, 'Completion', dt(r.e), 'end']].forEach(function (a) { T(s, a[0], y + 36, a[1], 11, MUT, a[3]); T(s, a[0], y + 52, a[2], 12.5, null, a[3], 650); });
    if (today >= r.s && today <= r.e) {
      var tx = x(passed);
      s.appendChild(el('line', { x1: tx, x2: tx, y1: 28, y2: y + 20, stroke: '#e76f51', 'stroke-width': 2.5 }));
      T(s, tx, 20, 'Today', 12, 'fill:#e76f51', 'middle', 700);
    }
    T(s, W / 2, y + 40, Math.round(ph) + '% work done', 16, null, 'middle', 700);
    T(s, W / 2, y + 57, Math.round(passed * 100) + '% of planned time has passed', 11, MUT, 'middle');
    var bw = Math.min(190, (W - 80) / 3);
    [['Sanctioned', p.sa, NAVY], ['Released', p.re, SKY], ['Utilized', p.ex, DONE]].forEach(function (a, i) {
      var cx = W / 2 + (i - 1) * (bw + 16);
      s.appendChild(el('rect', { x: cx - bw / 2, y: 188, width: bw, height: 52, rx: 9, fill: a[2] }));
      s.appendChild(el('rect', { x: cx - 3, y: 240, width: 6, height: 14, fill: '#8b95ab' }));
      T(s, cx, 208, a[0], 11.5, 'fill:#fff', 'middle'); T(s, cx, 228, rs(a[1]), 14, 'fill:#fff', 'middle', 700);
    });
    T(s, W / 2, 267, 'Money signs show totals to date; they are not tied to points on the road.', 10.5, MUT, 'middle');
    host.appendChild(s);
  }

  function rings(host, r) {
    var p = r.p, list = [['Released of sanctioned', pc(p.re, p.sa), SKY, rs(p.re)], ['Utilized of sanctioned', pc(p.ex, p.sa), DONE, rs(p.ex)], ['Physical progress', num(p.ph), ONG, 'work done']];
    var s = el('svg', { width: 300, height: 300, viewBox: '0 0 300 300', role: 'img', 'aria-label': 'Activity rings' });
    list.forEach(function (a, i) {
      var rad = 132 - i * 27, len = 2 * Math.PI * rad, v = Math.max(0, Math.min(100, a[1]));
      s.appendChild(el('circle', { cx: 150, cy: 150, r: rad, fill: 'none', stroke: a[2], 'stroke-width': 21, opacity: .18 }));
      if (v > 0) s.appendChild(el('circle', { cx: 150, cy: 150, r: rad, fill: 'none', stroke: a[2], 'stroke-width': 21, 'stroke-linecap': 'round', 'stroke-dasharray': len * v / 100 + ' ' + len, transform: 'rotate(-90 150 150)' }));
    });
    T(s, 150, 140, 'Sanctioned', 11, MUT, 'middle'); T(s, 150, 158, '₹' + n1(p.sa), 16, null, 'middle', 700); T(s, 150, 173, 'Cr', 11, MUT, 'middle');
    var wrap = document.createElement('div'); wrap.className = 'ar-rg'; wrap.appendChild(s);
    var lg = document.createElement('div');
    lg.innerHTML = list.map(function (a) { return '<div class="ar-rl"><i style="background:' + a[2] + '"></i><div><b>' + Math.round(a[1]) + '%</b> ' + a[0] + '<div class="sub2" style="margin:0">' + a[3] + '</div></div></div>'; }).join('');
    wrap.appendChild(lg); host.appendChild(wrap);
  }

  function view() {
    var h = $('#ar-view'); if (!h) return;
    var r = ROWS.filter(function (x) { return x.p.id === SELID; })[0];
    if (!r) { SELID = null; h.innerHTML = ''; return; }
    var p = r.p;
    h.innerHTML = '<div class="ar-vw"><div class="ar-top"><div><h2>' + E(p.t) + '</h2><div class="sub2"><span style="color:' + col(p) + '">●</span> ' + E(p.s) + ' · ' + E(p.st) + ' · ' + E(p.dp || 'Department not stated') + ' · Agency: ' + E(p.ag || 'Not stated') + '</div></div><button type="button" class="ar-btn" id="ar-x">Close</button></div>' +
      '<div class="ar-tabs">' + [['river', 'Money river'], ['road', 'Project road'], ['rings', 'Rings']].map(function (a) { return '<button type="button" class="ar-btn" data-v="' + a[0] + '" aria-pressed="' + (VIEW === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div><div class="ar-sc" id="ar-body"></div></div>';
    $('#ar-x').onclick = closeView;
    h.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.getAttribute('data-v'); view(); }; });
    var body = $('#ar-body'), W = body.clientWidth;
    if (VIEW === 'river') river(body, r, W); else if (VIEW === 'road') road(body, r, W); else rings(body, r);
  }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !$('#ar-view')) return; if (SELID) closeView(); else if (FS) full(false); });
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && FS && $('#ar-host')) full(false); });
    addEventListener('resize', function () { if (FS && $('#ar-host')) draw(false); });
    $('#tabs').addEventListener('click', function () { document.body.style.overflow = ''; });
    $('#tabs').addEventListener('click', hideTip);
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('#ar-host')) draw(false); }, 250); });
  }

  // ---------- the arches ----------
  var FS = false;
  function full(on) {
    FS = on; document.body.style.overflow = on ? 'hidden' : ''; draw(false);
  }
  function draw(animate) {
    var v = $('#v'), rows = [], miss = 0;
    hideTip();
    LP.forEach(function (p) {
      var r = RB[p.id] || {}, s = pd(r['Start Date']), e = pd(r['Current Completion']) || pd(r['Scheduled Completion']);
      if (!s || !e) { miss++; return; }
      rows.push({ p: p, s: s, e: e < s ? s : e, done: p.st === 'Completed' });
    });
    var lg = '<span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + ';opacity:.25"></i>planned span</span><span><i style="width:18px;height:6px;border-radius:3px;background:' + NAVY + '"></i>physical progress</span><span><i style="width:9px;height:9px;border-radius:50%;background:' + NAVY + '"></i>start</span><span><i style="width:11px;height:11px;border-radius:50%;background:' + DONE + '"></i>✓ completed</span><span><i style="width:11px;height:11px;border-radius:50%;border:2px solid ' + ONG + '"></i>not yet completed, completion date</span>' +
      uniq(rows.map(function (r) { return r.p.s; })).map(function (s) { return '<span><i style="width:10px;height:10px;border-radius:3px;background:' + col({ s: s }) + '"></i>' + E(s) + '</span>'; }).join('');
    var nd = rows.filter(function (r) { return r.done; }).length;
    v.innerHTML = '<div class="grid"><div class="card c12' + (FS ? ' ar-max' : '') + '"><div class="ar-top"><div><h2>Project arcs: start to completion across the years</h2><div class="sub2">Arches above the year line are completed projects (' + nd + '), arches below are not yet completed (' + (rows.length - nd) + '). A higher arch means a longer project, a thicker line a bigger sanctioned amount. Click a dot or arch to open that project below, or a year to highlight it.</div></div><button class="ar-btn" id="ar-re">↺ Replay</button></div>' +
      '<div class="ar-lg">' + lg + '</div><div class="ar-sc"><div id="ar-host"></div></div><div id="ar-view"></div><div id="ar-fp"></div>' +
      (miss ? '<div class="sub2" style="margin:10px 0 0">' + miss + (miss === 1 ? ' project' : ' projects') + ' without a start or completion date ' + (miss === 1 ? 'is' : 'are') + ' not shown.</div>' : '') + '</div></div>';
    $('#ar-re').onclick = function () { draw(true); };
    var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'ar-btn ar-full'; fb.textContent = FS ? '✕ Exit full screen' : '⛶ Full screen';
    $('#ar-re').parentNode.insertBefore(fb, $('#ar-re'));
    fb.onclick = function () {
      full(!FS);
      var d = document, el2 = d.documentElement;
      try { var q = FS ? el2.requestFullscreen && el2.requestFullscreen() : d.fullscreenElement && d.exitFullscreen(); if (q && q.catch) q.catch(function () { }); } catch (e) { }
    };
    var host = $('#ar-host');
    ROWS = rows; SVG = null;
    if (!rows.length) { host.innerHTML = '<div class="sub2">' + (LP.length ? 'No project dates to show.' : 'No projects match the current filters.') + '</div>'; return; }

    var today = new Date();
    var Y0 = Math.min.apply(null, rows.map(function (r) { return r.s.getFullYear(); }).concat([today.getFullYear()]));
    var Y1 = Math.max.apply(null, rows.map(function (r) { return r.e.getFullYear(); }).concat([today.getFullYear()])) + 1;
    if (YEAR !== null && (YEAR < Y0 || YEAR >= Y1)) YEAR = null;
    var W = Math.max(host.parentElement.clientWidth, (Y1 - Y0) * 90, 900), H = Math.round(Math.max(680, Math.min(820, W * .62))), ml = 20, mr = 20, top = 78, bot = 24;
    var ay = top + (H - top - bot) / 2, yTop = top + 6, yBot = H - bot, t0 = new Date(Y0, 0, 1), t1 = new Date(Y1, 0, 1);
    if (FS) { W = host.parentElement.clientWidth; H = Math.max(420, innerHeight - host.parentElement.getBoundingClientRect().top - 10); ay = top + (H - top - bot) / 2; yBot = H - bot; }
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
        n.addEventListener('mousemove', function (ev) { showTip('<b>' + E(cut(p.t, 90)) + '</b><br>' + dt(r.s) + ' → ' + dt(r.e) + '<br>Sanctioned ' + n1(p.sa) + ' · Utilized ' + n1(p.ex) + ' · ' + Math.round(p.ph) + '% done<br><i>Click to open below</i>', ev); });
        n.addEventListener('mouseleave', function () { hover = null; dim(); hideTip(); });
        n.addEventListener('click', function () { openView(p.id, true); });
      });
      m.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openView(p.id, true); } });
    });
    host.appendChild(svg);
    SVG = svg; view(); mark();
    dim();
    if (YEAR !== null) {
      var list = rows.filter(function (r) { return fset.indexOf(r.p.id) >= 0; }), c = yearCounts(YEAR), fp = $('#ar-fp');
      fp.innerHTML = '<h2 style="margin-top:10px">' + YEAR + ': ' + c[0] + ' started · ' + c[1] + ' completed · ' + c[2] + ' to complete <button class="ar-btn" id="ar-clr">Clear</button></h2><div class="ar-chips">' +
        list.map(function (r, i) { return '<button class="ar-btn" data-pid="' + E(r.p.id) + '" data-i="' + i + '"><span style="color:' + col(r.p) + '">●</span> ' + E(cut(r.p.t, 48)) + ' · ₹' + F(r.p.sa) + ' Cr</button>'; }).join('') + '</div>';
      $('#ar-clr').onclick = function () { YEAR = null; draw(false); };
      fp.querySelectorAll('.ar-chips button').forEach(function (b) { b.onclick = function () { openView(list[+b.getAttribute('data-i')].p.id, true); }; });
    }
  }

  V.ar = function (P) {
    FS = false; document.body.style.overflow = '';
    css(); bind(); LP = P;
    RB = {}; DF = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    draw(true);
  };
})();
