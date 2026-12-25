'use strict';
// Project Atlas tab: all projects on a chess board; a square opens that project as a star constellation.
// All figures come from window.DRAW. District amounts come only from the district financial rows.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var LIST = [], CUR = -1, HI = null, TOK = 0, RB = {}, DF = {}, CV = {}, BOUND = false, COL = {};
  var DAY = true; try { DAY = localStorage.getItem('ombadc-atlas-mode') !== 'night'; } catch (e) {}
  // deeper versions of the night colours, so bubbles read well on the light sky
  var STRONG = { '#8fd8ff': '#1c7fb8', '#b7a6ff': '#6d55c9', '#cdbdff': '#6d55c9', '#ffc2a8': '#c4552f', '#bfe8c4': '#2f7d45', '#d9e4ff': '#3f5fae', '#ffe08a': '#a8780a', '#ffd0a0': '#b8650f', '#a8e6ff': '#1479a8', '#9ff0d8': '#0d8a6c', '#ffb6d5': '#b83b75', '#ffd36b': '#b8860b' };
  function setMode() { DAY = !DAY; try { localStorage.setItem('ombadc-atlas-mode', DAY ? 'day' : 'night'); } catch (e) {} }
  function modeLabel() { return DAY ? '☾ Night view' : '☀ Day view'; }
  function alpha(c, a) { return c.charAt(0) === '#' ? mix(c, c, 0).replace('rgb(', 'rgba(').replace(')', ',' + a + ')') : c.replace('rgb(', 'rgba(').replace(')', ',' + a + ')'); }
  var SPARE = ['#c2527a', '#9a6b42', '#5f7183', '#1f8a9e', '#7d8a2e', '#a4479e', '#b0473c'];
  var NAMED = [[/water/i, '#12998a'], [/educat/i, '#6d55c9'], [/health/i, '#d4553f'], [/environ|forest|pollut/i, '#3b8f45'], [/road|connect|communic/i, '#bd7f10']];
  var IC = {
    drop: 'M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z', school: 'M2.500 9 12 4.500 21.500 9 12 13.500zM6.500 11v5c3 2.600 8 2.600 11 0v-5M21.500 9v6',
    health: 'M9 3.500h6V9h5.500v6H15v5.500H9V15H3.500V9H9z', leaf: 'M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10', road: 'M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3',
    work: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16', star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800-4.300-4.100 5.900-.8z'
  };
  var IR = [[/water/i, 'drop'], [/educat/i, 'school'], [/health/i, 'health'], [/environ|forest|pollut|agri/i, 'leaf'], [/road|connect|communic/i, 'road'], [/skill|livelihood|employ/i, 'work']];

  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function money(x) { return '₹' + num(x).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + ' Cr'; }
  function fm(x) { return num(x).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function pd(s) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }
  function ico(sector) { var i; for (i = 0; i < IR.length; i++) if (IR[i][0].test(sector)) return IR[i][1]; return 'star'; }
  function svg(k, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>'; }
  function mix(c, to, f) { var a = parseInt(c.slice(1), 16), b = parseInt(to.slice(1), 16); function ch(s) { return Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f); } return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')'; }
  function colours() {
    var n = 0; COL = {};
    D.sec.forEach(function (s) { var i; for (i = 0; i < NAMED.length; i++) if (NAMED[i][0].test(s)) { COL[s] = NAMED[i][1]; return; } COL[s] = SPARE[n++ % SPARE.length]; });
  }
  function el(tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function still() { return matchMedia('(prefers-reduced-motion:reduce)').matches; }

  function css() {
    if (document.getElementById('gx-css')) return;
    var s = document.createElement('style'); s.id = 'gx-css';
    s.textContent = [
      'main:has(.gx-wrap)>#kpis{display:none}',
      '.gx-lg{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.gx-lg button{display:flex;gap:7px;align-items:center;font:inherit;font-size:12.5px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:5px 13px;cursor:pointer}.gx-lg i{width:12px;height:12px;border-radius:3px}.gx-lg button[aria-pressed="true"]{outline:2px solid var(--ink)}',
      '.gx-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:10px}.gx-mode{font:inherit;font-size:12.5px;font-weight:600;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:99px;padding:6px 14px;cursor:pointer;white-space:nowrap}',
      '.gx-strip{display:flex;flex-wrap:wrap;gap:6px 22px;justify-content:center;align-items:baseline;padding:10px 16px;margin-bottom:14px;border-radius:12px;border:1px solid var(--line);background:var(--card)}.gx-strip b{font-size:24px}',
      '.gx-frame{padding:16px;border-radius:18px;border:1px solid #cfdcee;background:linear-gradient(160deg,#eef4fd,#e3edf9)}.gx-wrap.night .gx-frame{border-color:#2b3044;background:linear-gradient(160deg,#191c2a,#0e1018)}',
      '.gx-board{display:grid;gap:14px;grid-auto-rows:146px}',
      '.gx-sq{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;border-radius:14px;padding:8px 7px;font:inherit;cursor:pointer;min-width:0;transition:transform .18s,opacity .2s,box-shadow .18s}',
      '.gx-sq:hover,.gx-sq:focus-visible{transform:translateY(-4px);z-index:3;box-shadow:0 12px 24px rgba(28,39,64,.25)!important}.gx-sq.dim{opacity:.18}',
      '.gx-no{position:absolute;left:8px;top:6px;font-size:10.5px;font-weight:700;opacity:.65}.gx-st{position:absolute;right:8px;top:3px;font-size:16px;color:#ffd95e;text-shadow:0 1px 2px rgba(0,0,0,.5)}',
      '.gx-ring{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center}.gx-ring span{width:38px;height:38px;border-radius:50%;display:grid;place-items:center}',
      '.gx-nm{font-size:11.5px;line-height:15px;font-weight:600;text-align:center;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:45px;max-width:100%}.gx-pc{font-size:10.5px;opacity:.85}',
      '#gx-sky{position:fixed;inset:0;z-index:80;background:radial-gradient(ellipse at 85% 12%,#17132b,#06060b 55%,#010103);color:#fff;overflow:hidden}#gx-sky canvas{position:absolute;inset:0;width:100%;height:100%}',
      '.gx-bar{position:absolute;left:0;right:0;top:0;z-index:5;display:flex;justify-content:space-between;gap:8px;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top))}',
      '.gx-bar button{font:inherit;font-size:13px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);border-radius:99px;padding:6px 14px;cursor:pointer}',
      '.gx-scroll{position:absolute;left:0;right:0;top:54px;bottom:0;overflow:auto}.gx-stage{position:relative;margin:0 auto}.gx-stage svg{position:absolute;left:0;top:0;pointer-events:none}',
      '.gx-node{position:absolute;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px;box-sizing:border-box;border:1.5px solid;background:radial-gradient(circle at 50% 35%,#2a2c3c,#08090f 70%);color:#fff;font:inherit;cursor:pointer;transition:left .9s cubic-bezier(.2,.8,.2,1),top .9s cubic-bezier(.2,.8,.2,1),opacity .6s,transform .9s}',
      '.gx-node small{font-size:10.5px;line-height:1.2}.gx-node b{font-size:12.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px}',
      '.gx-node.start{opacity:0;transform:rotate(-200deg) scale(.2)}',
      '@keyframes gx-tw{50%{filter:brightness(1.35)}}.gx-node.tw{animation:gx-tw 2.8s ease-in-out infinite}',
      '.gx-panel{position:absolute;z-index:6;left:50%;bottom:14px;transform:translateX(-50%);width:440px;max-width:calc(100vw - 20px);max-height:52vh;overflow:auto;background:rgba(14,15,26,.97);border:1px solid rgba(255,255,255,.28);border-radius:14px;padding:14px 16px}',
      '.gx-panel h3{margin:0 30px 8px 0;font-size:14px}.gx-panel .x{position:absolute;right:8px;top:8px;background:none;border:0;color:#fff;font-size:20px;cursor:pointer}',
      '.gx-row{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:12px;margin:6px 0}.gx-row i{display:block;height:8px;border-radius:4px}',
      '#gx-sky.day{background:radial-gradient(ellipse at 85% 12%,#e6e4fa,#eaf2fd 55%,#f7faff);color:#1c2740}',
      '#gx-sky.day .gx-bar button{color:#1c2740;background:rgba(255,255,255,.8);border-color:#b9c8e0}',
      '#gx-sky.day .gx-node{border-width:2.5px;background:radial-gradient(circle at 50% 35%,#ffffff,#f1f6ff 75%);color:#1c2740}#gx-sky.day .gx-node.tw{animation-name:gx-tw-day}@keyframes gx-tw-day{50%{filter:brightness(1.04) saturate(1.5)}}',
      '#gx-sky.day .gx-panel{background:rgba(255,255,255,.98);border-color:#c5d3ea;box-shadow:0 14px 40px rgba(28,39,64,.2)}#gx-sky.day .gx-panel .x{color:#1c2740}#gx-sky.day .gx-row i{filter:brightness(.68) saturate(1.6)}',
      '@media(prefers-reduced-motion:reduce){.gx-sq,.gx-node{transition:none}.gx-node.tw{animation:none}}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- the board ----------
  function board() {
    var v = $('#v');
    if (!LIST.length) { v.innerHTML = '<div class="gx-wrap"><div class="card"><h2>Project Atlas</h2><div class="sub2">No projects match the current filters. Press Reset to see all projects.</div></div></div>'; return; }
    var secs = uniq(LIST.map(function (p) { return p.s; }));
    var total = LIST.reduce(function (a, p) { return a + num(p.sa); }, 0), done = LIST.filter(function (p) { return p.st === 'Completed'; }).length;
    v.innerHTML = '<div class="gx-wrap ' + (DAY ? 'day' : 'night') + '"><div class="gx-top"><div><h2 style="font-size:19px">Project Atlas</h2><div class="sub2">Every project is a square. Click one to open its constellation. Ring shows physical progress, ★ means completed.</div></div><button type="button" class="gx-mode">' + modeLabel() + '</button></div>' +
      '<div class="gx-strip"><span><b>' + LIST.length + '</b> projects</span><span><b>₹ ' + F(total) + '</b> Cr sanctioned</span><span><b>' + done + '</b> completed</span></div>' +
      '<div class="gx-lg">' + D.sec.filter(function (s) { return secs.indexOf(s) >= 0; }).map(function (s) { return '<button type="button" data-s="' + E(s) + '" aria-pressed="' + (HI === s) + '"><i style="background:' + COL[s] + '"></i>' + E(s) + '</button>'; }).join('') + '</div><div class="gx-frame"><div class="gx-board"></div></div></div>';
    var bd = v.querySelector('.gx-board'), W = bd.clientWidth;
    var cols = W >= 900 ? 6 : W >= 660 ? 4 : W >= 440 ? 3 : 2;
    bd.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    v.querySelector('.gx-mode').onclick = function () { setMode(); board(); };
    var html = '';
    LIST.forEach(function (p, i) {
      var deep = (Math.floor(i / cols) + i % cols) % 2, c = COL[p.s], ph = Math.max(0, Math.min(100, num(p.ph)));
      var dark = !DAY && deep;
      var bg = DAY ? (deep ? mix(c, '#ffffff', .86) : '#ffffff') : deep ? 'linear-gradient(145deg,' + mix(c, '#000000', .18) + ',' + mix(c, '#000000', .45) + ')' : 'linear-gradient(145deg,' + mix(c, '#ffffff', .86) + ',' + mix(c, '#ffffff', .68) + ')';
      var ink = dark ? '#ffffff' : '#1c2740';
      var edge = DAY ? 'box-shadow:inset 0 5px 0 ' + c + ',0 2px 8px rgba(28,39,64,.09);' : '';
      html += '<button type="button" class="gx-sq' + (HI && HI !== p.s ? ' dim' : '') + '" data-i="' + i + '" title="' + E(p.t) + '" style="background:' + bg + ';color:' + ink + ';' + edge + '"><span class="gx-no">' + E(String(p.id).replace(/\D/g, '').replace(/^0+(?=\d\d)/, '')) + '</span>' + (p.st === 'Completed' ? '<span class="gx-st"' + (DAY ? ' style="color:#c8920f;text-shadow:none"' : '') + '>★</span>' : '') +
        '<span class="gx-ring" style="background:conic-gradient(' + (dark ? '#ffffff' : c) + ' ' + ph + '%,' + (dark ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.12)') + ' 0)"><span style="background:' + (dark ? mix(c, '#000000', .32) : '#ffffff') + ';color:' + (dark ? '#ffffff' : c) + '">' + svg(ico(p.s), 22) + '</span></span><span class="gx-nm">' + E(p.t) + '</span><span class="gx-pc">' + Math.round(ph) + '% done</span></button>';
    });
    bd.innerHTML = html;
    bd.querySelectorAll('.gx-sq').forEach(function (b) { b.onclick = function () { open(+b.getAttribute('data-i')); }; });
    v.querySelectorAll('.gx-lg button').forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-s'); HI = HI === s ? null : s; board(); }; });
  }

  // ---------- the constellation ----------
  function info(p) {
    var r = RB[p.id] || {};
    var dm = {}; (DF[p.id] || []).forEach(function (x) { var d = canon(x['District']), o = dm[d] || (dm[d] = [0, 0, 0]); o[0] += num(x['Sanctioned']); o[1] += num(x['Released']); o[2] += num(x['Utilized']); });
    var cov = {}; (CV[p.id] || []).forEach(function (x) { var k = x['Indicator'] + '|' + x['Unit'], o = cov[k] || (cov[k] = { n: x['Indicator'], v: 0, d: {} }), d = canon(x['District']) || 'District not stated'; o.v += num(x['Value']); o.d[d] = (o.d[d] || 0) + num(x['Value']); });
    var covs = Object.keys(cov).map(function (k) { return cov[k]; }), dnames = Object.keys(dm).sort(function (a, b) { return dm[b][0] - dm[a][0]; });
    var list = [
      ['Sector', p.s, COL[p.s] === '#6d55c9' ? '#b7a6ff' : '#8fd8ff'], ['Department', p.dp || 'Not stated', '#cdbdff'], ['Implementing agency', p.ag || 'Not stated', '#ffc2a8'],
      ['Districts', p.ds.length + (p.ds.length === 1 ? ' district' : ' districts'), '#bfe8c4', E(p.ds.join(', ') || '—')],
      ['Start date', pd(r['Start Date']), '#d9e4ff'], ['Scheduled completion', pd(r['Scheduled Completion']), '#d9e4ff'], ['Current completion', pd(r['Current Completion']), '#d9e4ff'],
      ['Status', p.st || '—', '#ffe08a'], ['Physical progress', Math.round(num(p.ph)) + '%', '#ffe08a'],
      ['Sanctioned', money(p.sa), '#ffd0a0'], ['Released', money(p.re), '#a8e6ff', Math.round(pc(p.re, p.sa)) + '% of sanctioned'], ['Utilized', money(p.ex), '#9ff0d8', Math.round(pc(p.ex, p.re)) + '% of released']
    ];
    if (dnames.length) list.push(['District money', 'View ▸', '#9ff0d8', dnames.map(function (d) { return '<p style="margin:10px 0 2px"><b>' + E(d) + '</b></p>' + ['Sanctioned', 'Released', 'Utilized'].map(function (l, i) { var mx = Math.max(dm[d][0], dm[d][1], dm[d][2], 1); return '<div class="gx-row"><span>' + l + '</span><span><i style="width:' + (dm[d][i] / mx * 100) + '%;background:' + ['#ffd0a0', '#a8e6ff', '#9ff0d8'][i] + '"></i></span><span>' + money(dm[d][i]) + '</span></div>'; }).join(''); }).join('')]);
    if (covs.length) list.push(['Coverage', covs.length === 1 ? fm(covs[0].v) : covs.length + ' indicators', '#ffb6d5', covs.map(function (c) { var ds = Object.keys(c.d), mx = Math.max.apply(null, ds.map(function (d) { return c.d[d]; }).concat([1])); return '<p style="margin:10px 0 2px"><b>' + E(c.n) + ': ' + fm(c.v) + '</b></p>' + ds.map(function (d) { return '<div class="gx-row"><span>' + E(d) + '</span><span><i style="width:' + (c.d[d] / mx * 100) + '%;background:#ffb6d5"></i></span><span>' + fm(c.d[d]) + '</span></div>'; }).join(''); }).join(''), covs.length === 1 ? covs[0].n : '']);
    return list;
  }

  function close() { TOK++; var s = document.getElementById('gx-sky'); if (s) s.remove(); document.body.style.overflow = ''; CUR = -1; }
  function open(i) {
    close(); CUR = i;
    var p = LIST[i], tok = TOK, list = info(p), calm = still();
    var sky = document.createElement('div'); sky.id = 'gx-sky'; sky.className = DAY ? 'day' : 'night'; sky.setAttribute('role', 'dialog'); sky.setAttribute('aria-modal', 'true'); sky.setAttribute('aria-label', p.t);
    sky.innerHTML = '<canvas></canvas><div class="gx-bar"><button type="button" id="gx-back">← Back to board</button><span><button type="button" id="gx-mode">' + modeLabel() + '</button> <button type="button" id="gx-prev">‹ Previous</button> <button type="button" id="gx-next">Next ›</button></span></div><div class="gx-scroll"><div class="gx-stage"></div></div>';
    document.body.appendChild(sky); document.body.style.overflow = 'hidden';
    $('#gx-back').onclick = function () { var at = CUR; close(); var b = $('.gx-sq[data-i="' + at + '"]'); if (b) b.focus(); };
    $('#gx-prev').onclick = function () { open((i - 1 + LIST.length) % LIST.length); };
    $('#gx-next').onclick = function () { open((i + 1) % LIST.length); };
    $('#gx-back').focus();
    $('#gx-mode').onclick = function () { setMode(); board(); open(i); };

    var vw = sky.clientWidth, vh = sky.clientHeight - 54, stage = sky.querySelector('.gx-stage'), wide = vw >= 820 && vh >= 520;
    var W = wide ? Math.min(vw, 1300) : vw, n = list.length, pos = [], cx, cy, H, size, core = wide ? 184 : 158;
    if (wide) {
      H = Math.max(vh - 6, 580); cx = W / 2; cy = H / 2; size = Math.min(112, H * .18);
      list.forEach(function (x, k) { var a = -1.5708 + k / n * 6.2832, out = 1 - (k % 2) * .05; pos.push([cx + Math.cos(a) * (W / 2 - size / 2 - 18) * .93 * out, cy + Math.sin(a) * (H / 2 - size / 2 - 12) * out]); });
    } else {
      size = Math.min(122, (W - 40) / 2.3); cx = W / 2; cy = core / 2 + 12; H = cy + core / 2 + Math.ceil(n / 2) * (size + 16) + size / 2 + 20;
      list.forEach(function (x, k) { var row = Math.floor(k / 2), left = k % 2 === 0; pos.push([left ? W * .26 : W * .74, cy + core / 2 + 24 + size / 2 + row * (size + 16) + (left ? 0 : size * .35)]); });
    }
    stage.style.width = W + 'px'; stage.style.height = H + 'px';

    var web = el('svg', { width: W, height: H }); stage.appendChild(web);
    var links = pos.map(function (q, k) {
      var mx = (cx + q[0]) / 2 + (q[1] - cy) * (wide ? .14 : .05), my = (cy + q[1]) / 2 - (q[0] - cx) * (wide ? .14 : .05);
      var path = el('path', { d: 'M' + cx + ' ' + cy + 'Q' + mx + ' ' + my + ' ' + q[0] + ' ' + q[1], fill: 'none', stroke: DAY ? '#5b6b8c' : '#dfe6ff', 'stroke-width': 1, opacity: .45 }); web.appendChild(path);
      if (k) web.appendChild(el('line', { x1: pos[k - 1][0], y1: pos[k - 1][1], x2: q[0], y2: q[1], stroke: DAY ? '#44557c' : '#ffffff', 'stroke-width': 1.2, 'stroke-dasharray': '1 8', 'stroke-linecap': 'round', opacity: .5 }));
      return path;
    });
    var sparks = calm ? [] : links.map(function () { var c = el('circle', { r: DAY ? 3.2 : 2.6, fill: DAY ? '#0e9f8a' : '#ffffff', style: 'filter:drop-shadow(0 0 5px ' + (DAY ? '#0e9f8a' : '#ffffff') + ')' }); web.appendChild(c); return c; });

    function node(x, y, d, color, title, value, cls) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gx-node ' + cls;
      if (DAY) color = STRONG[color] || '#3f5fae';
      b.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (x - d / 2) + 'px;top:' + (y - d / 2) + 'px;border-color:' + color + ';box-shadow:0 0 6px ' + alpha(color, DAY ? .35 : 1) + ',0 0 24px ' + alpha(color, DAY ? .3 : .4);
      b.innerHTML = '<small style="color:' + color + '">' + E(title) + '</small><b>' + E(value) + '</b>';
      stage.appendChild(b); return b;
    }
    function panel(title, body) {
      var old = sky.querySelector('.gx-panel'); if (old) old.remove();
      var d = document.createElement('div'); d.className = 'gx-panel';
      d.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><h3>' + E(title) + '</h3>' + body;
      sky.appendChild(d); d.querySelector('.x').onclick = function () { d.remove(); };
    }
    var centre = node(cx, cy, core, '#ffd36b', 'Project ' + String(p.id).replace(/\D/g, ''), p.t, '');
    centre.querySelector('b').style.webkitLineClamp = 5;
    centre.onclick = function () { panel(p.t, '<div>' + E(p.s) + ' · ' + E(p.st) + '</div>'); };
    var nodes = list.map(function (x, k) {
      var q = pos[k], b = node(calm ? q[0] : cx, calm ? q[1] : cy, size, x[2], x[0], x[1], calm ? '' : 'start');
      if (x[0] === 'Coverage' && x[4]) b.querySelector('small').textContent = x[4];
      b.setAttribute('aria-label', x[0] + ': ' + x[1]);
      b.onclick = function () { panel(x[0], x[0] === 'District money' || x[0] === 'Coverage' ? x[3] : '<div style="font-size:14px">' + E(x[1]) + (x[3] ? '<div style="opacity:.75;margin-top:4px">' + x[3] + '</div>' : '') + '</div>'); };
      if (!calm) setTimeout(function () {
        if (tok !== TOK) return;
        b.classList.remove('start'); b.style.left = (q[0] - size / 2) + 'px'; b.style.top = (q[1] - size / 2) + 'px';
        setTimeout(function () { b.style.animationDelay = (k % 5) * .5 + 's'; b.classList.add('tw'); }, 1000);
      }, 120 + k * 110);
      return b;
    });
    sparkle(sky.querySelector('canvas'), tok, calm, links, sparks, nodes.length);
  }

  // real-looking night sky: many small stars, a hazy Milky Way band, some twinkle and a rare shooting star
  function sparkle(cv, tok, calm, links, sparks, count) {
    var w = cv.clientWidth, h = cv.clientHeight, dpr = devicePixelRatio || 1, ctx = cv.getContext('2d');
    cv.width = w * dpr; cv.height = h * dpr;
    var back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height;
    var g = back.getContext('2d'); g.scale(dpr, dpr);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function tone() { var r = Math.random(); if (DAY) return r < .2 ? '200,146,15' : r < .55 ? '14,140,125' : '70,100,190'; return r < .12 ? '255,226,170' : r < .24 ? '190,210,255' : '255,255,255'; }
    function dot(c, x, y, r, col, a) { c.fillStyle = 'rgba(' + col + ',' + a + ')'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var i, len = Math.hypot(w, h), ang = -Math.atan2(h, w);
    g.save(); g.translate(w / 2, h / 2); g.rotate(ang);
    for (i = 0; i < 70; i++) {
      var x = rnd(-len / 2, len / 2), y = (Math.random() + Math.random() - 1) * h * .12, r = rnd(40, 120), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, DAY ? (Math.random() < .3 ? 'rgba(160,140,220,.09)' : 'rgba(120,160,230,.08)') : Math.random() < .3 ? 'rgba(190,160,200,.055)' : 'rgba(170,175,210,.05)'); gr.addColorStop(1, DAY ? 'rgba(160,160,230,0)' : 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (i = 0; i < 1500; i++) dot(g, rnd(-len / 2, len / 2), (Math.random() + Math.random() + Math.random() - 1.5) * h * .2, rnd(.2, .8), tone(), rnd(.2, .7));
    g.restore();
    var area = Math.min(2600, Math.round(w * h / 420));
    for (i = 0; i < area; i++) dot(g, rnd(0, w), rnd(0, h), Math.pow(Math.random(), 3) * 1.4 + .2, tone(), rnd(.25, .9));
    var tw = []; for (i = 0; i < 90; i++) tw.push({ x: rnd(0, w), y: rnd(0, h), r: rnd(.8, 1.9), c: tone(), s: rnd(500, 1600), p: rnd(0, 6) });
    var shoot = null, next = 0;
    function frame(t) {
      if (tok !== TOK) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(back, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tw.forEach(function (s) { var a = calm ? .8 : .35 + .65 * Math.abs(Math.sin(t / s.s + s.p)); dot(ctx, s.x, s.y, s.r, s.c, a); dot(ctx, s.x, s.y, s.r * 3, s.c, a * .12); });
      if (calm) return;
      if (!next) next = t + 2500;
      if (!shoot && t > next) shoot = { x: rnd(w * .2, w * .9), y: rnd(0, h * .4), t: t };
      if (shoot) {
        var f = (t - shoot.t) / 900, sx = shoot.x - f * 260, sy = shoot.y + f * 130, gr = ctx.createLinearGradient(sx, sy, sx + 90, sy - 45);
        var sc = DAY ? '70,100,190' : '255,255,255'; gr.addColorStop(0, 'rgba(' + sc + ',' + (1 - f) + ')'); gr.addColorStop(1, 'rgba(' + sc + ',0)'); ctx.strokeStyle = gr; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 90, sy - 45); ctx.stroke();
        if (f >= 1) { shoot = null; next = t + rnd(3500, 8000); }
      }
      sparks.forEach(function (c, k) { var l = links[k].getTotalLength(), q = links[k].getPointAtLength(((t / 2600 + k * .13) % 1) * l); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) {
      if (CUR < 0) return;
      if (e.key === 'Escape') { var p = $('.gx-panel'); if (p) p.remove(); else close(); }
      else if (e.key === 'ArrowRight') open((CUR + 1) % LIST.length);
      else if (e.key === 'ArrowLeft') open((CUR - 1 + LIST.length) % LIST.length);
    });
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('.gx-wrap')) { var at = CUR; board(); if (at >= 0) open(at); } }, 250); });
  }

  V.gx = function (P) {
    css(); bind(); close(); colours();
    RB = {}; DF = {}; CV = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    (DRAW.coverage || []).forEach(function (r) { (CV[r['Project ID']] = CV[r['Project ID']] || []).push(r); });
    LIST = P.slice().sort(function (a, b) { return D.sec.indexOf(a.s) - D.sec.indexOf(b.s) || num(b.sa) - num(a.sa); });
    board();
  };
})();
