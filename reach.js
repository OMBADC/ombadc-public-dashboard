'use strict';
// Reach tab: cumulative coverage in icon story bands, one band per sector.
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
  function unit(u) { return /^number$/i.test(u) ? '' : /^hh$/i.test(u) ? 'households' : /^person/i.test(u) ? 'people' : u; }

  function css() {
    if (document.getElementById('rc-css')) return;
    var s = document.createElement('style'); s.id = 'rc-css';
    s.textContent = [
      'main:has(.rc-wrap)>#kpis{display:none}',
      '.rc-wrap{display:flex;flex-direction:column;gap:14px}',
      '.rc-band{display:grid;grid-template-columns:190px minmax(0,1fr);background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}',
      '.rc-head{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px 14px;text-align:center;color:#fff}',
      '.rc-head span{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.2);box-shadow:0 0 0 8px rgba(255,255,255,.1)}',
      '.rc-head b{font-size:14.5px;line-height:1.3;text-shadow:0 1px 2px rgba(0,0,0,.25)}',
      '.rc-body{padding:12px;min-width:0}.rc-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}',
      '.rc-item{display:flex;gap:12px;align-items:center;text-align:left;background:none;border:1px solid transparent;border-radius:14px;padding:12px;cursor:pointer;color:var(--ink);font:inherit;min-width:0}',
      '.rc-item:hover{background:rgba(128,140,170,.09)}.rc-item[aria-expanded="true"]{border-color:currentColor;background:rgba(128,140,170,.09)}',
      '.rc-ic{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;position:relative;overflow:hidden}.rc-ic i{position:absolute;inset:0;opacity:.15}.rc-ic svg{position:relative}',
      '.rc-v{display:block;font-size:27px;font-weight:700;letter-spacing:-.02em;line-height:1.15;font-variant-numeric:tabular-nums}.rc-v small{font-size:11.5px;font-weight:600;color:var(--mut);letter-spacing:0;margin-left:5px}',
      '.rc-l{display:block;font-size:12.5px;font-weight:600}.rc-n{display:block;font-size:11px;color:var(--mut)}',
      '.rc-split{border-top:1px solid var(--line);margin-top:10px;padding:12px}.rc-row{display:grid;grid-template-columns:100px minmax(0,1fr) 96px;gap:10px;align-items:center;margin:7px 0;font-size:12.5px}',
      '.rc-row .b{height:11px;border-radius:6px;background:rgba(128,140,170,.18)}.rc-row .b i{display:block;height:100%;border-radius:6px}.rc-row b{text-align:right;font-variant-numeric:tabular-nums}',
      '@media(max-width:700px){.rc-band{grid-template-columns:minmax(0,1fr)}.rc-head{flex-direction:row;justify-content:flex-start;padding:12px 16px;text-align:left}.rc-head span{width:52px;height:52px;box-shadow:none}.rc-items{grid-template-columns:minmax(0,1fr)}}'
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
    var items = [];
    var html = names.map(function (s) {
      var c = PAL[(Math.max(0, D.sec.indexOf(s)) + 1) % PAL.length];
      var list = Object.keys(secs[s]).map(function (k) { return secs[s][k]; }).sort(function (a, b) { return b.v - a.v; });
      return '<section class="rc-band"><div class="rc-head" style="background:linear-gradient(150deg,' + c + ',' + c + 'cc)"><span>' + svg(icon('', s), 46) + '</span><b>' + E(s) + '</b></div><div class="rc-body"><div class="rc-items">' +
        list.map(function (it) {
          var i = items.push({ it: it, c: c, s: s }) - 1, n = Object.keys(it.ids).length;
          return '<button type="button" class="rc-item" data-i="' + i + '" aria-expanded="false"><span class="rc-ic" style="color:' + c + '"><i style="background:' + c + '"></i>' + svg(icon(it.n, s), 27) + '</span><span style="min-width:0"><span class="rc-v"><span class="rc-num">' + fm(it.v) + '</span><small>' + E(/household/i.test(it.n) && /^hh$/i.test(it.u) ? '' : unit(it.u)) + '</small></span><span class="rc-l">' + E(it.n) + '</span><span class="rc-n">Across ' + n + (n === 1 ? ' project' : ' projects') + '</span></span></button>';
        }).join('') + '</div><div class="rc-sp"></div></div></section>';
    }).join('');
    host.innerHTML = '<div class="rc-wrap"><div><h2 style="font-size:19px">Reach: what has been covered so far</h2><div class="sub2">Cumulative figures' + (FL.d ? ' for ' + E(FL.d) : '') + '. Click a figure to see it by district.</div></div>' + html +
      '<div class="sub2">Totals are added project by project, so the same household, person or school may be counted under more than one project.</div></div>';

    var btns = host.querySelectorAll('.rc-item');
    function show(b) {
      var x = items[+b.getAttribute('data-i')], it = x.it, band = b.closest('.rc-band'), sp = band.querySelector('.rc-sp');
      var ds = Object.keys(it.d).sort(function (a, c) { return it.d[c] - it.d[a]; }), mx = it.d[ds[0]] || 1;
      b.setAttribute('aria-expanded', 'true');
      sp.innerHTML = '<div class="rc-split"><h2>' + E(it.n) + ' by district</h2>' + ds.map(function (d) {
        return '<div class="rc-row"><span>' + E(d) + '</span><div class="b"><i style="width:' + Math.max(1, it.d[d] / mx * 100) + '%;background:' + x.c + '"></i></div><b>' + fm(it.d[d]) + '</b></div>';
      }).join('') + '</div>';
    }
    btns.forEach(function (b) {
      var x = items[+b.getAttribute('data-i')], key = x.s + '|' + x.it.n + '|' + x.it.u;
      b.onclick = function () {
        var was = OPEN === key;
        btns.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
        host.querySelectorAll('.rc-sp').forEach(function (o) { o.innerHTML = ''; });
        OPEN = was ? null : key; if (!was) show(b);
      };
      if (OPEN === key) show(b);
    });

    // count up
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var nums = host.querySelectorAll('.rc-num'), t0 = null;
    requestAnimationFrame(function step(t) {
      if (tok !== TOK) return;
      if (t0 === null) t0 = t;
      var f = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - f, 3);
      nums.forEach(function (n, i) { var v = items[i].it.v; n.textContent = fm(f < 1 ? Math.round(v * e) : v); });
      if (f < 1) requestAnimationFrame(step);
    });
  };
})();
