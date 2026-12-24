'use strict';
// Reach tab: cumulative coverage as a bold poster: households as the hero, other figures as colour tiles.
// Figures come from window.DRAW.coverage (sum of all monthly values). No targets are shown.
(function () {
  var OPEN = null, TOK = 0;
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
      '.rc-wrap{display:flex;flex-direction:column;gap:14px}',
      '.rc-hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:28px;align-items:center;border-radius:24px;padding:30px 34px;color:#fff;background:linear-gradient(120deg,#1c2f52,#27406b 45%,#2a9d8f);box-shadow:0 16px 40px rgba(28,47,82,.25)}',
      '.rc-hero .big{font-size:clamp(46px,7vw,88px);font-weight:700;line-height:1;letter-spacing:-.035em;font-variant-numeric:tabular-nums;margin:8px 0}',
      '.rc-hero h3{margin:0;font-size:18px}.rc-hero p{margin:4px 0 0;font-size:12.5px;opacity:.8}.rc-hero svg.art{display:block;width:100%;max-width:420px;margin-top:14px}',
      '.rc-hd{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:16px 18px}',
      '.rc-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));grid-auto-flow:row dense;gap:14px}',
      '.rc-tile{position:relative;overflow:hidden;text-align:left;border:0;border-radius:20px;padding:18px;min-height:178px;cursor:pointer;color:#fff;font:inherit;display:flex;flex-direction:column;justify-content:space-between;gap:10px;box-shadow:0 8px 22px rgba(28,39,64,.14);transition:transform .2s,box-shadow .2s;min-width:0}',
      '.rc-tile:hover{transform:translateY(-4px);box-shadow:0 16px 30px rgba(28,39,64,.22)}.rc-tile[aria-expanded="true"]{outline:3px solid var(--ink);outline-offset:2px}',
      '.rc-tile .ghost{position:absolute;right:-18px;bottom:-22px;opacity:.16;pointer-events:none}',
      '.rc-badge{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.22)}',
      '.rc-v{display:block;font-size:38px;font-weight:700;letter-spacing:-.03em;line-height:1.05;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,.2)}',
      '.rc-l{display:block;font-size:13.5px;font-weight:650;margin-top:3px;text-shadow:0 1px 2px rgba(0,0,0,.25)}.rc-n{display:block;font-size:11px;opacity:.9}',
      '.rc-split{grid-column:1/-1;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px}',
      '.rc-row{display:grid;grid-template-columns:100px minmax(0,1fr) 90px;gap:10px;align-items:center;margin:8px 0;font-size:12.5px}',
      '.rc-row .b{height:11px;border-radius:6px;background:rgba(128,140,170,.2)}.rc-row .b i{display:block;height:100%;border-radius:6px}.rc-row b{text-align:right;font-variant-numeric:tabular-nums}',
      '@media(prefers-reduced-motion:reduce){.rc-tile{transition:none}}',
      '@media(max-width:800px){.rc-hero{grid-template-columns:minmax(0,1fr);padding:22px 18px;gap:18px}.rc-tiles{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.rc-v{font-size:30px}.rc-row{grid-template-columns:86px minmax(0,1fr) 76px}}'
    ].join('');
    document.head.appendChild(s);
  }

  V.rc = function (P) {
    css();
    var by = {}, secs = {}, host = $('#v'), tok = ++TOK;
    P.forEach(function (p) { by[p.id] = p; });
    (DRAW.coverage || []).forEach(function (r) {
      var p = by[r['Project ID']], val = +r['Value'], d = canon(r['District']);
      if (!p || !isFinite(val) || !val || (FL.d && !same(d, FL.d))) return;
      var sec = secs[p.s] || (secs[p.s] = {}), key = r['Indicator'] + '|' + r['Unit'];
      var it = sec[key] || (sec[key] = { n: String(r['Indicator']), u: String(r['Unit'] || ''), v: 0, ids: {}, d: {} });
      it.v += val; it.ids[p.id] = 1;
      var dn = d || 'District not stated'; it.d[dn] = (it.d[dn] || 0) + val;
    });
    var names = Object.keys(secs).sort(function (a, b) { return D.sec.indexOf(a) - D.sec.indexOf(b); });
    if (!names.length) { host.innerHTML = '<div class="rc-wrap"><div class="card"><h2>Reach</h2><div class="sub2">No coverage figures to show' + (FL.s || FL.t || FL.d ? ' for the current filters. Press Reset to see everything.' : ' yet.') + '</div></div></div>'; return; }
    // households (from any sector) are the hero; if there are none, the largest figure is
    var all = [], hh = null;
    names.forEach(function (sn) {
      Object.keys(secs[sn]).forEach(function (k) {
        var it = secs[sn][k];
        if (!/household/i.test(it.n)) { all.push({ it: it, s: sn }); return; }
        if (!hh) hh = { n: it.n, u: it.u, v: 0, ids: {}, d: {} };
        hh.v += it.v;
        Object.keys(it.ids).forEach(function (i) { hh.ids[i] = 1; });
        Object.keys(it.d).forEach(function (d) { hh.d[d] = (hh.d[d] || 0) + it.d[d]; });
      });
    });
    all.sort(function (a, b) { return D.sec.indexOf(a.s) - D.sec.indexOf(b.s) || b.it.v - a.it.v; });
    var hero = hh;
    if (!hero) hero = all.splice(all.reduce(function (m, x, i) { return x.it.v > all[m].it.v ? i : m; }, 0), 1)[0].it;

    function rows(it, c) {
      var ds = Object.keys(it.d).sort(function (a, b) { return it.d[b] - it.d[a]; }), mx = it.d[ds[0]] || 1;
      return ds.map(function (d) {
        return '<div class="rc-row"><span>' + E(d) + '</span><div class="b"><i style="width:' + Math.max(1, it.d[d] / mx * 100) + '%;background:' + c + '"></i></div><b>' + fm(it.d[d]) + '</b></div>';
      }).join('');
    }
    function projects(it) { var n = Object.keys(it.ids).length; return 'Across ' + n + (n === 1 ? ' project' : ' projects'); }
    function houses() {
      var o = '';
      for (var i = 0; i < 9; i++) {
        var x = 6 + i * 45, h = i % 2 ? 0 : 7;
        o += '<g transform="translate(' + x + ',' + h + ')" opacity="' + (0.45 + (i % 3) * 0.2) + '"><path d="M0 22 18 6l18 16" fill="none" stroke="#e9b44c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 21h26v22H5z" fill="#fff"/><path d="M14 43V31h8v12z" fill="#27406b"/></g>';
      }
      return '<svg class="art" viewBox="0 0 410 52" aria-hidden="true">' + o + '</svg>';
    }

    var tiles = all.map(function (x, i) {
      var c = PAL[(Math.max(0, D.sec.indexOf(x.s)) + 1) % PAL.length], it = x.it, k = icon(it.n, x.s);
      x.c = c;
      return '<button type="button" class="rc-tile" data-i="' + i + '" aria-expanded="false" style="background:' + c + ';background:linear-gradient(140deg,' + c + ',color-mix(in srgb,' + c + ' 84%,#1c2740))"><span class="ghost">' + svg(k, 128) + '</span><span class="rc-badge">' + svg(k, 30) + '</span><span><span class="rc-v"><span class="rc-num">' + fm(it.v) + '</span></span><span class="rc-l">' + E(it.n) + '</span><span class="rc-n">' + E(x.s) + ' · ' + projects(it) + '</span></span></button>';
    }).join('');

    host.innerHTML = '<div class="rc-wrap"><div class="rc-hero"><div><h3>' + E(hero.n) + (FL.d ? ' in ' + E(FL.d) : '') + '</h3><div class="big"><span class="rc-num">' + fm(hero.v) + '</span></div><p>Cumulative figure · ' + projects(hero) + '</p>' + (/household/i.test(hero.n) ? houses() : '') + '</div><div class="rc-hd"><h3 style="font-size:13px">By district</h3>' + rows(hero, '#e9b44c') + '</div></div>' +
      (all.length ? '<div class="sub2" style="margin:0">Click a tile to see it by district.</div><div class="rc-tiles">' + tiles + '</div>' : '') +
      '<div class="sub2">Totals are added project by project, so the same household, person or school may be counted under more than one project.</div></div>';

    var btns = host.querySelectorAll('.rc-tile');
    function close() { btns.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); }); host.querySelectorAll('.rc-split').forEach(function (o) { o.remove(); }); }
    function show(b) {
      var x = all[+b.getAttribute('data-i')];
      b.setAttribute('aria-expanded', 'true');
      b.insertAdjacentHTML('afterend', '<div class="rc-split"><h2>' + E(x.it.n) + ' by district <span class="sub2">· ' + E(x.s) + '</span></h2>' + rows(x.it, x.c) + '</div>');
    }
    btns.forEach(function (b) {
      var x = all[+b.getAttribute('data-i')], key = x.s + '|' + x.it.n + '|' + x.it.u;
      b.onclick = function () { var was = OPEN === key; close(); OPEN = was ? null : key; if (!was) show(b); };
      if (OPEN === key) show(b);
    });

    // count up
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var nums = host.querySelectorAll('.rc-num'), vals = [hero.v].concat(all.map(function (x) { return x.it.v; })), t0 = null;
    requestAnimationFrame(function step(t) {
      if (tok !== TOK) return;
      if (t0 === null) t0 = t;
      var f = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - f, 3);
      nums.forEach(function (n, i) { n.textContent = fm(f < 1 ? Math.round(vals[i] * e) : vals[i]); });
      if (f < 1) requestAnimationFrame(step);
    });
  };
})();
