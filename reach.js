'use strict';
// Reach tab: cumulative coverage. Each sector has a heading, a divider and equal cards; a card branches into district boxes.
// Figures come from window.DRAW.coverage (sum of all monthly values). No targets are shown.
(function () {
  var OPEN = null, BOUND = false, MODE = 'd';
  var IC = {
    home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6',
    people: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 20c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5M16 5a3 3 0 0 1 0 5.8M17.5 14.8c2.2.6 3.5 2.4 3.5 5.2',
    school: 'M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v5c3 2.6 8 2.6 11 0v-5M21.5 9v6',
    book: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13',
    building: 'M4 21V5l8-2v18M12 8l8 2v11M2.500 21h19M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2',
    stadium: 'M3 8c0-1.700 4-3 9-3s9 1.300 9 3-4 3-9 3-9-1.300-9-3zM3 8v8c0 1.700 4 3 9 3s9-1.300 9-3V8M8 11v7.500M16 11v7.500',
    air: 'M3 8h10a2.500 2.500 0 1 0-2.500-2.500M3 12h15a2.500 2.500 0 1 1-2.500 2.500M3 16h8a2.500 2.500 0 1 1-2.500 2.500',
    drop: 'M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z',
    health: 'M9 3.500h6V9h5.500v6H15v5.500H9V15H3.500V9H9z',
    road: 'M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3',
    leaf: 'M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10',
    work: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
    star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800-4.300-4.100 5.900-.8z'
  };
  var RULES = [[/household|house|\bhh\b/i, 'home'], [/stadium|sport|play/i, 'stadium'], [/caaqms|air|pollution/i, 'air'], [/kgbv|hostel|building|centre|center/i, 'building'],
    [/oav|librar|book|classroom/i, 'book'], [/school|college|student/i, 'school'], [/hospital|health|bed|medical|ambulance/i, 'health'], [/road|bridge|\bkm\b/i, 'road'],
    [/water|drink|irrigat/i, 'drop'], [/tree|plant|forest|environment|hectare/i, 'leaf'], [/skill|train|livelihood|employ|youth/i, 'work'], [/beneficiar|person|people|women|children|farmer/i, 'people'], [/education/i, 'school']];
  function icon(text, sector) {
    var t = [text, sector], i, j;
    for (j = 0; j < t.length; j++) for (i = 0; i < RULES.length; i++) if (RULES[i][0].test(t[j])) return RULES[i][1];
    return 'star';
  }
  function svg(k, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>'; }
  function fm(x) { return Number(x).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }

  function css() {
    if (document.getElementById('rc-css')) return;
    var s = document.createElement('style'); s.id = 'rc-css';
    s.textContent = [
      'main:has(.rc-wrap)>#kpis{display:none}',
      '.rc-wrap{display:flex;flex-direction:column;gap:28px}',
      '.rc-sec h2{font-size:18px;font-weight:700;margin:0;padding-bottom:8px;border-bottom:2px solid}',
      '.rc-grid{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:row dense;gap:14px;margin-top:14px}',
      '.rc-card{display:flex;flex-direction:column;justify-content:space-between;gap:12px;min-height:128px;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;cursor:pointer;color:var(--ink);font:inherit;min-width:0}',
      '.rc-card:hover{box-shadow:var(--sh);border-color:#059669}.rc-card[aria-expanded="true"]{border:2px solid #059669;padding:15px}',
      '.rc-top{display:flex;gap:14px;align-items:center}.rc-ic{flex:none;width:52px;height:52px;border-radius:12px;display:grid;place-items:center;position:relative;overflow:hidden}.rc-ic i{position:absolute;inset:0;opacity:.09}.rc-ic svg{position:relative}',
      '.rc-v{display:block;font-size:26px;font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums}.rc-v small{font-size:11px;font-weight:600;color:var(--mut);margin-left:5px}',
      '.rc-l{display:block;font-size:12.5px;font-weight:600}.rc-ft{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--mut)}.rc-ft b{font-weight:600;color:#059669;white-space:nowrap}',
      '.rc-tree{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:34px 14px;padding:24px 0 6px 26px}',
      '.rc-box{position:relative;background:var(--card);border:2px dotted #059669;border-radius:12px;padding:11px 14px;min-width:0}',
      '.rc-box span{display:block;font-size:12px;color:var(--mut)}.rc-box b{display:block;font-size:19px;margin:2px 0 6px;font-variant-numeric:tabular-nums}',
      '.rc-box .b{height:9px;border-radius:5px;background:rgba(5,150,105,.14)}.rc-box .b i{display:block;height:100%;border-radius:5px;background:#059669}',
      '.rc-sw{grid-column:1/-1;display:flex;gap:6px;margin-bottom:-6px;justify-self:start;position:relative;z-index:1}.rc-sw button{font:inherit;font-size:12px;font-weight:600;padding:5px 14px;border-radius:99px;border:1px solid #059669;background:var(--card);color:var(--ink);cursor:pointer}.rc-sw button[aria-pressed="true"]{background:#047857;color:#fff}',
      '.rc-box{z-index:1;align-self:start}.rc-box .rc-pt{font-weight:600;color:var(--ink);line-height:1.35}.rc-pd{display:grid;grid-template-columns:78px minmax(0,1fr) auto;gap:6px;align-items:center;margin-top:5px}.rc-box .rc-pd span{font-size:11px}.rc-pd em{font-style:normal;font-size:11px;font-weight:600;text-align:right}',
      '.rc-wire .rc-spark{fill:#10b981;filter:drop-shadow(0 0 5px #10b981)}',
      '.rc-wire{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.rc-wire path{fill:none;stroke:#059669;stroke-width:2.4;stroke-dasharray:1 6;stroke-linecap:round}.rc-wire circle{fill:#059669}',
      '@media(max-width:1050px){.rc-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:780px){.rc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.rc-grid{grid-template-columns:minmax(0,1fr)}}'
    ].join('');
    document.head.appendChild(s);
  }

  // one green line leaves the card and branches to every box; boxes float and sparks travel the lines
  var NS = 'http://www.w3.org/2000/svg';
  function make(tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function wire() {
    document.querySelectorAll('.rc-wire').forEach(function (n) { n.remove(); });
    var tree = document.querySelector('.rc-tree'); if (!tree) return;
    var grid = tree.parentElement, card = grid.querySelector('.rc-card[aria-expanded="true"]'); if (!card) return;
    var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var boxes = Array.prototype.slice.call(tree.querySelectorAll('.rc-box'));
    var clock = boxes.map(function (b, i) { return i * 1300; });
    var s = make('svg', { 'class': 'rc-wire', 'aria-hidden': 'true' }), path = make('path', {});
    s.appendChild(path);
    var start = make('circle', { r: 4 }); s.appendChild(start);
    var dots = boxes.map(function () { var o = make('circle', { r: 4 }); s.appendChild(o); return o; });
    var sparks = still ? [] : boxes.map(function () { var o = make('circle', { r: 3.5, 'class': 'rc-spark' }); s.appendChild(o); return o; });
    grid.appendChild(s);
    function along(pts, f) {
      var len = [], tot = 0, i;
      for (i = 1; i < pts.length; i++) { len.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); tot += len[i - 1]; }
      var at = f * tot;
      for (i = 0; i < len.length; i++) {
        if (at <= len[i] || i === len.length - 1) { var k = len[i] ? at / len[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
        at -= len[i];
      }
      return pts[0];
    }
    var last = null;
    function frame(t) {
      var dt = last === null ? 0 : t - last; last = t;
      var cx = card.offsetLeft + card.offsetWidth / 2, cy = card.offsetTop + card.offsetHeight, spine = 8, rows = {};
      var pos = boxes.map(function (b, i) {
        if (!still && !b.matches(':hover') && !b.matches(':focus-within')) clock[i] += dt;
        var dx = still ? 0 : Math.sin(clock[i] / 1100) * 3, dy = still ? 0 : Math.cos(clock[i] / 900) * 3.5;
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        var row = b.offsetTop, x = b.offsetLeft + b.offsetWidth / 2;
        (rows[row] || (rows[row] = [])).push(x);
        return { row: row, x: x, tx: x + dx, ty: row + dy };
      });
      var ys = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }), bus0 = ys[0] - 16, d = 'M' + cx + ' ' + cy + 'V' + bus0;
      ys.forEach(function (y, i) {
        var bus = y - 16, hi = Math.max.apply(null, rows[y]), lo = Math.min.apply(null, rows[y]);
        if (i === 0) d += 'M' + Math.min(lo, cx, ys.length > 1 ? spine : lo) + ' ' + bus + 'H' + Math.max(hi, cx);
        else d += 'M' + spine + ' ' + bus0 + 'V' + bus + 'H' + hi;
      });
      pos.forEach(function (p, i) {
        var bus = p.row - 16;
        d += 'M' + p.x + ' ' + bus + 'L' + p.tx + ' ' + p.ty;
        dots[i].setAttribute('cx', p.tx); dots[i].setAttribute('cy', p.ty);
        if (still) return;
        var pts = [[cx, cy], [cx, bus0]];
        if (p.row !== ys[0]) pts.push([spine, bus0], [spine, bus]);
        pts.push([p.x, bus], [p.tx, p.ty]);
        var f = (t / 2400 + i * .17) % 1, q = along(pts, f);
        sparks[i].setAttribute('cx', q[0]); sparks[i].setAttribute('cy', q[1]);
        var glow = f > .82 ? (f - .82) / .18 : f < .18 ? 1 - f / .18 : 0;
        boxes[i].style.boxShadow = '0 0 ' + (6 + 16 * glow) + 'px rgba(16,185,129,' + (.12 + .4 * glow) + ')';
      });
      path.setAttribute('d', d); start.setAttribute('cx', cx); start.setAttribute('cy', cy);
      s.setAttribute('width', grid.clientWidth); s.setAttribute('height', grid.clientHeight);
    }
    frame(performance.now());
    if (!still) (function loop(t) { if (!s.isConnected) return; if (t) frame(t); requestAnimationFrame(loop); })();
  }

  V.rc = function (P) {
    css();
    if (!BOUND) { BOUND = true; addEventListener('resize', wire); }
    var by = {}, secs = {}, host = $('#v');
    P.forEach(function (p) { by[p.id] = p; });
    (DRAW.coverage || []).forEach(function (r) {
      var p = by[r['Project ID']], val = +r['Value'], d = canon(r['District']);
      if (!p || !isFinite(val) || !val || (FL.d && !same(d, FL.d))) return;
      var sec = secs[p.s] || (secs[p.s] = {}), key = r['Indicator'] + '|' + r['Unit'];
      var it = sec[key] || (sec[key] = { n: String(r['Indicator']), u: String(r['Unit'] || ''), v: 0, ids: {}, d: {} });
      it.v += val; it.ids[p.id] = 1;
      var pj = (it.pr || (it.pr = {}))[p.id] || (it.pr[p.id] = { t: p.t, v: 0, d: {} }), pdn = d || 'District not stated';
      pj.v += val; pj.d[pdn] = (pj.d[pdn] || 0) + val;
      var dn = d || 'District not stated'; it.d[dn] = (it.d[dn] || 0) + val;
    });
    var names = Object.keys(secs).sort(function (a, b) { return D.sec.indexOf(a) - D.sec.indexOf(b); });
    if (!names.length) { host.innerHTML = '<div class="rc-wrap"><div class="card"><h2>Reach</h2><div class="sub2">No coverage figures to show' + (FL.s || FL.t || FL.d ? ' for the current filters. Press Reset to see everything.' : ' yet.') + '</div></div></div>'; return; }
    var TONE = ['#3f6fb0', '#6f63b8', '#2f7d4f', '#a06a1c', '#b25a45', '#2a7f8c'], items = [];
    function unit(u) { return /^number$/i.test(u) ? '' : /^person/i.test(u) ? 'persons' : u; }
    host.innerHTML = '<div class="rc-wrap">' + names.map(function (s) {
      var c = TONE[Math.max(0, D.sec.indexOf(s)) % TONE.length];
      var list = Object.keys(secs[s]).map(function (k) { return secs[s][k]; }).sort(function (a, b) { return b.v - a.v; });
      return '<section class="rc-sec"><h2 style="border-color:' + c + '">' + E(s) + '</h2><div class="rc-grid">' + list.map(function (it) {
        var i = items.push({ it: it, key: s + '|' + it.n + '|' + it.u }) - 1, n = Object.keys(it.ids).length;
        return '<button type="button" class="rc-card" data-i="' + i + '" aria-expanded="false"><span class="rc-top"><span class="rc-ic" style="color:' + c + '"><i style="background:' + c + '"></i>' + svg(icon(it.n, s), 30) + '</span><span style="min-width:0"><span class="rc-v">' + fm(it.v) + '<small>' + E(unit(it.u)) + '</small></span><span class="rc-l">' + E(it.n) + '</span></span></span><span class="rc-ft"><span>Across ' + n + (n === 1 ? ' project' : ' projects') + '</span><b>By district ▾</b></span></button>';
      }).join('') + '</div></section>';
    }).join('') + '<div class="sub2" style="margin:0">Cumulative figures' + (FL.d ? ' for ' + E(FL.d) : '') + '. Totals are added project by project, so the same household, person or school may be counted under more than one project.</div></div>';

    var cards = host.querySelectorAll('.rc-card');
    function close() {
      host.querySelectorAll('.rc-tree,.rc-wire').forEach(function (n) { n.remove(); });
      cards.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); o.querySelector('b').textContent = 'By district ▾'; });
    }
    function keys(o, val) { return Object.keys(o).sort(function (a, b) { return val(o[b]) - val(o[a]); }); }
    function bar(v, mx) { return '<div class="b"><i style="width:' + Math.max(2, v / mx * 100) + '%"></i></div>'; }
    function show(card) {
      var it = items[+card.getAttribute('data-i')].it, boxes;
      if (MODE === 'd') {
        var ds = keys(it.d, Number), mx = it.d[ds[0]] || 1;
        boxes = ds.map(function (d) { return '<div class="rc-box"><span>' + E(d) + '</span><b>' + fm(it.d[d]) + '</b>' + bar(it.d[d], mx) + '</div>'; });
      } else {
        boxes = keys(it.pr, function (p) { return p.v; }).map(function (id) {
          var p = it.pr[id], ds = keys(p.d, Number), mx = p.d[ds[0]] || 1;
          return '<div class="rc-box"><span class="rc-pt">' + E(p.t) + '</span><b>' + fm(p.v) + '</b>' + ds.map(function (d) {
            return '<div class="rc-pd"><span>' + E(d) + '</span>' + bar(p.d[d], mx) + '<em>' + fm(p.d[d]) + '</em></div>';
          }).join('') + '</div>';
        });
      }
      card.setAttribute('aria-expanded', 'true'); card.querySelector('b').textContent = 'Hide ▴';
      card.insertAdjacentHTML('afterend', '<div class="rc-tree"><div class="rc-sw">' + [['d', 'By district'], ['p', 'By project']].map(function (m) {
        return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (MODE === m[0]) + '">' + m[1] + '</button>';
      }).join('') + '</div>' + boxes.join('') + '</div>');
      card.parentElement.querySelectorAll('.rc-sw button').forEach(function (b) {
        b.onclick = function () { MODE = b.getAttribute('data-m'); close(); show(card); };
      });
      wire();
    }
    cards.forEach(function (card) {
      var key = items[+card.getAttribute('data-i')].key;
      card.onclick = function () { var was = OPEN === key; close(); OPEN = was ? null : key; if (!was) show(card); };
    });
    cards.forEach(function (card) { if (items[+card.getAttribute('data-i')].key === OPEN) show(card); });
  };
})();
