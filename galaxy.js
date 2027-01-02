'use strict';
// Project Atlas tab: Constellation, Honeycomb, Orbit and Money views, a timeline player, search and a full-page record.
// All figures come from window.DRAW. District amounts come only from the district financial rows. No overdue or delay wording.
(function () {
  var ALL = [], LIST = [], CUR = null, RB = {}, DF = {}, CV = {}, BOUND = false, INTRO = true;
  var VIEW = 'star', SEC = null, DEP = null, PRJ = null, DIST = null, Q = '', CUT = 1000, TIMER = 0;
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sum(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function n(x, d) { return num(x).toLocaleString('en-IN', { maximumFractionDigits: d || 0 }); }
  function pd(s) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function dt(d) { return d ? d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'Not recorded'; }
  function raw(p) { return RB[p.id] || {}; }
  function sdate(p) { return pd(raw(p)['Start Date']); }
  function edate(p) { return pd(raw(p)['Current Completion']) || pd(raw(p)['Scheduled Completion']); }
  function col(p) { return p.st === 'Completed' ? '#2a9d8f' : p.st === 'Ongoing' ? '#e9b44c' : '#9aa6bd'; }
  function sc(s) { return PAL[(Math.max(0, D.sec.indexOf(s)) + 1) % PAL.length]; }
  function short(p) { return String(p.id).replace(/\D/g, '').replace(/^0+(?=\d\d)/, ''); }
  function hex(x, y, r) { return [0, 1, 2, 3, 4, 5].map(function (i) { return (x + r * Math.cos(i * Math.PI / 3)).toFixed(1) + ',' + (y + r * Math.sin(i * Math.PI / 3)).toFixed(1); }).join(' '); }
  function cut(s, k) { s = String(s); return s.length > k ? s.slice(0, k - 1) + '…' : s; }
  function secsOf(l) { return D.sec.filter(function (s) { return l.some(function (p) { return p.s === s; }); }); }

  function css() {
    if (document.getElementById('gx-css')) return;
    var s = document.createElement('style'); s.id = 'gx-css';
    s.textContent = [
      'main:has(.gx-wrap)>#kpis{display:none}',
      '.gx{color:var(--ink)}',
      '.gx-wrap{display:flex;flex-direction:column;gap:12px}',
      '.gx-mu{color:var(--mut);font-size:12.5px}.gx h1,.gx h2,.gx h3{font-family:inherit}',
      '.gx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.gx-btn,.gx-q{font:inherit;font-size:12.5px;font-weight:600;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:6px 14px}.gx-btn{cursor:pointer;white-space:nowrap}.gx-btn[aria-pressed="true"]{background:#27406b;border-color:#27406b;color:#fff}.gx-q{flex:1 1 200px;max-width:320px;font-weight:400}',
      '#gx-tip{position:fixed;z-index:75;pointer-events:none;display:none;max-width:min(270px,90vw);background:#1c2f52;color:#fff;border-radius:10px;padding:7px 10px;box-shadow:0 10px 30px rgba(20,30,60,.35)}#gx-tip b{display:block;font-size:12.5px;font-weight:600;line-height:1.4}#gx-tip span{font-size:10.5px;opacity:.85}',
      '.gx-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}',
      '.gx-play input{flex:1;min-width:140px;accent-color:#2a9d8f}.gx-play b{font-size:12.5px;min-width:150px}',
      '.gx-card{border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--card);box-shadow:var(--sh);min-width:0}.gx-card h3{margin:0 0 10px;font-size:15px}',
      '.gx-info{min-height:80px;border-bottom:1px solid var(--line);padding-bottom:10px}.gx-info b{display:block;font-size:13.5px;margin:2px 0}',
      '.gx-svg{display:block;width:100%;margin:0 auto;fill:var(--ink)}.gx-star{cursor:pointer;transition:opacity .15s}.gx-svg:has(.gx-star:hover) .gx-star:not(:hover){opacity:.18}.gx-star:hover{filter:brightness(1.15)}.gx-star:focus{outline:none}.gx-star:focus-visible{filter:drop-shadow(0 0 6px #2a9d8f)}.gx-pick{cursor:pointer}',
      '.gx-comb{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:26px;margin-top:14px}.gx-comb figure{margin:0;text-align:center}.gx-comb figcaption{cursor:pointer;font-weight:700;font-size:13.5px;max-width:240px;margin:0 auto 8px}.gx-comb svg{display:block;margin:auto;max-width:100%;height:auto}',
      '.gx-flow{stroke-dasharray:3 9;animation:gx-flow 1.6s linear infinite}@keyframes gx-flow{to{stroke-dashoffset:-24}}',
      '.gx-pop{transform-box:fill-box;transform-origin:center;animation:gx-pop .5s cubic-bezier(.2,1.6,.4,1) backwards}@keyframes gx-pop{from{transform:scale(0) rotate(-60deg);opacity:0}}',
      '.gx-key{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;font-size:12px;color:var(--mut);margin-top:8px}.gx-key i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}',
      '.gx-list h3{margin:18px 0 4px;font-size:15px}.gx-item{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font:inherit;font-size:13px;padding:10px 0;cursor:pointer}.gx-item i{flex:none;width:11px;height:11px;border-radius:50%}.gx-item span{flex:1}',
      '.gx-scroll .gx-heat th{background:#27406b;color:#fff}.gx-heat td{border:2px solid #fff!important}.gx-sel{font:inherit;font-size:12.5px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:6px 10px;max-width:250px;min-width:0;flex:1 1 160px}',
      '.gx-hx{fill:var(--ink)}.gx-hx:has(.gx-star:hover) .gx-star:not(:hover){opacity:.18}',
      '.gx-scroll{overflow-x:auto}.gx-scroll table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:12px}.gx-scroll td,.gx-scroll th{padding:7px 6px;border-bottom:1px solid var(--line);text-align:right}.gx-scroll td:first-child,.gx-scroll th:first-child{text-align:left}',
      '#gx-rec{position:fixed;inset:0;z-index:80;overflow:auto;background:var(--bg);padding:20px max(4vw,calc(50% - 600px)) 40px;padding-top:max(20px,env(safe-area-inset-top))}',
      '#gx-rec h1{font-size:clamp(21px,2.6vw,30px);line-height:1.25;margin:6px 0}.gx-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}',
      '.gx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:14px;margin-top:14px}.gx-rings{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}',
      '#gx-rec .gx-card svg{display:block;width:100%;fill:var(--ink);font-size:12px}.gx-lab{margin-top:10px;font-size:12.5px}.gx-bl{height:6px;background:var(--line);margin:3px 0 8px;border-radius:3px}.gx-bl i{display:block;height:100%;border-radius:3px}',
      '@media(prefers-reduced-motion:reduce){.gx-flow,.gx-pop{animation:none}}'
    ].join('') + ".gx-wrap.gx-max{position:fixed;inset:0;z-index:60;background:var(--bg);padding:10px 14px;gap:8px;overflow:auto}.gx-max>.gx-row:first-child,.gx-max>.gx-kp{display:none}.gx-max>#gx-view{flex:1;min-height:0;overflow:auto;padding:8px 14px}.gx-max .gx-info{min-height:0;height:52px;overflow:hidden;padding-bottom:4px}.gx-max .gx-key{margin-top:4px}.gx-max .gx-comb{gap:14px;margin-top:8px}";
    s.textContent += ".gx-wrap.gx-max{padding:6px 10px;gap:4px;overflow:hidden}.gx-max>.gx-row:nth-child(4),.gx-max>.gx-play,.gx-max #gx-q,.gx-max #gx-tag,.gx-max .gx-info{display:none}.gx-max>.gx-row:nth-child(3){justify-content:center}.gx-max #gx-full{order:9}.gx-max>#gx-view{position:relative;padding:4px;border:0;box-shadow:none;background:none;overflow:hidden}.gx-max #gx-view>.gx-key,.gx-max .gx-fit>.gx-key{position:absolute;z-index:2;flex-direction:column;align-items:flex-start;gap:5px;max-width:200px;margin:0;text-align:left;font-size:11.5px}.gx-max #gx-view>.gx-key{left:10px;bottom:10px}.gx-max .gx-fit>.gx-key{left:10px;top:6px}.gx-max .gx-fit>.gx-svg+.gx-mu{position:absolute;right:10px;bottom:10px;max-width:190px;font-size:11px}.gx-max .gx-comb{margin-top:0}@media(min-width:900px){.gx-max .gx-scroll{display:grid;grid-template-columns:3fr 2fr;gap:16px;align-items:center;overflow:visible}.gx-max .gx-scroll>.gx-svg{min-width:0!important}}";
    s.textContent += '.gx-wrap.gx-max .gx-scroll{display:block}.gx-wrap.gx-max .gx-heat{display:none}.gx-wrap.gx-max .gx-scroll>.gx-svg{width:100%;font-size:17px!important}';
    document.head.appendChild(s);
  }

  // ---------- timeline range ----------
  function range() {
    var a = null, b = new Date();
    ALL.forEach(function (p) { var s = sdate(p), e = edate(p); if (s && (!a || s < a)) a = s; if (e && e > b) b = e; });
    a = new Date((a || new Date(b.getFullYear() - 5, 0, 1)).getFullYear(), 0, 1); b = new Date(b.getFullYear(), 11, 31);
    return [a, b];
  }
  function cutDate() { var r = range(); return CUT >= 1000 ? r[1] : new Date(+r[0] + (r[1] - r[0]) * CUT / 1000); }
  function pick() {
    var q = Q.trim().toLowerCase(), c = cutDate();
    LIST = ALL.filter(function (p) {
      var s = sdate(p);
      return (!SEC || p.s === SEC) && (!DEP || p.dp === DEP) && (!PRJ || p.id === PRJ) && (!DIST || p.ds.some(function (d) { return same(d, DIST); })) && (CUT >= 1000 || (s && s <= c)) && (!q || (p.id + ' ' + p.t + ' ' + p.dp + ' ' + p.ag).toLowerCase().indexOf(q) >= 0);
    });
  }

  // sector, department and project lists narrow each other
  function selects() {
    function has(l, f, v) { return l.some(function (p) { return f(p) === v; }); }
    function fill(id, all, list, cur) { $('#' + id).innerHTML = '<option value="">' + all + '</option>' + list.map(function (o) { return '<option value="' + E(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join(''); }
    if (SEC && !has(ALL, function (p) { return p.s; }, SEC)) SEC = null;
    var A = ALL.filter(function (p) { return !SEC || p.s === SEC; });
    if (DEP && !has(A, function (p) { return p.dp; }, DEP)) DEP = null;
    var B = A.filter(function (p) { return !DEP || p.dp === DEP; });
    if (PRJ && !has(B, function (p) { return p.id; }, PRJ)) PRJ = null;
    fill('gx-fs', 'All sectors', secsOf(ALL).map(function (s) { return [s, s]; }), SEC);
    fill('gx-fd', 'All departments', uniq(A.map(function (p) { return p.dp; }).filter(Boolean)).sort().map(function (d) { return [d, d]; }), DEP);
    fill('gx-fp', 'All projects', B.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); }).map(function (p) { return [p.id, short(p) + ' · ' + cut(p.t, 70)]; }), PRJ);
  }

  // ---------- views ----------
  function pop(no) { return INTRO ? ' class="gx-pop" style="animation-delay:' + (no * 25) + 'ms"' : ''; }
  function starOpen(p) { return '<g class="gx-star" data-id="' + E(p.id) + '" tabindex="0" role="button" aria-label="' + E(p.t) + '">'; }

  function star() {
    var secs = secsOf(LIST), C = 600, step = 2 * Math.PI / (LIST.length + secs.length), a = -Math.PI / 2, h = '', no = 0, i;
    function xy(an, r) { return [(C + r * Math.cos(an)).toFixed(1), (C + r * Math.sin(an)).toFixed(1)]; }
    function link(a1, r1, a2, r2, c, w, cls) { var m = (r1 + r2) / 2; return '<path class="' + (cls || '') + '" d="M' + xy(a1, r1) + 'C' + xy(a1, m) + ' ' + xy(a2, m) + ' ' + xy(a2, r2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity=".65"/>'; }
    for (i = 0; i < 140; i++) h += '<circle cx="' + (i * 397) % 1200 + '" cy="' + (i * (i * 7 + 131)) % 1200 + '" r="' + (i % 9 ? .9 : 2) + '" style="fill:var(--ink)" opacity="' + (.08 + (i % 5) / 28) + '"/>';
    secs.forEach(function (s) {
      var g = LIST.filter(function (p) { return p.s === s; }), c = sc(s), m = a + (g.length - 1) * step / 2, q = xy(m, 190);
      h += link(m, 74, m, 160, c, Math.min(12, 2 + Math.sqrt(sum(g, 'sa')) / 14), 'gx-flow');
      g.forEach(function (p) {
        var at = xy(a, 410), x = +at[0], y = +at[1], r = 10 + Math.min(6, Math.sqrt(num(p.sa)) / 11), deg = a * 180 / Math.PI, left = Math.cos(a) < 0, t = xy(a, 440), ph = Math.max(0, Math.min(100, num(p.ph)));
        h += starOpen(p) + link(m, 222, a, 410 - r, c, 1.2) + '<g' + pop(no++) + '><polygon points="' + hex(x, y, r) + '" fill="' + col(p) + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (r + 4) + '" fill="none" stroke="var(--line)" stroke-width="2.5"/>' +
          (ph > 0 ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 4) + '" fill="none" style="stroke:var(--ink)" stroke-width="2.5" pathLength="100" stroke-dasharray="' + ph + ' 100" transform="rotate(-90 ' + x + ' ' + y + ')"/>' : '') +
          '<text x="' + t[0] + '" y="' + t[1] + '" font-size="13" text-anchor="' + (left ? 'end' : 'start') + '" dominant-baseline="middle" transform="rotate(' + (left ? deg + 180 : deg) + ' ' + t[0] + ' ' + t[1] + ')" style="fill:var(--mut)">' + E(short(p)) + '</text></g></g>';
        a += step;
      });
      h += '<g class="gx-pick" data-sec="' + E(s) + '"><title>' + E(s) + '</title><polygon points="' + hex(+q[0], +q[1], 34) + '" style="fill:var(--card)" stroke="' + c + '" stroke-width="3"/><text x="' + q[0] + '" y="' + q[1] + '" text-anchor="middle" font-size="11" font-weight="700">' + E(s.split(' ')[0]) + '</text><text x="' + q[0] + '" y="' + (+q[1] + 15) + '" text-anchor="middle" font-size="11">' + g.length + '</text></g>';
      a += step;
    });
    h += '<polygon points="' + hex(C, C, 80) + '" fill="#27406b" stroke="#2a9d8f" stroke-width="5"/><text x="600" y="598" text-anchor="middle" font-size="25" font-weight="700" style="fill:#fff">OMBADC</text><text x="600" y="624" text-anchor="middle" font-size="15" style="fill:#fff">₹' + n(sum(LIST, 'sa')) + ' Cr</text>';
    return '<svg class="gx-svg" style="max-width:940px" viewBox="105 105 990 990">' + h + '</svg>';
  }

  function honey() {
    var R = 44, cells = [[0, 0]], dir = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], k, i, no = 0;
    for (k = 1; cells.length < LIST.length; k++) { var q = -k, r = k; dir.forEach(function (d) { for (i = 0; i < k; i++) { cells.push([q, r]); q += d[0]; r += d[1]; } }); }
    var mx = Math.max.apply(null, LIST.map(function (p) { return num(p.sa); }).concat([1]));
    var html = secsOf(LIST).map(function (s) {
      var g = LIST.filter(function (p) { return p.s === s; }).sort(function (a, b) { return num(b.sa) - num(a.sa); }), c = sc(s);
      var at = cells.slice(0, g.length).map(function (z) { return [1.5 * R * z[0], Math.sqrt(3) * R * (z[1] + z[0] / 2)]; });
      var xs = at.map(function (z) { return z[0]; }), ys = at.map(function (z) { return z[1]; });
      var x0 = Math.min.apply(null, xs) - R - 3, y0 = Math.min.apply(null, ys) - R - 3, w = Math.max.apply(null, xs) + R + 3 - x0, ht = Math.max.apply(null, ys) + R + 3 - y0;
      var body = g.map(function (p, j) {
        var x = at[j][0], y = at[j][1], rr = 24 + 17 * Math.min(1, Math.log(num(p.sa) / 1.5 + 1) / Math.log(mx / 1.5 + 1)), half = rr * .866, id = 'gxc' + no, ph = Math.max(0, Math.min(100, num(p.ph)));
        return starOpen(p) + '<g' + pop(no++) + '><polygon points="' + hex(x, y, R - 2) + '" style="fill:var(--card)" stroke="' + c + '" stroke-width="1.5"/><clipPath id="' + id + '"><polygon points="' + hex(x, y, rr) + '"/></clipPath><polygon points="' + hex(x, y, rr) + '" style="fill:var(--line)"/><rect clip-path="url(#' + id + ')" x="' + (x - rr) + '" y="' + (y + half - 2 * half * ph / 100) + '" width="' + 2 * rr + '" height="' + 2 * half * ph / 100 + '" fill="' + col(p) + '"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="12" font-weight="700">' + E(short(p)) + '</text></g></g>';
      }).join('');
      return '<figure><figcaption class="gx-pick" data-sec="' + E(s) + '" style="color:' + c + '">' + E(s) + ' (' + g.length + ')</figcaption><svg class="gx-hx" width="' + w + '" height="' + ht + '" viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + ht + '">' + body + '</svg></figure>';
    }).join('');
    return '<div class="gx-comb">' + html + '</div>';
  }

  function orbit() {
    var rg = range(), A = rg[0], B = rg[1], C = 500, c = cutDate(), today = new Date();
    var L = LIST.filter(function (p) { return sdate(p) && edate(p); }), secs = secsOf(L), miss = LIST.length - L.length;
    function R(t) { return 105 + (Math.min(Math.max(t, A), B) - A) / (B - A) * 350; }
    function xy(an, r) { return [(C + r * Math.cos(an)).toFixed(1), (C + r * Math.sin(an)).toFixed(1)]; }
    function line(an, r1, r2, cl, w, x) { var p = xy(an, r1), q = xy(an, r2); return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" style="stroke:' + cl + '" stroke-width="' + w + '" stroke-linecap="round" ' + (x || '') + '/>'; }
    function label(an, p) { var t = xy(an, 492), left = Math.cos(an) < 0, deg = an * 180 / Math.PI; return '<text x="' + t[0] + '" y="' + t[1] + '" font-size="13" font-weight="600" text-anchor="' + (left ? 'end' : 'start') + '" dominant-baseline="middle" transform="rotate(' + (left ? deg + 180 : deg) + ' ' + t[0] + ' ' + t[1] + ')" style="fill:var(--mut)">' + E(short(p)) + '</text>'; }
    var step = 2 * Math.PI / Math.max(1, L.length + secs.length * 1.5), a = -Math.PI / 2 + step * 1.5, h = '', y;
    for (y = A.getFullYear(); y <= B.getFullYear(); y++) { var rr = R(new Date(y, 0, 1)); h += '<circle cx="500" cy="500" r="' + rr + '" fill="none" stroke="var(--line)"/><text x="500" y="' + (500 - rr + 4) + '" text-anchor="middle" font-size="10" style="fill:var(--mut)">' + y + '</text>'; }
    secs.forEach(function (s) {
      var g = L.filter(function (p) { return p.s === s; }).sort(function (x, z) { return sdate(x) - sdate(z); }), a0 = a, cl = sc(s);
      g.forEach(function (p) {
        var s0 = R(sdate(p)), e = R(Math.min(edate(p), c)), r = Math.min(10, 4 + Math.sqrt(num(p.sa)) / 8), at = xy(a, e), w = Math.min(8, step * 130);
        e = Math.max(e, s0);
        h += starOpen(p) + line(a, 82, s0, cl, .6, 'opacity=".3"') + line(a, s0, e, 'var(--line)', w) + (num(p.ph) > 0 ? line(a, s0, s0 + (e - s0) * Math.min(100, num(p.ph)) / 100, col(p), w) : '') + '<polygon points="' + hex(+at[0], +at[1], r) + '" fill="' + col(p) + '" stroke="var(--card)" stroke-width="1.5"/>' + line(a, 82, 470, 'transparent', step * 200) + label(a, p) + '</g>';
        a += step;
      });
      var from = xy(a0 - step / 2, 478), to = xy(a - step / 2, 478);
      h += '<path class="gx-pick" data-sec="' + E(s) + '" d="M' + from + 'A478 478 0 ' + (a - a0 > Math.PI ? 1 : 0) + ' 1 ' + to + '" fill="none" stroke="' + cl + '" stroke-width="11"><title>' + E(s) + '</title></path>';
      a += step * 1.5;
    });
    h += '<circle cx="500" cy="500" r="' + R(c < today ? c : today) + '" fill="none" stroke="#e76f51" stroke-width="1.8" stroke-dasharray="2 5" pointer-events="none"/><polygon points="' + hex(C, C, 80) + '" fill="#27406b"/><text x="500" y="500" text-anchor="middle" font-size="24" font-weight="700" style="fill:#fff">OMBADC</text><text x="500" y="523" text-anchor="middle" font-size="13" style="fill:#fff">' + L.length + ' projects</text>';
    return '<div class="gx-key">' + secs.map(function (s) { return '<span><i style="background:' + sc(s) + '"></i>' + E(s) + '</span>'; }).join('') + '</div><svg class="gx-svg" style="max-width:900px" viewBox="-15 -15 1030 1030">' + h + '</svg><div class="gx-mu">Time runs outward from OMBADC, one ring per year. Dotted ring: ' + (c < today ? 'selected date' : 'today') + '.' + (miss ? ' ' + miss + ' without start or completion date not shown.' : '') + '</div>';
  }

  function money() {
    var ids = {}, sec = {}; LIST.forEach(function (p) { ids[p.id] = 1; sec[p.id] = p.s; });
    var rows = [], val = {}, dt2 = {}, st = {};
    Object.keys(DF).forEach(function (id) { if (ids[id]) DF[id].forEach(function (x) { var d = canon(x['District']), v = num(x['Sanctioned']), s = sec[id]; if (!v || (DIST && !same(d, DIST)) || (FL.d && !same(d, FL.d))) return; val[s + '|' + d] = (val[s + '|' + d] || 0) + v; dt2[d] = (dt2[d] || 0) + v; st[s] = (st[s] || 0) + v; }); });
    var S = secsOf(LIST).filter(function (s) { return st[s]; }), W = Object.keys(dt2).sort(function (a, b) { return dt2[b] - dt2[a]; }), tot = S.reduce(function (a, s) { return a + st[s]; }, 0);
    if (!tot) return '<div class="gx-mu">No district-wise sanction figures for this selection.</div>';
    var H = 460, k = H / tot, h = '', y1 = 24, y2 = 24, ty = {}, o = 20;
    W.forEach(function (d) { var v = dt2[d] * k; ty[d] = y2; h += '<g class="gx-pick" data-dist="' + E(d) + '"><rect x="870" y="' + y2 + '" width="16" height="' + Math.max(2, v) + '" fill="#2a9d8f"/><text x="896" y="' + (y2 + Math.max(v / 2, 6) + 4) + '">' + E(d) + ' ₹' + n(dt2[d]) + '</text></g>'; y2 += Math.max(v, 16) + 10; });
    function flow(x1, a, x2, b, w, cl, tt) { var m = (x1 + x2) / 2; return '<path d="M' + x1 + ' ' + (a + w / 2) + 'C' + m + ' ' + (a + w / 2) + ' ' + m + ' ' + (b + w / 2) + ' ' + x2 + ' ' + (b + w / 2) + '" fill="none" stroke="' + cl + '" stroke-width="' + Math.max(w, .8) + '" opacity=".4"><title>' + E(tt) + '</title></path>'; }
    S.forEach(function (s) {
      var cl = sc(s), v = st[s] * k, z = y1;
      h += flow(44, o, 390, y1, v, cl, s + ': ₹' + n(st[s], 2) + ' Cr');
      W.forEach(function (d) { var w = (val[s + '|' + d] || 0) * k; if (w) { h += flow(406, z, 870, ty[d], w, cl, s + ' → ' + d + ': ₹' + n(val[s + '|' + d], 2) + ' Cr'); z += w; ty[d] += w; } });
      h += '<g class="gx-pick" data-sec="' + E(s) + '"><rect x="390" y="' + y1 + '" width="16" height="' + Math.max(2, v) + '" fill="' + cl + '"/><text x="414" y="' + (y1 + Math.max(v / 2, 6) + 4) + '" font-weight="600">' + E(cut(s, 30)) + ' ₹' + n(st[s]) + '</text></g>';
      o += v; y1 += Math.max(v, 16) + 14;
    });
    h = '<rect x="20" y="20" width="24" height="' + H + '" fill="#27406b"/><text x="20" y="13" font-weight="700">OMBADC</text>' + h;
    var T = secsOf(LIST).map(function (s) { var g = LIST.filter(function (p) { return p.s === s; }), a = sum(g, 'sa'); return [s, g.length, a, sum(g, 're'), sum(g, 'ex'), pc(sum(g, 'ex'), a)]; });
    var mx = [0, 1, 2, 3, 4, 5].map(function (i) { return Math.max.apply(null, T.map(function (r) { return i ? r[i] : 0; }).concat([1])); });
    var t = T.map(function (r, j) {
      var base = j % 2 ? '#f0f3f8' : '#ffffff';
      return '<tr style="background:' + base + '"><td>' + E(r[0]) + '</td>' + [1, 2, 3, 4, 5].map(function (i) {
        var al = .08 + .52 * Math.sqrt(r[i] / mx[i]);
        return '<td style="background:rgba(42,157,143,' + al.toFixed(2) + ')">' + (i === 5 ? Math.round(r[i]) + '%' : n(r[i], 2)) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="gx-mu">Sanctioned amount (₹ Cr) by sector and district, from district-wise records.</div><div class="gx-scroll"><svg class="gx-svg" style="min-width:750px;font-size:12px" viewBox="0 0 1100 ' + (Math.max(y1, y2, H + 20) + 16) + '">' + h + '</svg><table class="gx-heat"><tr><th>Sector (project records)</th><th>Projects</th><th>Sanctioned</th><th>Released</th><th>Utilized</th><th>Utilized of sanctioned</th></tr>' + t + '</table><div class="gx-mu" style="margin-top:6px">Amounts in ₹ Cr. Darker shade means a higher value within that column.</div></div>';
  }

  // ---------- page ----------
  // project name in a box beside the pointer
  function hideTip() { var t = document.getElementById('gx-tip'); if (t) t.style.display = 'none'; }
  function tip(p, x, y) {
    var t = document.getElementById('gx-tip');
    if (!t) { t = document.createElement('div'); t.id = 'gx-tip'; document.body.appendChild(t); }
    t.innerHTML = '<b>' + E(p.t) + '</b><span>' + E(short(p)) + ' · ' + E(p.st) + ' · ' + Math.round(num(p.ph)) + '% physical · ₹' + n(p.sa, 2) + ' Cr</span>';
    t.style.display = 'block';
    var w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(8, x + 16 + w > innerWidth ? x - w - 16 : x + 16) + 'px';
    t.style.top = Math.max(8, y + 16 + h > innerHeight ? y - h - 16 : y + 16) + 'px';
  }

  var FS = false;
  // full screen: one graphic at a time, sized to the space left on the screen
  function fit() {
    var host = document.getElementById('gx-view'), w = document.querySelector('.gx-wrap'); if (!host || !w) return;
    var box = host.querySelector('.gx-fit'); if (!box) return;
    var svg = box.querySelector(':scope > .gx-svg');
    box.style.zoom = ''; if (svg && VIEW !== 'honey') { svg.style.height = ''; svg.style.maxWidth = VIEW === 'star' ? '940px' : VIEW === 'orbit' ? '900px' : ''; }
    if (!FS || box.querySelector('.gx-list')) return;
    var avail = host.getBoundingClientRect().bottom - box.getBoundingClientRect().top - 12;
    if (VIEW === 'money') svg = box.querySelector('.gx-scroll > .gx-svg');
    if (svg && VIEW !== 'honey') {
      var other = box.getBoundingClientRect().height - svg.getBoundingClientRect().height;
      svg.style.maxWidth = 'none'; svg.style.height = Math.max(220, avail - other) + 'px';
    } else { var z = VIEW === 'honey' ? 2 : 1.3; box.style.zoom = z; for (; z > .3 && box.getBoundingClientRect().height > avail; z -= .04) box.style.zoom = z; }
  }
  function full(on) {
    FS = on; var w = document.querySelector('.gx-wrap'), b = document.getElementById('gx-full');
    if (w) w.classList.toggle('gx-max', on);
    if (b) b.textContent = on ? '✕ Exit full screen' : '⛶ Full screen';
    document.body.style.overflow = on ? 'hidden' : '';
    hideTip(); fit();
  }

  function paint() {
    var host = document.getElementById('gx-view'); if (!host) return;
    selects();
    pick();
    var sa = sum(LIST, 'sa');
    $('#gx-kp').innerHTML = [['Projects', LIST.length, 'shown'], ['Sanctioned', '₹' + n(sa), 'Rupees crore'], ['Released', Math.round(pc(sum(LIST, 're'), sa)) + '%', 'of sanctioned'], ['Utilized', Math.round(pc(sum(LIST, 'ex'), sa)) + '%', 'of sanctioned'], ['Completed', LIST.filter(function (p) { return p.st === 'Completed'; }).length, 'projects']].map(function (k, i) { return '<div class="card k"><div class="l">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="s">' + k[2] + '</div><i style="background:' + PAL[i] + '"></i></div>'; }).join('');
    $('#gx-yl').textContent = CUT >= 1000 ? 'All years' : 'Started by ' + dt(cutDate());
    var tag = $('#gx-tag');
    tag.innerHTML = [DIST].filter(Boolean).map(function (x) { return '<button type="button" class="gx-btn">' + E(x) + ' ×</button>'; }).join('');
    tag.querySelectorAll('button').forEach(function (b) { b.onclick = function () { DIST = null; paint(); }; });
    var narrow = $('#v').clientWidth < 700, asList = narrow && (VIEW === 'star' || VIEW === 'orbit'), hover = !asList && VIEW !== 'money';
    var body;
    if (!LIST.length) body = '<div class="gx-mu">No projects match. Clear the search, move the timeline forward or press Reset.</div>';
    else if (asList) body = '<div class="gx-list">' + secsOf(LIST).map(function (s) { return '<h3 style="color:' + sc(s) + '">' + E(s) + '</h3>' + LIST.filter(function (p) { return p.s === s; }).map(function (p) { return '<button type="button" class="gx-item" data-id="' + E(p.id) + '"><i style="background:' + col(p) + '"></i><span>' + E(p.t) + '</span><b>' + Math.round(num(p.ph)) + '%</b></button>'; }).join(''); }).join('') + '</div>';
    else body = VIEW === 'honey' ? honey() : VIEW === 'orbit' ? orbit() : VIEW === 'money' ? money() : star();
    var key = VIEW === 'money' ? '' : '<div class="gx-key">' + uniq(LIST.map(function (p) { return p.st; })).map(function (s) { return '<span><i style="background:' + col({ st: s }) + '"></i>' + E(s) + '</span>'; }).join('') + (asList ? '' : '<span>' + (VIEW === 'star' ? 'Ring: physical progress. Size: sanctioned amount.' : VIEW === 'honey' ? 'Fill: physical progress. Larger inner hexagon: higher sanction.' : 'Coloured spoke: physical progress.') + '</span>') + '</div>';
    var idle = '<b>Point at a project to read it, select it for the full record</b><span class="gx-mu">' + LIST.length + ' projects in this view.</span>';
    hideTip();
    host.innerHTML = (hover && LIST.length ? '<div class="gx-info" aria-live="polite">' + idle + '</div>' : '') + key + '<div class="gx-fit">' + body + '</div>';
    fit();
    var info = host.querySelector('.gx-info'), byId = {}; LIST.forEach(function (p) { byId[p.id] = p; });
    function show(p) { info.innerHTML = '<span style="color:' + col(p) + ';font-weight:700;font-size:12.5px">' + E(short(p)) + ' · ' + E(p.st) + '</span><b>' + E(p.t) + '</b><span class="gx-mu">' + Math.round(num(p.ph)) + '% physical · ₹' + n(p.sa, 2) + ' Cr sanctioned · ' + dt(sdate(p)) + ' to ' + dt(edate(p)) + '</span>'; }
    host.querySelectorAll('[data-id]').forEach(function (g) {
      var id = g.getAttribute('data-id');
      g.addEventListener('click', function () { open(id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(id); } });
      if (info) {
        g.addEventListener('mouseenter', function () { show(byId[id]); });
        g.addEventListener('mousemove', function (e) { tip(byId[id], e.clientX, e.clientY); });
        g.addEventListener('mouseleave', hideTip);
        g.addEventListener('focus', function () { show(byId[id]); if (g.matches(':focus-visible')) { var r = g.getBoundingClientRect(); tip(byId[id], r.left + r.width / 2, r.top + r.height / 2); } });
        g.addEventListener('blur', hideTip);
      }
    });
    host.querySelectorAll('[data-sec],[data-dist]').forEach(function (g) { g.addEventListener('click', function () { var s = g.getAttribute('data-sec'), d = g.getAttribute('data-dist'); if (s) SEC = SEC === s ? null : s; else DIST = DIST === d ? null : d; INTRO = true; paint(); INTRO = false; }); });
  }
  function stop() { clearInterval(TIMER); TIMER = 0; var b = document.getElementById('gx-play'); if (b) b.textContent = '▶ Play timeline'; }
  function play() {
    if (TIMER) return stop();
    if (CUT >= 1000) CUT = 0;
    $('#gx-play').textContent = '❚❚ Pause';
    TIMER = setInterval(function () { if (!document.getElementById('gx-yr')) return stop(); CUT = Math.min(1000, CUT + 20); $('#gx-yr').value = CUT; paint(); if (CUT >= 1000) stop(); }, 220);
  }
  function shell() {
    stop();
    var v = $('#v');
    v.innerHTML = '<div class="gx-wrap gx"><div class="gx-row" style="justify-content:space-between"><div><h2 style="font-size:19px;margin:0">Project Atlas</h2><div class="gx-mu">Every project from one source. Select any project to open its full record.</div></div></div>' +
      '<div class="gx-kp" id="gx-kp"></div>' +
      '<div class="gx-row">' + [['star', 'Constellation'], ['honey', 'Honeycomb'], ['orbit', 'Orbit'], ['money', 'Money']].map(function (x) { return '<button type="button" class="gx-btn" data-v="' + x[0] + '" aria-pressed="' + (VIEW === x[0]) + '">' + x[1] + '</button>'; }).join('') +
      '<button type="button" class="gx-btn" id="gx-full">⛶ Full screen</button><input class="gx-q" id="gx-q" type="search" placeholder="Search project, ID, department" aria-label="Search projects" value="' + E(Q) + '"><span id="gx-tag" class="gx-row"></span></div>' +
      '<div class="gx-row"><select class="gx-sel" id="gx-fs" aria-label="Sector"></select><select class="gx-sel" id="gx-fd" aria-label="Department"></select><select class="gx-sel" id="gx-fp" aria-label="Project"></select></div>' +
      '<div class="gx-row gx-play"><button type="button" class="gx-btn" id="gx-play">▶ Play timeline</button><input type="range" id="gx-yr" min="0" max="1000" value="' + CUT + '" aria-label="Timeline date"><b id="gx-yl"></b></div>' +
      '<div class="gx-card" id="gx-view"></div></div>';
    v.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.getAttribute('data-v'); v.querySelectorAll('[data-v]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); INTRO = true; paint(); INTRO = false; }; });
    $('#gx-fs').onchange = function () { SEC = this.value || null; paint(); };
    $('#gx-fd').onchange = function () { DEP = this.value || null; paint(); };
    $('#gx-fp').onchange = function () { PRJ = this.value || null; paint(); };
    $('#gx-q').oninput = function () { Q = this.value; paint(); };
    $('#gx-yr').oninput = function () { stop(); CUT = +this.value; paint(); };
    $('#gx-play').onclick = play;
    $('#gx-full').onclick = function () {
      full(!FS);
      var d = document, el = d.documentElement;
      try { var q = FS ? el.requestFullscreen && el.requestFullscreen() : d.fullscreenElement && d.exitFullscreen(); if (q && q.catch) q.catch(function () { }); } catch (e) { }
    };
    full(FS);
    INTRO = true; paint(); INTRO = false;
  }

  // ---------- the full-page record ----------
  function ring(v, label, c) { return '<div class="gx-card" style="text-align:center"><svg viewBox="0 0 120 120" style="max-width:140px;margin:auto"><circle cx="60" cy="60" r="50" fill="none" style="stroke:#e4e8f0" stroke-width="11"/>' + (v > 0 ? '<circle cx="60" cy="60" r="50" fill="none" style="stroke:' + c + '" stroke-width="11" pathLength="100" stroke-dasharray="' + Math.min(v, 100) + ' 100" transform="rotate(-90 60 60)"/>' : '') + '<text x="60" y="68" text-anchor="middle" font-size="25">' + Math.round(v) + '%</text></svg><div class="gx-mu">' + label + '</div></div>'; }
  function bar(label, v, mx, text, c) { return '<div>' + label + ' <span class="gx-mu">' + text + '</span><div class="gx-bl"><i style="width:' + Math.min(100, pc(v, mx)) + '%;background:' + c + '"></i></div></div>'; }
  // strip divided into financial-year quarters (Q1 = April to June); all dates sit below it
  function timeline(p) {
    var s = sdate(p), e = edate(p), today = new Date(), done = p.st === 'Completed';
    if (!s || !e) return '<div class="gx-mu">Start or completion date not recorded.</div>';
    function qs(d) { return new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1); }
    function add(d, m) { return new Date(d.getFullYear(), d.getMonth() + m, 1); }
    var last = done ? (e > s ? e : s) : new Date(Math.max(e, today)), A = qs(s), B = add(qs(last), 3);
    var X = function (t) { return 20 + (t - A) / (B - A) * 960; };
    var h = '', q, fy = null, fx = 0, years = [];
    var xs = X(s), xe = X(Math.max(e, s)), ph = done ? 100 : Math.max(0, Math.min(100, num(p.ph)));
    h += '<rect x="20" y="48" width="960" height="16" rx="8" style="fill:#e4e8f0"/><rect x="' + xs + '" y="48" width="' + (xe - xs) * ph / 100 + '" height="16" style="fill:' + col(p) + '"/>';
    var count = 0; for (q = A; q < B; q = add(q, 3)) count++;
    for (q = A; q < B; q = add(q, 3)) {
      var x = X(q), w = X(add(q, 3)) - x, m = q.getMonth(), y = m >= 3 ? q.getFullYear() : q.getFullYear() - 1;
      if (y !== fy) { fy = y; years.push({ y: y, a: x, b: x + w }); } else years[years.length - 1].b = x + w;
      h += '<line x1="' + x + '" x2="' + x + '" y1="44" y2="68" style="stroke:#fff" stroke-width="2"/>';
      if (count <= 40) h += '<text x="' + (x + w / 2) + '" y="38" text-anchor="middle" font-size="10.5" style="fill:#6b7794">Q' + (m >= 3 ? m / 3 : 4) + '</text>';
    }
    years.forEach(function (o) {
      h += '<line x1="' + o.a + '" x2="' + o.a + '" y1="6" y2="68" style="stroke:#9aa6bd"/>';
      if (o.b - o.a > 34) h += '<text x="' + (o.a + o.b) / 2 + '" y="18" text-anchor="middle" font-size="11.5" font-weight="600">' + (o.b - o.a > 70 ? 'FY ' : '') + o.y + '-' + String(o.y + 1).slice(2) + '</text>';
    });
    var marks = [[s, 'Start', '#27406b'], [e, done ? 'Completed' : 'Completion', '#2a9d8f']];
    if (!done) marks.push([today, 'Today', '#5aa9e6']);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var used = [];
    marks.forEach(function (mk) {
      var x = X(mk[0]), text = mk[1] + ': ' + dt(mk[0]), w = text.length * 6.6, anchor = x + w / 2 > 990 ? 'end' : x - w / 2 < 10 ? 'start' : 'middle';
      var l = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2, lv = 0;
      while (used.some(function (u) { return u.lv === lv && l < u.r + 10 && l + w > u.l - 10; })) lv++;
      used.push({ lv: lv, l: l, r: l + w });
      var ty = 92 + lv * 20, tick = done && mk[1] === 'Completed';
      h += '<line x1="' + x + '" x2="' + x + '" y1="64" y2="' + (ty - 13) + '" style="stroke:' + mk[2] + '"/><circle cx="' + x + '" cy="56" r="' + (tick ? 12 : 7) + '" style="fill:' + mk[2] + ';stroke:#fff" stroke-width="2"/>' +
        (tick ? '<text x="' + x + '" y="61" text-anchor="middle" font-size="14" font-weight="700" style="fill:#fff">✓</text>' : '') +
        '<text x="' + x + '" y="' + ty + '" text-anchor="' + anchor + '" font-size="12"' + (tick ? ' font-weight="700"' : '') + '>' + text + '</text>';
    });
    var bottom = 92 + Math.max.apply(null, used.map(function (u) { return u.lv; })) * 20 + 10;
    return '<div class="gx-scroll"><svg viewBox="0 0 1000 ' + bottom + '" style="min-width:720px">' + h + '</svg></div>';
  }
  function funnel(p) {
    var v = [num(p.sa), num(p.re), num(p.ex)], base = Math.max(v[0], v[1], v[2], 1), W = v.map(function (x) { return Math.max(4, 300 * x / base); });
    return '<svg viewBox="0 0 460 184">' + [['Sanctioned', 'var(--ink)'], ['Released', '#5aa9e6'], ['Utilized', '#2a9d8f']].map(function (a, i) {
      var w = W[i], nx = W[Math.min(2, i + 1)], y = i * 62;
      return '<polygon points="' + (160 - w / 2) + ',' + y + ' ' + (160 + w / 2) + ',' + y + ' ' + (160 + nx / 2) + ',' + (y + 56) + ' ' + (160 - nx / 2) + ',' + (y + 56) + '" style="fill:' + a[1] + '"/><text x="325" y="' + (y + 24) + '">' + a[0] + '</text><text x="325" y="' + (y + 44) + '" font-weight="600">₹' + n(v[i], 2) + ' Cr</text>';
    }).join('') + '</svg>';
  }
  function close(focus) { var el = document.getElementById('gx-rec'), id = CUR; if (el) el.remove(); document.body.style.overflow = FS ? 'hidden' : ''; CUR = null; if (focus) { var b = $('#v [data-id="' + id + '"]'); if (b) b.focus(); } }
  function move(d) { var i = LIST.map(function (p) { return p.id; }).indexOf(CUR); if (i >= 0) open(LIST[(i + d + LIST.length) % LIST.length].id); }
  function open(id) {
    var p = LIST.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    stop(); close(); hideTip(); CUR = id;
    var s = sdate(p), e = edate(p), elapsed = s && e ? Math.max(0, Math.min(100, pc(new Date() - s, e - s))) : 0;
    var dm = {}; (DF[p.id] || []).forEach(function (x) { var d = canon(x['District']), o = dm[d] || (dm[d] = [0, 0, 0]); o[0] += num(x['Sanctioned']); o[1] += num(x['Released']); o[2] += num(x['Utilized']); });
    var ds = Object.keys(dm).sort(function (a, b) { return dm[b][0] - dm[a][0]; }), mx = Math.max.apply(null, ds.map(function (d) { return Math.max(dm[d][0], dm[d][1], dm[d][2]); }).concat([1]));
    var dist = ds.map(function (d) { return '<div class="gx-lab"><b>' + E(d) + '</b></div>' + ['Sanctioned', 'Released', 'Utilized'].map(function (l, i) { return bar(l, dm[d][i], mx, '₹' + n(dm[d][i], 2), [PAL[0], PAL[5], PAL[1]][i]); }).join(''); }).join('');
    var cv = {}; (CV[p.id] || []).forEach(function (x) { var k = x['Indicator'] + '|' + x['Unit'], o = cv[k] || (cv[k] = { n: x['Indicator'], u: x['Unit'], v: 0, d: {} }), d = canon(x['District']) || 'District not stated'; o.v += num(x['Value']); o.d[d] = (o.d[d] || 0) + num(x['Value']); });
    var cov = Object.keys(cv).map(function (k) { var c = cv[k], keys = Object.keys(c.d), m = Math.max.apply(null, keys.map(function (d) { return c.d[d]; }).concat([1])); return '<div class="gx-lab"><b>' + E(c.n) + ': ' + n(c.v, 2) + (/^number$/i.test(c.u) ? '' : ' ' + E(c.u)) + '</b></div>' + keys.map(function (d) { return bar(E(d), c.d[d], m, n(c.d[d], 2), '#2a9d8f'); }).join(''); }).join('');
    var rec = document.createElement('div'); rec.id = 'gx-rec'; rec.className = 'gx'; rec.setAttribute('role', 'dialog'); rec.setAttribute('aria-modal', 'true'); rec.setAttribute('aria-label', p.t);
    rec.innerHTML = '<div class="gx-bar">' + [['back', '← Back to all projects'], ['prev', '‹ Previous'], ['next', 'Next ›']].map(function (b) { return '<button type="button" class="gx-btn" id="gx-' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<span style="color:' + col(p) + ';font-weight:600">' + E(p.id) + ' · ' + E(p.st) + '</span><h1>' + E(p.t) + '</h1><div class="gx-mu">' + E(p.s) + '. ' + E(p.dp || 'Department not stated') + '. Agency: ' + E(p.ag || 'Not stated') + '. Districts: ' + E(p.ds.join(', ') || '—') + '.</div>' +
      '<div class="gx-grid gx-rings">' + ring(num(p.ph), 'Physical progress', col(p)) + ring(elapsed, 'Time elapsed', 'var(--ink)') + ring(pc(p.re, p.sa), 'Released of sanctioned', '#5aa9e6') + ring(pc(p.ex, p.sa), 'Utilized of sanctioned', '#2a9d8f') + '</div>' +
      '<div class="gx-card" style="margin-top:16px"><h3>Timeline</h3>' + timeline(p) + '</div>' +
      '<div class="gx-grid"><div class="gx-card"><h3>Fund flow</h3>' + funnel(p) + '</div><div class="gx-card"><h3>Districts</h3>' + (dist || '<div class="gx-mu">Not recorded</div>') + '</div><div class="gx-card"><h3>Coverage</h3>' + (cov || '<div class="gx-mu">Not recorded</div>') + '</div></div>';
    document.body.appendChild(rec); document.body.style.overflow = 'hidden';
    $('#gx-back').onclick = function () { close(true); };
    $('#gx-prev').onclick = function () { move(-1); };
    $('#gx-next').onclick = function () { move(1); };
    $('#gx-back').focus();
  }

  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) {
      if (CUR) { if (e.key === 'Escape') close(true); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); }
      else if (e.key === 'Escape' && FS && $('.gx-wrap')) full(false);
    });
    document.getElementById('tabs').addEventListener('click', function () { stop(); hideTip(); });
    addEventListener('resize', function () { if (FS && $('.gx-wrap')) fit(); });
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && FS && $('.gx-wrap')) full(false); });
    document.getElementById('tabs').addEventListener('click', function () { document.body.style.overflow = ''; });
    var rs = document.getElementById('rs'); if (rs) rs.addEventListener('click', function () { SEC = DEP = PRJ = DIST = null; Q = ''; CUT = 1000; setTimeout(function () { if ($('.gx-wrap')) shell(); }, 0); });
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('.gx-wrap')) paint(); }, 250); });
  }

  V.gx = function (P) {
    FS = false; css(); bind(); close();
    RB = {}; DF = {}; CV = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    (DRAW.coverage || []).forEach(function (r) { (CV[r['Project ID']] = CV[r['Project ID']] || []).push(r); });
    ALL = P.slice().sort(function (a, b) { return D.sec.indexOf(a.s) - D.sec.indexOf(b.s) || num(b.sa) - num(a.sa); });
    DIST = null;
    shell();
  };
})();
