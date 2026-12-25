'use strict';
// Project Atlas tab: every project as a star radiating from OMBADC through its sector; a star opens the full record.
// All figures come from window.DRAW. District amounts come only from the district financial rows. No overdue or delay wording.
(function () {
  var LIST = [], CUR = null, RB = {}, DF = {}, CV = {}, BOUND = false, INTRO = true;
  var SC = ['#d97757', '#6a9bcc', '#788c5d', '#c9a27e', '#c46686', '#cbb26a', '#9a8fc0'];
  var DAY = true; try { DAY = localStorage.getItem('ombadc-atlas-mode') !== 'night'; } catch (e) {}
  function setMode() { DAY = !DAY; try { localStorage.setItem('ombadc-atlas-mode', DAY ? 'day' : 'night'); } catch (e) {} }
  function modeLabel() { return DAY ? '☾ Night view' : '☀ Day view'; }

  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sum(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function n(x, d) { return num(x).toLocaleString('en-IN', { maximumFractionDigits: d || 0 }); }
  function pd(s) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function dt(d) { return d ? d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'Not recorded'; }
  function raw(p) { return RB[p.id] || {}; }
  function sdate(p) { return pd(raw(p)['Start Date']); }
  function edate(p) { return pd(raw(p)['Current Completion']) || pd(raw(p)['Scheduled Completion']); }
  function col(p) { return p.st === 'Completed' ? '#788c5d' : p.st === 'Ongoing' ? '#6a9bcc' : '#b0aea5'; }
  function sc(s) { return SC[Math.max(0, D.sec.indexOf(s)) % SC.length]; }
  function short(p) { return String(p.id).replace(/\D/g, '').replace(/^0+(?=\d\d)/, ''); }
  function hex(x, y, r) { return [0, 1, 2, 3, 4, 5].map(function (i) { return (x + r * Math.cos(i * Math.PI / 3)).toFixed(1) + ',' + (y + r * Math.sin(i * Math.PI / 3)).toFixed(1); }).join(' '); }

  function css() {
    if (document.getElementById('gx-css')) return;
    var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Lora:wght@400;500&display=swap'; document.head.appendChild(f);
    var s = document.createElement('style'); s.id = 'gx-css';
    s.textContent = [
      'main:has(.gx-wrap)>#kpis{display:none}',
      '.gx{--bg:#faf9f5;--pn:#f0eee6;--ln:#e3dfd3;--tx:#141413;--mu:#6e6c64;--cd:#fff;color:var(--tx);background:var(--bg)}',
      '.gx.night{--bg:#141413;--pn:#1f1e1d;--ln:#3a3935;--tx:#faf9f5;--mu:#b0aea5;--cd:#1f1e1d}',
      '.gx h1,.gx h2,.gx h3,.gx-serif{font-family:Lora,Georgia,serif;font-weight:500}',
      '.gx-wrap{border:1px solid var(--ln);border-radius:24px;padding:22px}.gx-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.gx-top h2{margin:0;font-size:28px}.gx-mu{color:var(--mu);font-size:12.5px}',
      '.gx-btn{font:inherit;font-size:13px;background:transparent;color:var(--tx);border:1px solid var(--ln);border-radius:8px;padding:6px 14px;cursor:pointer;white-space:nowrap}',
      '.gx-info{min-height:92px;margin-top:12px;border-top:1px solid var(--tx);border-bottom:1px solid var(--ln);padding:10px 0}.gx-info b{display:block;font:500 17px/1.4 Lora,Georgia,serif;margin:2px 0}',
      '.gx-svg{display:block;width:100%;max-width:940px;margin:0 auto;fill:var(--tx)}.gx-star{cursor:pointer;transition:opacity .15s}.gx-svg:has(.gx-star:hover) .gx-star:not(:hover){opacity:.18}.gx-star:hover{filter:brightness(1.2)}.gx-star:focus{outline:none}.gx-star:focus-visible{filter:drop-shadow(0 0 6px #d97757)}',
      '.gx-flow{stroke-dasharray:3 9;animation:gx-flow 1.6s linear infinite}@keyframes gx-flow{to{stroke-dashoffset:-24}}',
      '.gx-pop{transform-box:fill-box;transform-origin:center;animation:gx-pop .5s cubic-bezier(.2,1.6,.4,1) backwards}@keyframes gx-pop{from{transform:scale(0) rotate(-60deg);opacity:0}}',
      '.gx-key{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;font-size:12px;color:var(--mu);margin-top:8px}.gx-key i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}',
      '.gx-list h3{margin:18px 0 4px;font-size:16px}.gx-item{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln);background:none;color:var(--tx);font:inherit;font-size:13px;padding:10px 0;cursor:pointer}.gx-item i{flex:none;width:11px;height:11px;border-radius:50%}.gx-item span{flex:1}',
      '#gx-rec{position:fixed;inset:0;z-index:80;overflow:auto;padding:20px max(4vw,calc(50% - 600px)) 40px;padding-top:max(20px,env(safe-area-inset-top))}',
      '#gx-rec h1{font-size:clamp(23px,3vw,36px);line-height:1.2;margin:6px 0}.gx-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}',
      '.gx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px;margin-top:16px}.gx-rings{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}',
      '.gx-card{border:1px solid var(--ln);border-radius:16px;padding:18px;background:var(--cd);min-width:0}.gx-card h3{margin:0 0 10px;font-size:18px}',
      '.gx-card svg{display:block;width:100%;fill:var(--tx);font-size:12px}.gx-lab{margin-top:10px;font-size:12.5px}.gx-bl{height:6px;background:var(--ln);margin:3px 0 8px}.gx-bl i{display:block;height:100%}.gx-scroll{overflow-x:auto}',
      '@media(prefers-reduced-motion:reduce){.gx-flow,.gx-pop{animation:none}}',
      '@media print{body:has(#gx-rec)>*:not(#gx-rec){display:none!important}#gx-rec{position:static;padding:0}#gx-rec .gx-bar{display:none}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- the constellation ----------
  function star(secs) {
    var C = 600, total = LIST.length, step = 2 * Math.PI / (total + secs.length), a = -Math.PI / 2, h = '', no = 0, i;
    function xy(an, r) { return [(C + r * Math.cos(an)).toFixed(1), (C + r * Math.sin(an)).toFixed(1)]; }
    function link(a1, r1, a2, r2, c, w, cls) { var m = (r1 + r2) / 2; return '<path class="' + (cls || '') + '" d="M' + xy(a1, r1) + 'C' + xy(a1, m) + ' ' + xy(a2, m) + ' ' + xy(a2, r2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity=".65"/>'; }
    for (i = 0; i < 140; i++) h += '<circle cx="' + (i * 397) % 1200 + '" cy="' + (i * (i * 7 + 131)) % 1200 + '" r="' + (i % 9 ? .9 : 2) + '" style="fill:var(--tx)" opacity="' + (.08 + (i % 5) / 28) + '"/>';
    secs.forEach(function (s) {
      var g = LIST.filter(function (p) { return p.s === s; }), c = sc(s), m = a + (g.length - 1) * step / 2, q = xy(m, 190);
      h += link(m, 74, m, 160, c, 2 + Math.sqrt(sum(g, 'sa')) / 14, 'gx-flow');
      g.forEach(function (p) {
        var at = xy(a, 410), x = +at[0], y = +at[1], r = 10 + Math.min(6, Math.sqrt(num(p.sa)) / 11), deg = a * 180 / Math.PI, left = Math.cos(a) < 0, t = xy(a, 440), ph = Math.max(0, Math.min(100, num(p.ph)));
        h += '<g class="gx-star" data-id="' + E(p.id) + '" tabindex="0" role="button" aria-label="' + E(p.t) + '">' + link(m, 222, a, 410 - r, c, 1.2) +
          '<g' + (INTRO ? ' class="gx-pop" style="animation-delay:' + (no++ * 25) + 'ms"' : '') + '><polygon points="' + hex(x, y, r) + '" fill="' + col(p) + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (r + 4) + '" fill="none" stroke="var(--ln)" stroke-width="2.5"/>' +
          (ph > 0 ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 4) + '" fill="none" style="stroke:var(--tx)" stroke-width="2.5" pathLength="100" stroke-dasharray="' + ph + ' 100" transform="rotate(-90 ' + x + ' ' + y + ')"/>' : '') +
          '<text x="' + t[0] + '" y="' + t[1] + '" font-size="13" text-anchor="' + (left ? 'end' : 'start') + '" dominant-baseline="middle" transform="rotate(' + (left ? deg + 180 : deg) + ' ' + t[0] + ' ' + t[1] + ')" style="fill:var(--mu)">' + E(short(p)) + '</text></g></g>';
        a += step;
      });
      h += '<g><title>' + E(s) + '</title><polygon points="' + hex(+q[0], +q[1], 34) + '" style="fill:var(--bg)" stroke="' + c + '" stroke-width="3"/><text x="' + q[0] + '" y="' + q[1] + '" text-anchor="middle" font-size="11" font-weight="600">' + E(s.split(' ')[0]) + '</text><text x="' + q[0] + '" y="' + (+q[1] + 15) + '" text-anchor="middle" font-size="11">' + g.length + '</text></g>';
      a += step;
    });
    h += '<polygon points="' + hex(C, C, 80) + '" fill="#faf9f5" stroke="#d97757" stroke-width="5"/><text x="600" y="598" text-anchor="middle" class="gx-serif" font-size="26" style="fill:#141413">OMBADC</text><text x="600" y="624" text-anchor="middle" font-size="15" style="fill:#141413">₹' + n(sum(LIST, 'sa')) + ' Cr</text>';
    return '<svg class="gx-svg" viewBox="105 105 990 990">' + h + '</svg>';
  }

  function board() {
    var v = $('#v');
    if (!LIST.length) { v.innerHTML = '<div class="gx-wrap gx ' + (DAY ? 'day' : 'night') + '"><h2>Project Atlas</h2><div class="gx-mu">No projects match the current filters. Press Reset to see all projects.</div></div>'; return; }
    var secs = D.sec.filter(function (s) { return LIST.some(function (p) { return p.s === s; }); });
    var narrow = v.clientWidth < 700;
    var sts = uniq(LIST.map(function (p) { return p.st; }));
    var key = '<div class="gx-key">' + sts.map(function (s) { return '<span><i style="background:' + col({ st: s }) + '"></i>' + E(s) + '</span>'; }).join('') + (narrow ? '' : '<span>Ring: physical progress</span><span>Star size: sanctioned amount</span>') + '</div>';
    var body = narrow ? '<div class="gx-list">' + secs.map(function (s) {
      return '<h3 style="color:' + sc(s) + '">' + E(s) + '</h3>' + LIST.filter(function (p) { return p.s === s; }).map(function (p) { return '<button type="button" class="gx-item" data-id="' + E(p.id) + '"><i style="background:' + col(p) + '"></i><span>' + E(p.t) + '</span><b>' + Math.round(num(p.ph)) + '%</b></button>'; }).join('');
    }).join('') + '</div>' : '<div class="gx-info" aria-live="polite"></div>' + star(secs);
    v.innerHTML = '<div class="gx-wrap gx ' + (DAY ? 'day' : 'night') + '"><div class="gx-top"><div><h2>Project Atlas</h2><div class="gx-mu">' + LIST.length + ' projects, ₹ ' + n(sum(LIST, 'sa')) + ' Cr sanctioned. Select a project to open its full record.</div></div><button type="button" class="gx-btn" id="gx-mode">' + modeLabel() + '</button></div>' + key + body + '</div>';
    INTRO = false;
    $('#gx-mode').onclick = function () { setMode(); board(); };
    var info = v.querySelector('.gx-info'), idle = '<b>Point at a star to read a project, select it for the full picture</b><span class="gx-mu">Lines run from OMBADC to each sector and on to its projects.</span>';
    function show(p) { info.innerHTML = '<span style="color:' + col(p) + ';font-weight:600;font-size:12.5px">' + E(short(p)) + ' · ' + E(p.st) + '</span><b>' + E(p.t) + '</b><span class="gx-mu">' + Math.round(num(p.ph)) + '% physical · ₹' + n(p.sa, 2) + ' Cr sanctioned · ' + dt(sdate(p)) + ' to ' + dt(edate(p)) + '</span>'; }
    if (info) info.innerHTML = idle;
    v.querySelectorAll('[data-id]').forEach(function (g) {
      var id = g.getAttribute('data-id'), p = LIST.filter(function (x) { return x.id === id; })[0];
      g.addEventListener('click', function () { open(id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(id); } });
      if (info) { g.addEventListener('mouseenter', function () { show(p); }); g.addEventListener('focus', function () { show(p); }); }
    });
  }

  // ---------- the full-page record ----------
  function ring(v, label, c) { return '<div class="gx-card" style="text-align:center"><svg viewBox="0 0 120 120" style="max-width:140px;margin:auto"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--ln)" stroke-width="11"/>' + (v > 0 ? '<circle cx="60" cy="60" r="50" fill="none" style="stroke:' + c + '" stroke-width="11" pathLength="100" stroke-dasharray="' + Math.min(v, 100) + ' 100" transform="rotate(-90 60 60)"/>' : '') + '<text x="60" y="68" text-anchor="middle" class="gx-serif" font-size="25">' + Math.round(v) + '%</text></svg><div class="gx-mu">' + label + '</div></div>'; }
  function bar(label, v, mx, text, c) { return '<div>' + label + ' <span class="gx-mu">' + text + '</span><div class="gx-bl"><i style="width:' + Math.min(100, pc(v, mx)) + '%;background:' + c + '"></i></div></div>'; }
  function timeline(p) {
    var s = sdate(p), sch = pd(raw(p)['Scheduled Completion']), e = edate(p), today = new Date();
    if (!s || !e) return '<div class="gx-mu">Start or completion date not recorded.</div>';
    var t1 = Math.max(e, sch || e, today), X = function (t) { return 60 + (t - s) / Math.max(1, t1 - s) * 880; };
    function mark(t, label, y, c) { if (!t) return ''; var x = X(t), anchor = x > 820 ? 'end' : x < 180 ? 'start' : 'middle'; return '<line x1="' + x + '" x2="' + x + '" y1="70" y2="' + y + '" style="stroke:' + c + '"/><circle cx="' + x + '" cy="70" r="7" style="fill:' + c + '"/><text x="' + x + '" y="' + (y < 70 ? y - 6 : y + 14) + '" text-anchor="' + anchor + '">' + label + ': ' + dt(t) + '</text>'; }
    return '<div class="gx-scroll"><svg viewBox="0 0 1000 150" style="min-width:620px"><rect x="60" y="65" width="' + (X(e) - 60) + '" height="10" fill="var(--ln)"/><rect x="60" y="65" width="' + (X(e) - 60) * Math.min(100, num(p.ph)) / 100 + '" height="10" fill="' + col(p) + '"/>' +
      mark(s, 'Start', 40, 'var(--tx)') + mark(sch, 'Scheduled', 100, '#d97757') + mark(e, 'Current', 24, '#788c5d') + mark(today, 'Today', 128, '#6a9bcc') + '</svg></div>';
  }
  function funnel(p) {
    var v = [num(p.sa), num(p.re), num(p.ex)], base = Math.max(v[0], v[1], v[2], 1), W = v.map(function (x) { return Math.max(4, 300 * x / base); });
    return '<svg viewBox="0 0 460 184">' + [['Sanctioned', 'var(--tx)'], ['Released', '#6a9bcc'], ['Utilized', '#788c5d']].map(function (a, i) {
      var w = W[i], nx = W[Math.min(2, i + 1)], y = i * 62;
      return '<polygon points="' + (160 - w / 2) + ',' + y + ' ' + (160 + w / 2) + ',' + y + ' ' + (160 + nx / 2) + ',' + (y + 56) + ' ' + (160 - nx / 2) + ',' + (y + 56) + '" style="fill:' + a[1] + '"/><text x="325" y="' + (y + 24) + '">' + a[0] + '</text><text x="325" y="' + (y + 44) + '" font-weight="600">₹' + n(v[i], 2) + ' Cr</text>';
    }).join('') + '</svg>';
  }
  function close(focus) { var el = document.getElementById('gx-rec'), id = CUR; if (el) el.remove(); document.body.style.overflow = ''; CUR = null; if (focus) { var b = $('#v [data-id="' + id + '"]'); if (b) b.focus(); } }
  function move(d) { var i = LIST.map(function (p) { return p.id; }).indexOf(CUR); if (i >= 0) open(LIST[(i + d + LIST.length) % LIST.length].id); }
  function open(id) {
    var p = LIST.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    close(); CUR = id;
    var s = sdate(p), e = edate(p), elapsed = s && e ? Math.max(0, Math.min(100, pc(new Date() - s, e - s))) : 0;
    var dm = {}; (DF[p.id] || []).forEach(function (x) { var d = canon(x['District']), o = dm[d] || (dm[d] = [0, 0, 0]); o[0] += num(x['Sanctioned']); o[1] += num(x['Released']); o[2] += num(x['Utilized']); });
    var ds = Object.keys(dm).sort(function (a, b) { return dm[b][0] - dm[a][0]; }), mx = Math.max.apply(null, ds.map(function (d) { return Math.max(dm[d][0], dm[d][1], dm[d][2]); }).concat([1]));
    var dist = ds.map(function (d) { return '<div class="gx-lab"><b>' + E(d) + '</b></div>' + ['Sanctioned', 'Released', 'Utilized'].map(function (l, i) { return bar(l, dm[d][i], mx, '₹' + n(dm[d][i], 2), ['#d97757', '#6a9bcc', '#788c5d'][i]); }).join(''); }).join('');
    var cv = {}; (CV[p.id] || []).forEach(function (x) { var k = x['Indicator'] + '|' + x['Unit'], o = cv[k] || (cv[k] = { n: x['Indicator'], u: x['Unit'], v: 0, d: {} }), d = canon(x['District']) || 'District not stated'; o.v += num(x['Value']); o.d[d] = (o.d[d] || 0) + num(x['Value']); });
    var cov = Object.keys(cv).map(function (k) { var c = cv[k], keys = Object.keys(c.d), m = Math.max.apply(null, keys.map(function (d) { return c.d[d]; }).concat([1])); return '<div class="gx-lab"><b>' + E(c.n) + ': ' + n(c.v, 2) + (/^number$/i.test(c.u) ? '' : ' ' + E(c.u)) + '</b></div>' + keys.map(function (d) { return bar(E(d), c.d[d], m, n(c.d[d], 2), '#d97757'); }).join(''); }).join('');
    var rec = document.createElement('div'); rec.id = 'gx-rec'; rec.className = 'gx ' + (DAY ? 'day' : 'night'); rec.setAttribute('role', 'dialog'); rec.setAttribute('aria-modal', 'true'); rec.setAttribute('aria-label', p.t);
    rec.innerHTML = '<div class="gx-bar">' + [['back', '← Back to all projects'], ['prev', '‹ Previous'], ['next', 'Next ›'], ['mode2', modeLabel()], ['print', 'Print or save PDF']].map(function (b) { return '<button type="button" class="gx-btn" id="gx-' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<span style="color:' + col(p) + ';font-weight:600">' + E(p.id) + ' · ' + E(p.st) + '</span><h1>' + E(p.t) + '</h1><div class="gx-mu">' + E(p.s) + '. ' + E(p.dp || 'Department not stated') + '. Agency: ' + E(p.ag || 'Not stated') + '. Districts: ' + E(p.ds.join(', ') || '—') + '.</div>' +
      '<div class="gx-grid gx-rings">' + ring(num(p.ph), 'Physical progress', col(p)) + ring(elapsed, 'Time elapsed', 'var(--tx)') + ring(pc(p.re, p.sa), 'Released of sanctioned', '#6a9bcc') + ring(pc(p.ex, p.sa), 'Utilized of sanctioned', '#788c5d') + '</div>' +
      '<div class="gx-card" style="margin-top:16px"><h3>Timeline</h3>' + timeline(p) + '</div>' +
      '<div class="gx-grid"><div class="gx-card"><h3>Fund flow</h3>' + funnel(p) + '</div><div class="gx-card"><h3>Districts</h3>' + (dist || '<div class="gx-mu">Not recorded</div>') + '</div><div class="gx-card"><h3>Coverage</h3>' + (cov || '<div class="gx-mu">Not recorded</div>') + '</div></div>';
    document.body.appendChild(rec); document.body.style.overflow = 'hidden';
    $('#gx-back').onclick = function () { close(true); };
    $('#gx-prev').onclick = function () { move(-1); };
    $('#gx-next').onclick = function () { move(1); };
    $('#gx-mode2').onclick = function () { setMode(); board(); open(id); };
    $('#gx-print').onclick = function () { window.print(); };
    $('#gx-back').focus();
  }

  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) {
      if (!CUR) return;
      if (e.key === 'Escape') close(true); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1);
    });
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('.gx-wrap')) board(); }, 250); });
  }

  V.gx = function (P) {
    css(); bind(); close(); INTRO = true;
    RB = {}; DF = {}; CV = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    (DRAW.coverage || []).forEach(function (r) { (CV[r['Project ID']] = CV[r['Project ID']] || []).push(r); });
    LIST = P.slice().sort(function (a, b) { return D.sec.indexOf(a.s) - D.sec.indexOf(b.s) || num(b.sa) - num(a.sa); });
    board();
  };
})();
