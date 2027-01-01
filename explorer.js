'use strict';
// Explorer tab. Loaded by app.js the first time the tab is opened.
// Four levels: Sector, Department, Projects, Project. Back link, breadcrumb and the browser Back/Forward buttons all work.
// Project details (dates, district-wise funds) come from the same live data link, loaded only when a project is opened.
(function () {
  var RAW = null, RB = {}, DF = {}, LOADING = false, LERR = false;
  var LP = [], NAV = { s: '', d: '', p: '' }, Q = '', SORT = { i: 4, d: -1 }, BOUND = false;
  var SECS = [], DEPS = [], ROWS = [];
  var NAVY = '#27406b', DEPT0 = 'Department not specified';
  var COL = { Ongoing: '#5aa9e6', Completed: '#2a9d8f', 'Not Started': '#8a94a8' };

  // ---------- small helpers ----------
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sm(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function pct(a, b) { return b > 0 ? a / b * 100 : 0; }
  function n2(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rs(x) { return '₹' + n2(x) + ' Cr'; }
  function p1(x) { return num(x).toFixed(1) + '%'; }
  function sec(p) { return p.s || 'Other'; }
  function dep(p) { return p.dp || DEPT0; }
  function stc(s) { return COL[s] || '#8a94a8'; }
  function scol(k) { var i = (typeof D !== 'undefined' && D.sec) ? D.sec.indexOf(k) : -1; return pal(Math.max(0, i) + 1); }
  function pal(i) { return (typeof PAL !== 'undefined' && PAL.length) ? PAL[i % PAL.length] : NAVY; }
  function grp(list, fn) {
    var o = {}, ord = [];
    list.forEach(function (p) { var k = fn(p); if (!o[k]) { o[k] = []; ord.push(k); } o[k].push(p); });
    return ord.map(function (k) { return { k: k, l: o[k] }; });
  }
  function byFunds(a, b) { return sm(b.l, 'sa') - sm(a.l, 'sa'); }
  function stats(l) {
    var s = sm(l, 'sa'), r = sm(l, 're'), u = sm(l, 'ex'), ds = {}, c = {};
    l.forEach(function (p) {
      (p.ds || []).forEach(function (d) { ds[d] = 1; });
      c[p.st || 'Unknown'] = (c[p.st || 'Unknown'] || 0) + 1;
    });
    return { n: l.length, sa: s, re: r, ex: u, ph: l.length ? sm(l, 'ph') / l.length : 0, sp: pct(u, s), ab: pct(u, r), nd: Object.keys(ds).length, c: c };
  }
  function tile(label, value) { return '<div><span>' + label + '</span><b>' + value + '</b></div>'; }
  function bar(v, c) { return '<div class="xp-bar"><u style="width:' + Math.min(100, Math.max(0, num(v))) + '%;background:' + c + '"></u></div>'; }
  function pill(text, color) { return '<span class="xp-pill" style="background:' + color + '">' + text + '</span>'; }

  // ---------- styles ----------
  function css() {
    if (document.getElementById('xp-css')) return;
    var s = document.createElement('style'); s.id = 'xp-css';
    s.textContent = [
      '#xp{display:flex;flex-direction:column;gap:14px}',
      '.xp-c{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px}',
      '.xp-c h2{margin:0 0 3px;font-size:15px}.xp-sub{font-size:11px;color:var(--mut);margin-bottom:12px}',
      '.xp-nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:12px}',
      '.xp-back{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;padding:5px 13px;font-size:12px;font-weight:600;cursor:pointer}',
      '.xp-back:hover{border-color:' + NAVY + '}',
      '.xp-bc{color:var(--mut)}.xp-bc a{color:#3d5e99;cursor:pointer}.xp-bc a:hover{text-decoration:underline}.xp-bc b{color:var(--ink);font-weight:600}.xp-bc i{margin:0 7px;font-style:normal;opacity:.5}',
      '.xp-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}',
      '.xp-st div,.xp-g div{border:1px solid var(--line);border-radius:8px;padding:9px 12px}',
      '.xp-st span,.xp-g span{display:block;font-size:10.5px;color:var(--mut);margin-bottom:2px}.xp-st b{font-size:20px}.xp-g b{font-size:13px}',
      '.xp-hero{background:linear-gradient(120deg,#1c2f52,#27406b);color:#fff;border-radius:10px;padding:18px 22px}',
      '.xp-hero h2{margin:0;font-size:22px;color:#fff}.xp-hero small{display:block;color:#9fc3ea;font-size:11px;margin-bottom:5px}',
      '.xp-hero .xp-tags{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}',
      '.xp-ht{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:14px}',
      '.xp-ht div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:9px 12px}',
      '.xp-ht span{display:block;font-size:10.5px;color:#9fc3ea;margin-bottom:2px}.xp-ht b{font-size:17px;color:#fff}',
      '.xp-pill{display:inline-block;color:#fff;font-size:10px;font-weight:700;border-radius:4px;padding:2px 9px}',
      '.xp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}',
      '.xp-k{background:var(--card);border:1px solid var(--line);border-top:3px solid ' + NAVY + ';border-radius:10px;padding:14px 16px;cursor:pointer;transition:transform .12s,box-shadow .12s}',
      '.xp-k:hover,.xp-k:focus{transform:translateY(-2px);box-shadow:0 6px 18px rgba(30,45,80,.14);outline:none}',
      '.xp-k h3{margin:0;font-size:14px}.xp-bd{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0 10px;min-height:20px}',
      '.xp-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}',
      '.xp-pr{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-bottom:4px}.xp-pr b{color:var(--ink)}',
      '.xp-bar{height:6px;background:rgba(128,140,170,.25);border-radius:3px;overflow:hidden}.xp-bar u{display:block;height:100%;text-decoration:none}',
      '.xp-br{display:grid;grid-template-columns:200px 1fr 130px;gap:12px;align-items:center;padding:6px 4px;border-radius:6px;cursor:pointer;font-size:12px}',
      '.xp-br:hover,.xp-br:focus{background:rgba(128,140,170,.1);outline:none}.xp-bn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.xp-bt{position:relative;height:10px;background:rgba(128,140,170,.12);border-radius:5px}.xp-bt u,.xp-bt s{position:absolute;left:0;top:0;height:100%;border-radius:5px;text-decoration:none}',
      '.xp-bt u{background:#c9d6ee}.xp-bt s{background:' + NAVY + '}.xp-bv{text-align:right;color:var(--mut);font-size:11px}',
      '.xp-sb{display:flex;height:14px;border-radius:7px;overflow:hidden;background:rgba(128,140,170,.18)}.xp-sb i{display:block;height:100%}',
      '.xp-lg{display:flex;gap:16px;flex-wrap:wrap;font-size:11px;color:var(--mut);margin-top:8px}.xp-lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}',
      '.xp-tb{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.xp-tb input{flex:1;min-width:200px;max-width:340px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;padding:7px 11px;font-size:12.5px}',
      '.xp-cnt{font-size:11px;color:var(--mut)}.xp-tw{overflow:auto}',
      '.xp-tw table{width:100%;min-width:980px;border-collapse:collapse;font-size:12px}',
      '.xp-tw th{position:sticky;top:0;background:var(--card);text-align:left;font-size:11px;color:var(--mut);font-weight:600;padding:8px 10px;border-bottom:2px solid var(--line);cursor:pointer;white-space:nowrap}',
      '.xp-tw th.n,.xp-tw td.n{text-align:right}.xp-tw td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}',
      '.xp-tw tbody tr{cursor:pointer}.xp-tw tbody tr:hover{background:rgba(128,140,170,.1)}.xp-tw td.t{font-weight:600;min-width:230px;color:#3d5e99}',
      '.xp-dt{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px 20px}.xp-dt div span{display:block;font-size:10.5px;color:var(--mut);margin-bottom:2px}.xp-dt div b{font-size:12.5px;font-weight:600}',
      '.xp-ch{display:inline-block;border:1px solid var(--line);border-radius:12px;padding:2px 10px;margin:2px 4px 2px 0;font-size:11.5px;font-weight:500}',
      '.xp-pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}',
      '.xp-em{padding:28px;text-align:center;color:var(--mut);font-size:13px}',
      '@media(max-width:760px){.xp-br{grid-template-columns:1fr;gap:4px}.xp-bv{text-align:left}}'
    ].join('') + ".xp-k{border-top:5px solid var(--c);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 18%,var(--card)),var(--card) 90px)}.xp-k .xp-g div{background:color-mix(in srgb,var(--c) 9%,var(--card));border-color:color-mix(in srgb,var(--c) 30%,var(--card))}.xp-top div{--t:#27406b;border-top:4px solid var(--t);background:color-mix(in srgb,var(--t) 11%,var(--card))}.xp-top div:nth-child(2){--t:#3b82d6}.xp-top div:nth-child(3){--t:#1f9d5b}.xp-top div:nth-child(4){--t:#8a93a6}.xp-top div:nth-child(5){--t:#e8891c}.xp-top div:nth-child(6){--t:#7c6bd6}.xp-hero{background:linear-gradient(120deg,color-mix(in srgb,var(--c) 45%,#10182b),color-mix(in srgb,var(--c) 70%,#10182b))}.xp-hero small,.xp-hero .xp-ht span{color:#fff;opacity:.85}.xp-ht div{--t:#7fb8ff;background:color-mix(in srgb,var(--t) 24%,transparent);border-top:3px solid var(--t)}.xp-ht div:nth-child(2){--t:#ffd166}.xp-ht div:nth-child(3){--t:#6ee7b7}.xp-ht div:nth-child(4){--t:#f9a8d4}.xp-ht div:nth-child(5){--t:#fdba74}.xp-ht div:nth-child(6){--t:#c4b5fd}.xp-ht div:nth-child(7){--t:#67e8f9}";
    document.head.appendChild(s);
  }

  // ---------- project details, loaded only when a project is opened ----------
  function loadMore() {
    if (RAW || LERR || LOADING) return;
    LOADING = true;
    fetch(C.dataUrl).then(function (r) { return r.json(); }).then(function (a) {
      RAW = a;
      (a.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
      (a.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
      LOADING = false; if ($('#xp') && NAV.p) draw();
    }).catch(function () { LOADING = false; LERR = true; if ($('#xp') && NAV.p) draw(); });
  }

  // ---------- navigation ----------
  function go(n) {
    NAV = { s: n.s || '', d: n.d || '', p: n.p || '' }; Q = '';
    try { history.pushState({ xp: NAV }, ''); } catch (e) { }
    draw();
    var el = $('#xp'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
  }
  function bind() {
    if (BOUND) return; BOUND = true;
    try { if (!history.state) history.replaceState({ xp: { s: '', d: '', p: '' } }, ''); } catch (e) { }
    window.addEventListener('popstate', function (e) {
      if (!document.getElementById('xp')) return;
      var s = e.state && e.state.xp;
      NAV = s ? { s: s.s || '', d: s.d || '', p: s.p || '' } : { s: '', d: '', p: '' }; Q = '';
      draw();
    });
  }
  function navrow(crumbs) {
    var back = crumbs.length > 1 ? '<button class="xp-back" data-g="' + (crumbs.length - 2) + '">← Back</button>' : '';
    var trail = crumbs.map(function (c, i) {
      return i === crumbs.length - 1 ? '<b>' + E(c) + '</b>' : '<a data-g="' + i + '">' + E(c) + '</a><i>›</i>';
    }).join('');
    return '<div class="xp-nav">' + back + '<div class="xp-bc">' + trail + '</div></div>';
  }
  function target(level) {
    return level === 0 ? {} : level === 1 ? { s: NAV.s } : level === 2 ? { s: NAV.s, d: NAV.d } : NAV;
  }

  // ---------- cards ----------
  function kcard(color, title, sub, st, attr) {
    var badges = Object.keys(st.c).map(function (s) { return pill(st.c[s] + ' ' + E(s), stc(s)); }).join('');
    return '<div class="xp-k" style="--c:' + color + '" ' + attr + ' tabindex="0" role="button">' +
      '<h3>' + E(title) + '</h3><div class="xp-sub" style="margin:2px 0 0">' + sub + '</div><div class="xp-bd">' + badges + '</div>' +
      '<div class="xp-g">' + tile('Projects', st.n) + tile('Sanctioned', rs(st.sa)) + tile('Released', rs(st.re)) + tile('Utilized', rs(st.ex)) + tile('Spend rate', p1(st.sp)) + tile('Absorption rate', p1(st.ab)) + '</div>' +
      '<div class="xp-pr"><span>Average physical progress</span><b>' + p1(st.ph) + '</b></div>' + bar(st.ph, color) + '</div>';
  }
  function hero(kicker, title, tags, st) {
    return '<div class="xp-hero" style="--c:' + scol(NAV.s) + '"><small>' + E(kicker) + '</small><h2>' + E(title) + '</h2>' + (tags ? '<div class="xp-tags">' + tags + '</div>' : '') +
      '<div class="xp-ht">' + (st.n !== undefined ? '<div><span>Projects</span><b>' + st.n + '</b></div>' : '') +
      '<div><span>Sanctioned</span><b>' + rs(st.sa) + '</b></div><div><span>Released</span><b>' + rs(st.re) + '</b></div><div><span>Utilized</span><b>' + rs(st.ex) + '</b></div>' +
      '<div><span>Spend rate</span><b>' + p1(st.sp) + '</b></div><div><span>Absorption rate</span><b>' + p1(st.ab) + '</b></div>' +
      (st.n !== undefined ? '<div><span>Average physical progress</span><b>' + p1(st.ph) + '</b></div>' : '') + '</div></div>';
  }
  function missing(msg, level) {
    return navrow(['Sectors']) + '<div class="xp-c xp-em">' + E(msg) + '</div>';
  }

  // ---------- level 1: sectors ----------
  function lv1(P) {
    if (!P.length) return '<div class="xp-c xp-em">No projects match the current filters.</div>';
    var st = stats(P), g = grp(P, sec).sort(byFunds);
    SECS = g.map(function (x) { return x.k; });
    var mx = Math.max.apply(null, g.map(function (x) { return sm(x.l, 'sa'); })) || 1;
    var bars = g.map(function (x, i) {
      var sa = sm(x.l, 'sa'), ex = sm(x.l, 'ex');
      return '<div class="xp-br" data-s="' + i + '" tabindex="0" role="button"><span class="xp-bn" title="' + E(x.k) + '">' + E(x.k) + '</span>' +
        '<div class="xp-bt"><u style="width:' + Math.max(1, sa / mx * 100) + '%"></u><s style="width:' + (ex / mx * 100) + '%"></s></div><span class="xp-bv">' + n2(ex) + ' / ' + n2(sa) + '</span></div>';
    }).join('');
    var sg = grp(P, function (p) { return p.st || 'Unknown'; });
    var seg = sg.map(function (x) { return '<i style="width:' + pct(x.l.length, P.length) + '%;background:' + stc(x.k) + '" title="' + E(x.k) + ': ' + x.l.length + '"></i>'; }).join('');
    var leg = sg.map(function (x) { return '<span><i style="background:' + stc(x.k) + '"></i>' + E(x.k) + ': <b>' + x.l.length + '</b></span>'; }).join('');
    var cards = g.map(function (x, i) {
      var ds = grp(x.l, dep).length;
      return kcard(scol(x.k), x.k, ds + (ds === 1 ? ' department' : ' departments') + ' · ' + stats(x.l).nd + ' districts', stats(x.l), 'data-s="' + i + '"');
    }).join('');
    var comp = st.c.Completed || 0, ong = st.c.Ongoing || 0;
    return '<div class="xp-c"><h2>Programme at a glance</h2><div class="xp-sub">Click a sector to see its departments, then a department to see its projects</div>' +
      '<div class="xp-st xp-top">' + tile('Total projects', st.n) + tile('Ongoing', ong) + tile('Completed', comp) + tile('Not Started', st.c['Not Started'] || 0) + tile('Spend rate', p1(st.sp)) + tile('Absorption rate', p1(st.ab)) + '</div></div>' +
      '<div class="xp-c"><h2>Sanctioned vs utilized, by sector</h2><div class="xp-sub">Light bar is sanctioned, dark bar is utilized (₹ Cr). Click a sector to open it.</div>' + bars + '</div>' +
      '<div class="xp-c"><h2>Ongoing vs completed</h2><div class="xp-sub">' + P.length + ' projects</div><div class="xp-sb">' + seg + '</div><div class="xp-lg">' + leg + '</div></div>' +
      '<div class="xp-grid">' + cards + '</div>';
  }

  // ---------- level 2: departments of a sector ----------
  function lv2(P) {
    var l = P.filter(function (p) { return sec(p) === NAV.s; });
    if (!l.length) return missing('No projects in this sector match the current filters.');
    var g = grp(l, dep).sort(byFunds); DEPS = g.map(function (x) { return x.k; });
    var cards = g.map(function (x, i) {
      var st = stats(x.l);
      return kcard(pal(i + 1), x.k, st.nd + (st.nd === 1 ? ' district' : ' districts'), st, 'data-d="' + i + '"');
    }).join('');
    return navrow(['Sectors', NAV.s]) + hero('Sector', NAV.s, '', stats(l)) +
      '<div class="xp-c"><h2>Departments</h2><div class="xp-sub" style="margin:0">Click a department to see its projects</div></div>' +
      '<div class="xp-grid">' + cards + '</div>';
  }

  // ---------- level 3: projects of a department ----------
  var COLS = [
    { l: 'Project', t: 's', g: function (p) { return p.t || ''; } },
    { l: 'Sector', t: 's', g: function (p) { return p.s || ''; } },
    { l: 'Status', t: 's', g: function (p) { return p.st || ''; } },
    { l: 'District(s)', t: 's', g: function (p) { return (p.ds || []).join(', '); } },
    { l: 'Sanctioned (Cr)', t: 'n', g: function (p) { return num(p.sa); } },
    { l: 'Released (Cr)', t: 'n', g: function (p) { return num(p.re); } },
    { l: 'Utilized (Cr)', t: 'n', g: function (p) { return num(p.ex); } },
    { l: 'Physical progress %', t: 'n', g: function (p) { return num(p.ph); } },
    { l: 'Absorption rate', t: 'n', g: function (p) { return pct(num(p.ex), num(p.re)); } },
    { l: 'Spend rate %', t: 'n', g: function (p) { return pct(num(p.ex), num(p.sa)); } }
  ];
  function rowsFor(l) {
    var q = Q.trim().toLowerCase(), c = COLS[SORT.i];
    var r = l.filter(function (p) {
      if (!q) return true;
      return [p.t, p.ag, p.st, p.s, (p.ds || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    r.sort(function (a, b) {
      var x = c.g(a), y = c.g(b), v = c.t === 'n' ? x - y : String(x).localeCompare(String(y));
      return v * SORT.d;
    });
    return r;
  }
  function tbody(l) {
    ROWS = rowsFor(l);
    var cnt = $('#xp-n'); if (cnt) cnt.textContent = 'Showing ' + ROWS.length + ' of ' + l.length + ' projects';
    var html = ROWS.map(function (p, i) {
      return '<tr data-r="' + i + '"><td class="t">' + E(p.t || '') + '</td><td>' + E(p.s || '') + '</td><td>' + pill(E(p.st || ''), stc(p.st)) + '</td><td>' + E((p.ds || []).join(', ')) + '</td>' +
        '<td class="n">' + n2(p.sa) + '</td><td class="n">' + n2(p.re) + '</td><td class="n">' + n2(p.ex) + '</td><td class="n">' + p1(p.ph) + '</td>' +
        '<td class="n">' + p1(pct(num(p.ex), num(p.re))) + '</td><td class="n">' + p1(pct(num(p.ex), num(p.sa))) + '</td></tr>';
    }).join('');
    return html || '<tr><td colspan="10" class="xp-em">No projects match your search.</td></tr>';
  }
  function lv3(P) {
    var l = P.filter(function (p) { return sec(p) === NAV.s && dep(p) === NAV.d; });
    if (!l.length) return missing('No projects in this department match the current filters.');
    var head = COLS.map(function (c, i) {
      return '<th class="' + (c.t === 'n' ? 'n' : '') + '" data-o="' + i + '">' + E(c.l) + (SORT.i === i ? (SORT.d > 0 ? ' ▲' : ' ▼') : '') + '</th>';
    }).join('');
    return navrow(['Sectors', NAV.s, NAV.d]) + hero(NAV.s, NAV.d, '', stats(l)) +
      '<div class="xp-c"><h2>Projects</h2><div class="xp-sub">Click a project to open it. Click a column heading to sort.</div>' +
      '<div class="xp-tb"><input id="xp-q" type="search" placeholder="Search by project, agency, district or status" value="' + E(Q) + '"><span class="xp-cnt" id="xp-n"></span></div>' +
      '<div class="xp-tw"><table><thead><tr>' + head + '</tr></thead><tbody id="xp-b">' + tbody(l) + '</tbody></table></div></div>';
  }

  // ---------- level 4: one project ----------
  function lv4(P) {
    var p = P.filter(function (x) { return String(x.id) === String(NAV.p); })[0];
    if (!p) return navrow(['Sectors', NAV.s, NAV.d]) + '<div class="xp-c xp-em">This project is not in the current filter. Use Reset in the header, or go back.</div>';
    var r = RB[p.id] || {}, sp = pct(num(p.ex), num(p.sa)), ab = pct(num(p.ex), num(p.re));
    var ba = r['Board Approval Date'] || '', st = r['Start Date'] || '', cc = r['Current Completion'] || '';
    var d = [];
    if (p.dp) d.push(['Line department', E(p.dp)]);
    if (p.ag) d.push(['Executing agency', E(p.ag)]);
    if (st || cc) d.push(['Execution period', E((st || '—') + ' to ' + (cc || '—'))]);
    if (ba) d.push(['Board approval date', E(ba)]);
    var chips = (p.ds || []).map(function (x) { return '<span class="xp-ch">' + E(x) + '</span>'; }).join('');
    if (chips) d.push(['Districts covered', chips]);
    var more = '';
    if (!RAW && !LERR) { loadMore(); more = '<div class="xp-c"><h2>District-wise funds</h2><div class="xp-sub">Loading…</div></div>'; }
    else if (LERR) more = '<div class="xp-c"><h2>District-wise funds</h2><div class="xp-sub">District-wise details are not available right now. Please try again later.</div></div>';
    else if ((DF[p.id] || []).length) {
      more = '<div class="xp-c"><h2>District-wise funds</h2><div class="xp-sub">₹ Cr</div><div class="xp-tw"><table style="min-width:420px"><thead><tr><th style="cursor:default">District</th><th class="n" style="cursor:default">Sanctioned</th><th class="n" style="cursor:default">Released</th><th class="n" style="cursor:default">Utilized</th></tr></thead><tbody>' +
        DF[p.id].map(function (x) { return '<tr style="cursor:default"><td>' + E(x['District'] || '') + '</td><td class="n">' + n2(x['Sanctioned']) + '</td><td class="n">' + n2(x['Released']) + '</td><td class="n">' + n2(x['Utilized']) + '</td></tr>'; }).join('') +
        '</tbody></table></div></div>';
    }
    var tags = pill(E(p.s || ''), pal(SECS.indexOf(p.s) + 1)) + pill(E(p.st || ''), stc(p.st));
    return navrow(['Sectors', NAV.s, NAV.d, p.t || 'Project']) +
      '<div class="xp-hero" style="--c:' + scol(NAV.s) + '"><small>' + E(NAV.d) + '</small><h2>' + E(p.t || '') + '</h2><div class="xp-tags">' + tags + '</div>' +
      '<div class="xp-ht"><div><span>Sanctioned</span><b>' + rs(p.sa) + '</b></div><div><span>Released</span><b>' + rs(p.re) + '</b></div><div><span>Utilized</span><b>' + rs(p.ex) + '</b></div></div></div>' +
      (d.length ? '<div class="xp-c"><h2>Project details</h2><div class="xp-sub"></div><div class="xp-dt">' + d.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div></div>' : '') +
      '<div class="xp-c"><h2>Progress</h2><div class="xp-sub">Spend rate is utilized ÷ sanctioned. Absorption rate is utilized ÷ released.</div><div class="xp-pg">' +
      '<div><div class="xp-pr"><span>Physical progress</span><b>' + p1(p.ph) + '</b></div>' + bar(p.ph, '#8ab17d') + '</div>' +
      '<div><div class="xp-pr"><span>Spend rate</span><b>' + p1(sp) + '</b></div>' + bar(sp, '#5aa9e6') + '</div>' +
      '<div><div class="xp-pr"><span>Absorption rate</span><b>' + p1(ab) + '</b></div>' + bar(ab, '#e9b44c') + '</div></div></div>' + more;
  }

  // ---------- draw and wire ----------
  function draw() {
    var v = $('#v'); if (!v) return;
    var P = LP, lvl = NAV.p ? 4 : NAV.d ? 3 : NAV.s ? 2 : 1, html;
    if (lvl > 1 && !SECS.length) SECS = grp(P, sec).sort(byFunds).map(function (x) { return x.k; });
    html = lvl === 1 ? lv1(P) : lvl === 2 ? lv2(P) : lvl === 3 ? lv3(P) : lv4(P);
    v.innerHTML = '<div id="xp">' + html + '</div>';
    var root = $('#xp');
    if (lvl === 3) { var l = P.filter(function (p) { return sec(p) === NAV.s && dep(p) === NAV.d; }); if (l.length) { $('#xp-b').innerHTML = tbody(l); wireSearch(l); } }
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter') onClick(e); });
  }
  function wireSearch(l) {
    var q = $('#xp-q'); if (!q) return;
    q.addEventListener('input', function () { Q = q.value; $('#xp-b').innerHTML = tbody(l); });
  }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-g],[data-s],[data-d],[data-r],[data-o]') : null;
    if (!t) return;
    if (t.hasAttribute('data-g')) return go(target(+t.getAttribute('data-g')));
    if (t.hasAttribute('data-s')) { var s = SECS[+t.getAttribute('data-s')]; if (s !== undefined) go({ s: s }); return; }
    if (t.hasAttribute('data-d')) { var d = DEPS[+t.getAttribute('data-d')]; if (d !== undefined) go({ s: NAV.s, d: d }); return; }
    if (t.hasAttribute('data-r')) { var p = ROWS[+t.getAttribute('data-r')]; if (p) go({ s: NAV.s, d: NAV.d, p: p.id }); return; }
    if (t.hasAttribute('data-o')) {
      var i = +t.getAttribute('data-o');
      if (SORT.i === i) SORT.d = -SORT.d; else { SORT.i = i; SORT.d = COLS[i].t === 'n' ? -1 : 1; }
      draw();
    }
  }

  V.ex = function (P) { css(); bind(); LP = P; draw(); };
})();
