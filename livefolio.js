'use strict';
// Living portfolio. Loaded by app.js from the Overview tab, and drawn into the card with id "lv".
// One bubble per project: it appears on its start date, floats in its sector cluster, and becomes a tick when finished
// (completed projects only, on their completion date). Bubble size is the sanctioned cost. No overdue wording is used.
// Dates (day/month/year text) and district amounts come from the live data link; amounts and progress are as of today.
(function () {
  var RAW = null, RB = {}, DF = {}, LOADING = false, LERR = false, TOK = 0, LASTP = [], BOUND = false;
  var NAVY = '#27406b', DONE = '#2a9d8f';

  // ---------- helpers ----------
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function n1(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function rs(x) { return '₹ ' + num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr'; }
  function rs0(x) { return '₹ ' + Math.round(num(x)).toLocaleString('en-IN') + ' Cr'; }
  function pc0(v) { return Math.round(num(v) * 100) + '%'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sec(p) { return p.s || 'Other'; }
  function pal(i) { return (typeof PAL !== 'undefined' && PAL.length) ? PAL[i % PAL.length] : NAVY; }
  function pd(s) {
    var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || ''));
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dfmt(d) { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function mfmt(d) { return new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); }
  function cv(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  // ---------- styles ----------
  function css() {
    if (document.getElementById('lv-css')) return;
    var s = document.createElement('style'); s.id = 'lv-css';
    s.textContent = [
      '.lv-ctrl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:2px 0 10px}',
      '.lv-ctrl button{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:5px 12px;cursor:pointer;min-width:78px;font-size:12px}.lv-ctrl button:hover{border-color:' + NAVY + '}',
      '.lv-ctrl input[type=range]{flex:1;min-width:180px;accent-color:#5aa9e6}.lv-ctrl select{font:inherit;font-size:12px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:4px 6px}',
      '.lv-dt{font-variant-numeric:tabular-nums;font-weight:650;min-width:84px;text-align:right}',
      '.lv-hd{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline;margin-bottom:6px}.lv-hd b.m{font-size:22px;letter-spacing:-.01em}.lv-hd span{font-size:12.5px;color:var(--mut)}.lv-hd span b{color:var(--ink);font-size:14px}',
      '.lv-lg{display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;color:var(--mut);margin:4px 0}.lv-lg i{display:inline-block;vertical-align:middle;margin-right:5px}',
      '.lv-cv{display:block;width:100%;border-radius:10px;background:rgba(128,140,170,.06)}',
      '#lv-tip{position:fixed;z-index:50;pointer-events:none;background:#1c2f52;color:#fff;font-size:12px;padding:7px 10px;border-radius:7px;max-width:320px;opacity:0;transition:opacity .08s;line-height:1.4}',
      '#lv-pop{position:fixed;z-index:60;width:390px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(15,25,45,.35);padding:16px 16px 14px;display:none}',
      '#lv-pop .lv-x{position:absolute;right:8px;top:8px;border:0;background:transparent;font-size:20px;line-height:1;cursor:pointer;color:var(--mut);padding:4px 8px;border-radius:8px}#lv-pop .lv-x:hover{background:rgba(128,140,170,.18)}',
      '#lv-pop h3{margin:0 28px 3px 0;font-size:15px;line-height:1.3}.lv-meta{font-size:12px;color:var(--mut);margin-bottom:10px}',
      '.lv-bd{display:inline-block;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid currentColor}',
      '.lv-bub{display:flex;justify-content:space-around;align-items:flex-end;gap:4px;margin:8px 0 4px}.lv-b{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;flex:1}',
      '.lv-c{border-radius:50%;display:grid;place-items:center;font-weight:650;font-size:13px;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18)}.lv-b .lb{font-size:12px;font-weight:600}.lv-b .nt{font-size:11px;color:var(--mut);line-height:1.25}',
      '.lv-pb{margin:10px 0 2px}.lv-pb .t{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-bottom:3px}.lv-pb .t b{color:var(--ink)}.lv-pb .b{height:9px;border-radius:5px;background:rgba(128,140,170,.25);overflow:hidden}.lv-pb .b i{display:block;height:100%;border-radius:5px}',
      '.lv-in{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:12.5px;margin:12px 0 0;padding-top:10px;border-top:1px solid var(--line)}.lv-in dt{color:var(--mut)}.lv-in dd{margin:0}',
      '.lv-ds{margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px}.lv-ds .h{color:var(--mut);margin-bottom:4px}.lv-ds div.r{display:grid;grid-template-columns:110px 1fr 70px;gap:8px;align-items:center;margin:3px 0}.lv-ds .tr{height:7px;background:rgba(128,140,170,.25);border-radius:4px;overflow:hidden}.lv-ds .tr i{display:block;height:100%;background:#5aa9e6}.lv-ds .v{text-align:right}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- data ----------
  function load(cb) {
    if (RAW || LERR) return cb();
    if (LOADING) return;
    LOADING = true;
    fetch(C.dataUrl).then(function (r) { return r.json(); }).then(function (a) {
      RAW = a;
      (a.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
      (a.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
      LOADING = false; cb();
    }).catch(function () { LOADING = false; LERR = true; cb(); });
  }

  // ---------- tooltip and popup ----------
  function tipEl() { var t = document.getElementById('lv-tip'); if (!t) { t = document.createElement('div'); t.id = 'lv-tip'; document.body.appendChild(t); } return t; }
  function showTip(html, e) {
    var t = tipEl(); t.innerHTML = html; t.style.opacity = 1;
    var w = t.offsetWidth, h = t.offsetHeight, x = e.clientX + 14, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { var t = document.getElementById('lv-tip'); if (t) t.style.opacity = 0; }
  function popEl() { var p = document.getElementById('lv-pop'); if (!p) { p = document.createElement('div'); p.id = 'lv-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Project details'); document.body.appendChild(p); } return p; }
  function closePop() { var p = document.getElementById('lv-pop'); if (p) p.style.display = 'none'; }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
    document.addEventListener('mousedown', function (e) {
      var p = document.getElementById('lv-pop');
      if (p && p.style.display === 'block' && !p.contains(e.target) && !(e.target.closest && e.target.closest('.lv-cv'))) closePop();
    });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if ($('#lv') && RAW) window.LIVEP(LASTP); }, 250); });
  }
  function bubble(col, val, ref, label, note) {
    var d = Math.round(58 + 62 * Math.sqrt(Math.max(ref > 0 ? val / ref : 0, 0)));
    return '<div class="lv-b"><div class="lv-c" style="width:' + d + 'px;height:' + d + 'px;background:' + col + '">' + n1(val) + '</div><div><div class="lb">' + label + '</div><div class="nt">' + note + '</div></div></div>';
  }
  function bar(label, v, col) {
    return '<div class="lv-pb"><div class="t"><span>' + label + '</span><b>' + Math.round(v) + '%</b></div><div class="b"><i style="width:' + Math.min(100, Math.max(0, v)) + '%;background:' + col + '"></i></div></div>';
  }
  function openPop(r, e, col, T1) {
    var p = r.p, pop = popEl(), sa = num(p.sa), re = num(p.re), ex = num(p.ex), done = p.st === 'Completed';
    var spend = sa > 0 ? ex / sa : 0, absorb = re > 0 ? ex / re : 0;
    var badge = done ? '<span class="lv-bd" style="color:' + DONE + '">✓ Completed</span>' : '<span class="lv-bd" style="color:#b97a00">Ongoing</span>';
    var dm = {}, dl = [];
    (DF[p.id] || []).forEach(function (x) { var d = x['District']; if (!(d in dm)) { dm[d] = 0; dl.push(d); } dm[d] += num(x['Utilized']); });
    var mx = Math.max.apply(null, dl.map(function (d) { return dm[d]; }).concat([1]));
    hideTip();
    pop.innerHTML = '<button class="lv-x" aria-label="Close">×</button><h3>' + E(p.t || '') + '</h3>' +
      '<div class="lv-meta"><span style="color:' + col + '">●</span> ' + E(sec(p)) + ' &nbsp;' + badge + '</div>' +
      '<div class="lv-bub">' + bubble(NAVY, sa, sa, 'Sanctioned', '₹ Cr · approved cost') +
      bubble('#5aa9e6', re, sa, 'Released', '₹ Cr · ' + pc0(sa > 0 ? re / sa : 0) + ' of sanctioned') +
      bubble(DONE, ex, sa, 'Utilized', '₹ Cr · ' + pc0(spend) + ' of sanctioned<br>' + pc0(absorb) + ' of released') + '</div>' +
      bar('Physical progress', num(p.ph), col) + bar('Money spent (of sanctioned)', spend * 100, NAVY) +
      '<dl class="lv-in"><dt>Started</dt><dd>' + dfmt(r.s) + '</dd><dt>' + (done ? 'Completed' : 'Due') + '</dt><dd>' + dfmt(r.e) + '</dd>' +
      '<dt>Unspent cash</dt><dd>' + rs(Math.max(0, re - ex)) + ' released, not spent</dd><dt>Yet to release</dt><dd>' + rs(Math.max(0, sa - re)) + '</dd>' +
      (p.dp ? '<dt>Department</dt><dd>' + E(p.dp) + '</dd>' : '') + (p.ag ? '<dt>Agency</dt><dd>' + E(p.ag) + '</dd>' : '') +
      ((p.ds || []).length ? '<dt>Districts</dt><dd>' + E((p.ds || []).join(', ')) + '</dd>' : '') + '</dl>' +
      (dl.length > 1 ? '<div class="lv-ds"><div class="h">Utilized by district (₹ Cr)</div>' + dl.slice().sort(function (a, b) { return dm[b] - dm[a]; }).map(function (d) {
        return '<div class="r"><span>' + E(d) + '</span><span class="tr"><i style="width:' + (dm[d] / mx * 100) + '%"></i></span><span class="v">' + n1(dm[d]) + '</span></div>';
      }).join('') + '</div>' : '');
    pop.style.display = 'block';
    var w = pop.offsetWidth, h = pop.offsetHeight, x = (e.clientX || innerWidth / 2) + 16, y = (e.clientY || innerHeight / 2) - 40;
    if (x + w > innerWidth - 8) x = Math.max(8, (e.clientX || 0) - w - 16);
    y = Math.max(8, Math.min(y, innerHeight - h - 8));
    pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.scrollTop = 0;
    pop.querySelector('.lv-x').onclick = closePop;
  }

  // ---------- the animation ----------
  function centres(n) {
    var out = [], top = n <= 3 ? 0 : Math.floor(n / 2), bot = n - top, i;
    for (i = 0; i < top; i++) out.push([(i + 1) / (top + 1), .32, true]);
    for (i = 0; i < bot; i++) out.push([(i + 1) / (bot + 1), top ? .80 : .55, !top]);
    return out;
  }
  function mount(host, P) {
    var tok = ++TOK; closePop(); hideTip();
    var title = '<h2>Living portfolio</h2>';
    if (LERR) { host.innerHTML = title + '<div class="sub2">Dates are not available right now. Please try again later.</div>'; return; }
    var rows = [], miss = 0;
    P.forEach(function (p) {
      var r = RB[p.id] || {}, s = pd(r['Start Date']), e = pd(r['Current Completion']) || pd(r['Scheduled Completion']);
      if (!s || !e) { miss++; return; }
      if (e < s) e = s;
      rows.push({ p: p, s: s, e: e, sdt: s.getTime(), edt: e.getTime(), done: p.st === 'Completed' });
    });
    if (!rows.length) { host.innerHTML = title + '<div class="sub2">' + (P.length ? 'No project dates to show.' : 'No projects match the current filters.') + '</div>'; return; }
    var T1 = Date.now(), T0 = new Date(new Date(Math.min.apply(null, rows.map(function (r) { return r.sdt; }))).getFullYear(), 0, 1).getTime();
    var secs = []; rows.slice().sort(function (a, b) { return num(b.p.sa) - num(a.p.sa); }).forEach(function (r) { if (secs.indexOf(sec(r.p)) < 0) secs.push(sec(r.p)); });
    var secBy = {}; secs.forEach(function (s) { secBy[s] = rows.filter(function (r) { return sec(r.p) === s; }); });
    // sector clusters ordered by their sanctioned amount
    secs.sort(function (a, b) { return secBy[b].reduce(function (t, r) { return t + num(r.p.sa); }, 0) - secBy[a].reduce(function (t, r) { return t + num(r.p.sa); }, 0); });
    var CF = centres(secs.length), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var S = { t: reduce ? T1 : T0, playing: !reduce, speed: 1 };
    function fin(r, t) { return r.done && (r.edt <= t || t >= T1 - 1); }

    host.innerHTML = title + '<div class="sub2">Each bubble is a project and appears on its start date. It becomes a ✓ once finished (completed projects only, on their completion date). Time is real; the bubble size is the sanctioned cost. Amounts and progress are as of today and do not move, because there is no month-by-month history.</div>' +
      '<div class="lv-ctrl"><button id="lv-play"></button><button id="lv-rs">↺ Restart</button><input type="range" id="lv-sl" min="0" max="1000" value="0" aria-label="Time position">' +
      '<select id="lv-sp" aria-label="Speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select><span class="lv-dt" id="lv-dt"></span></div>' +
      '<div class="lv-hd"><b class="m" id="lv-m"></b><span id="lv-st"></span></div>' +
      '<div class="lv-lg"><span><i style="width:12px;height:12px;border-radius:50%;background:var(--mut);opacity:.9"></i>in progress</span><span><i style="width:12px;height:12px;border-radius:50%;border:2px solid var(--mut)"></i>finished ✓</span><span>bubble size = sanctioned cost</span><span>click a bubble for details</span></div>' +
      '<canvas class="lv-cv" id="lv-cv"></canvas>' +
      (miss ? '<div class="sub2" style="margin:8px 0 0">' + miss + (miss === 1 ? ' project' : ' projects') + ' without a start or completion date ' + (miss === 1 ? 'is' : 'are') + ' not shown.</div>' : '');

    var cvEl = $('#lv-cv'), fb = document.createElement('button');
    fb.type = 'button'; fb.textContent = LVFS ? '✕ Exit full screen' : '⛶ Full screen'; fb.style.cssText = 'float:right;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:5px 12px;cursor:pointer';
    host.insertBefore(fb, host.firstChild); host.classList.toggle('lv-max', LVFS);
    fb.onclick = function () { lvFull(!LVFS); var d = document, el = d.documentElement; try { var q = LVFS ? el.requestFullscreen && el.requestFullscreen() : d.fullscreenElement && d.exitFullscreen(); if (q && q.catch) q.catch(function () {}); } catch (e) {} };
    var W = LVFS ? cvEl.clientWidth : host.clientWidth, H = LVFS ? Math.max(320, innerHeight - (host.scrollHeight - cvEl.offsetHeight) - 6) : Math.round(clamp(W * .5, 420, 600)), dpr = window.devicePixelRatio || 1, ctx = cvEl.getContext('2d'), k = clamp(W / 760, .7, 1.5);
    cvEl.width = W * dpr; cvEl.height = H * dpr; cvEl.style.height = H + 'px';
    var ink = getComputedStyle(document.body).color, ink2 = cv('--mut') || '#6b7a99', surf = cv('--card') || '#fff';
    var B = rows.map(function (r) {
      var si = secs.indexOf(sec(r.p)), c = CF[si];
      return { r: r, si: si, col: pal(si + 1), x: c[0] * W + (Math.random() - .5) * 30, y: c[1] * H + (Math.random() - .5) * 30, vx: 0, vy: 0, g: 0, r0: (3 + Math.sqrt(num(r.p.sa)) * .52) * k };
    });
    var hov = null, lastKey = '';
    cvEl.onmousemove = function (e) {
      var bb = cvEl.getBoundingClientRect(), mx = e.clientX - bb.left, my = e.clientY - bb.top; hov = null;
      B.forEach(function (b) { if (b.g >= .3 && Math.hypot(b.x - mx, b.y - my) <= b.r0 * b.g + 2) hov = b; });
      cvEl.style.cursor = hov ? 'pointer' : 'default';
      if (hov) { var p = hov.r.p; showTip('<b>' + E(p.t || '') + '</b><br>' + dfmt(hov.r.s) + ' → ' + dfmt(hov.r.e) + '<br>Sanctioned ' + n1(p.sa) + ' · ' + Math.round(num(p.ph)) + '% done<br><i>Click for details</i>', e); } else hideTip();
    };
    cvEl.onmouseleave = function () { hov = null; hideTip(); };
    cvEl.onclick = function (e) { if (hov) openPop(hov.r, e, hov.col, T1); };

    function upd() { $('#lv-play').textContent = S.playing ? '⏸ Pause' : '▶ Play'; }
    $('#lv-play').onclick = function () { if (S.t >= T1 - 1) S.t = T0; S.playing = !S.playing; upd(); };
    $('#lv-rs').onclick = function () { S.t = T0; S.playing = true; upd(); };
    $('#lv-sl').oninput = function (e) { S.t = T0 + (T1 - T0) * e.target.value / 1000; };
    $('#lv-sp').onchange = function (e) { S.speed = +e.target.value; };
    upd();

    function frame(ts) {
      var t = S.t; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      B.forEach(function (b) { b.g += ((b.r.sdt <= t ? 1 : 0) - b.g) * .1; });
      var live = B.filter(function (b) { return b.g > .02; }), i, j;
      live.forEach(function (b) {
        var c = CF[b.si], cx = c[0] * W, cy = c[1] * H;
        b.vx += (cx - b.x) * .0035 + (Math.random() - .5) * .09 - (b.y - cy) * .0009;
        b.vy += (cy - b.y) * .0035 + (Math.random() - .5) * .09 + (b.x - cx) * .0009;
      });
      for (i = 0; i < live.length; i++) for (j = i + 1; j < live.length; j++) {
        var a = live[i], b2 = live[j], dx = b2.x - a.x, dy = b2.y - a.y, d = Math.hypot(dx, dy) || .01, m = (a.r0 * a.g + b2.r0 * b2.g) * 1.05;
        if (d < m) { var f = (m - d) * .5 / d; dx *= f; dy *= f; a.x -= dx; a.y -= dy; b2.x += dx; b2.y += dy; }
      }
      live.forEach(function (b) { b.x += b.vx; b.y += b.vy; b.vx *= .86; b.vy *= .86; var r = b.r0 * b.g; b.x = clamp(b.x, r, W - r); b.y = clamp(b.y, r, H - r); });
      var L = 0, D = 0, F = 0;
      B.forEach(function (b) { if (b.r.sdt <= t) { L++; if (fin(b.r, t)) D++; else F += num(b.r.p.sa); } });
      secs.forEach(function (s, si) {
        var c = CF[si], n = secBy[s], la = n.filter(function (r) { return r.sdt <= t; }).length, dn = n.filter(function (r) { return r.sdt <= t && fin(r, t); }).length;
        var ly = c[2] ? H * .05 + 8 : H * .64;
        ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.font = '650 13px Inter,system-ui,sans-serif'; ctx.fillText(s.length > 34 ? s.slice(0, 32) + '…' : s, c[0] * W, ly);
        ctx.fillStyle = ink2; ctx.font = '11.5px Inter,system-ui,sans-serif'; ctx.fillText(la + '/' + n.length + ' launched · ' + dn + ' done', c[0] * W, ly + 15);
        ctx.fillStyle = pal(si + 1); ctx.fillRect(c[0] * W - 14, ly + 20, 28, 3);
      });
      live.slice().sort(function (a, b) { return b.r0 - a.r0; }).forEach(function (b) {
        var r = b.r0 * b.g, done = fin(b.r, t);
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.globalAlpha = done ? .28 : .88; ctx.fillStyle = b.col; ctx.fill(); ctx.globalAlpha = 1;
        ctx.lineWidth = done ? 2 : 1.5; ctx.strokeStyle = done ? b.col : surf; ctx.stroke();
        if (done && r > 7) { ctx.fillStyle = ink; ctx.font = '700 ' + Math.round(r * .9) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', b.x, b.y + 1); ctx.textBaseline = 'alphabetic'; }
        if (b === hov) { ctx.beginPath(); ctx.arc(b.x, b.y, r + 3, 0, 7); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke(); }
      });
      var key = mfmt(t) + L + D;
      if (key !== lastKey) { lastKey = key; $('#lv-m').textContent = mfmt(t); $('#lv-st').innerHTML = '<span>Launched <b>' + L + '</b></span> <span>Finished <b>' + D + '</b></span> <span>In flight <b>' + rs0(F) + '</b></span>'; }
    }
    var last = 0;
    function loop(ts) {
      if (tok !== TOK || !document.body.contains(host)) { hideTip(); return; }
      var dt = last ? Math.min(ts - last, 100) : 0; last = ts;
      if (S.playing) { S.t += (T1 - T0) / 28000 * S.speed * dt; if (S.t >= T1) { S.t = T1; S.playing = false; upd(); } }
      $('#lv-sl').value = (S.t - T0) / (T1 - T0) * 1000; $('#lv-dt').textContent = mfmt(S.t);
      frame(ts); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  var LVFS = false;
  function lvFull(on) { LVFS = on; document.body.style.overflow = on ? 'hidden' : ''; if ($('#lv')) window.LIVEP(LASTP); }
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && LVFS) lvFull(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && LVFS) lvFull(false); });
  addEventListener('resize', function () { if (LVFS && $('#lv')) window.LIVEP(LASTP); });
  var st = document.createElement('style'); st.textContent = '#lv.lv-max{position:fixed;inset:0;z-index:40;margin:0;border-radius:0;overflow:auto;padding:8px 14px}#lv.lv-max .sub2{display:none}#lv.lv-max h2{margin:0 0 4px;font-size:15px}'; document.head.appendChild(st);
  window.LIVEP = function (P) {
    LASTP = P; css(); bind();
    var host = $('#lv'); if (!host) return;
    if (!RAW && !LERR) {
      host.innerHTML = '<h2>Living portfolio</h2><div class="sub2">Loading…</div>';
      load(function () { if ($('#lv')) window.LIVEP(LASTP); });
      return;
    }
    mount(host, P);
  };
})();
