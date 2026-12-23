'use strict';
// Departments tab. Loaded by app.js the first time the tab is opened.
// All figures come from the live data link (window.DRAW, already fetched by app.js).
// District amounts come only from the district financial rows. No overdue wording is used.
(function () {
  var NS = 'http://www.w3.org/2000/svg', NAVY = '#27406b', DONE = '#2a9d8f', ONG = '#e9b44c', SKY = '#5aa9e6', GREY = '#9aa6bd';
  var SEL = null, PID = null, LP = [], TOK = 0, BOUND = false, RB = {}, DF = {}, SECS = [];

  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function sm(l, k) { return l.reduce(function (a, p) { return a + num(p[k]); }, 0); }
  function n1(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function n2(x) { return num(x).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rs(x) { return '₹ ' + n2(x) + ' Cr'; }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function col(p) { return PAL[(Math.max(0, SECS.indexOf(p.s)) + 1) % PAL.length]; }
  function stc(s) { return s === 'Completed' ? DONE : s === 'Not Started' ? GREY : ONG; }
  function dnm(p) { return p.dp || 'Department not stated'; }
  function pd(s) { var m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function raw(p) { return RB[p.id] || {}; }
  function sd(p) { return pd(raw(p)['Start Date']); }
  function ed(p) { return pd(raw(p)['Current Completion']) || pd(raw(p)['Scheduled Completion']); }
  function dt(d) { return d ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }
  function avg(l) { return l.length ? sm(l, 'ph') / l.length : 0; }
  function el(tag, a, text) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; return e; }
  function badge(s) { return '<span class="dp-bd" style="color:' + (s === 'Ongoing' ? '#b97a00' : stc(s)) + '">' + E(s || '—') + '</span>'; }
  function card(title, sub, body, cls) { return '<div class="card ' + (cls || '') + '"><h2>' + E(title) + '</h2><div class="sub2">' + E(sub) + '</div>' + body + '</div>'; }
  function key(c, t) { return '<span><i style="background:' + c + '"></i>' + E(t) + '</span>'; }

  function css() {
    if (document.getElementById('dp-css')) return;
    var s = document.createElement('style'); s.id = 'dp-css';
    s.textContent = [
      'main:has(.dp-wrap)>#kpis{display:none}',
      '.dp-wrap{display:grid;grid-template-columns:270px minmax(0,1fr);gap:14px;align-items:start}.dp-main{display:flex;flex-direction:column;gap:14px;min-width:0}',
      '.dp-side{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;padding:12px}',
      '.dp-side button{display:block;width:100%;text-align:left;background:none;border:1px solid transparent;border-radius:9px;padding:7px 8px;cursor:pointer;color:var(--ink);font:inherit}',
      '.dp-side button:hover{background:rgba(128,140,170,.1)}.dp-side button[aria-current="true"]{border-color:' + DONE + ';background:rgba(42,157,143,.1)}',
      '.dp-side .n{display:flex;justify-content:space-between;gap:8px;font-size:12px}.dp-side .n b{white-space:nowrap}.dp-side .m{height:4px;border-radius:3px;margin-top:4px;background:rgba(128,140,170,.18)}.dp-side .m i{display:block;height:100%;border-radius:3px;background:' + NAVY + '}',
      '.dp-mob{display:none}.dp-mob select{width:100%;max-width:none;background:var(--card);color:var(--ink);border-color:var(--line)}',
      '.dp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}',
      '.dp-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}',
      '@media(max-width:1150px){.dp-two{grid-template-columns:minmax(0,1fr)}}@media(max-width:850px){.dp-wrap{grid-template-columns:minmax(0,1fr)}.dp-side{display:none}.dp-mob{display:block}}',
      '.dp-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:11.5px;color:var(--mut);margin-bottom:8px}.dp-lg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}',
      '.dp-cv{display:block;width:100%;border-radius:10px;background:radial-gradient(ellipse at 50% 50%,rgba(16,185,129,.13),rgba(16,185,129,.04) 75%)}.dp-sc{overflow-x:auto}.dp-sc svg{display:block}.dp-sc text{font-family:inherit}.dp-hit{cursor:pointer}',
      '.dp-cm{margin:12px 0}.dp-cm .t{display:flex;justify-content:space-between;font-size:12.5px}.dp-cm .t span span{color:var(--mut)}.dp-cm .b{position:relative;height:10px;border-radius:5px;background:rgba(128,140,170,.18);margin-top:4px}.dp-cm .b i{display:block;height:100%;border-radius:5px;background:' + DONE + '}.dp-cm .b u{position:absolute;top:-3px;width:2px;height:16px;background:var(--ink)}',
      '.dp-st{display:flex;height:16px;border-radius:8px;overflow:hidden;gap:2px;margin:3px 0 10px}',
      '.dp-tb{overflow-x:auto}.dp-tb table{width:100%;border-collapse:collapse;font-size:12px}.dp-tb th{text-align:left;color:var(--mut);font-weight:600;padding:6px 8px}.dp-tb td{border-top:1px solid var(--line);padding:7px 8px;vertical-align:top}.dp-tb .r{text-align:right;white-space:nowrap}.dp-tb tr[data-id]{cursor:pointer}.dp-tb tr[data-id]:hover td{background:rgba(128,140,170,.1)}',
      '.dp-bd{display:inline-block;border:1px solid currentColor;border-radius:99px;padding:0 8px;font-size:11px;font-weight:600;white-space:nowrap}',
      '#dp-cap{display:flex;gap:12px;align-items:flex-start;margin-top:10px}#dp-cap:empty{display:none}.dp-back{flex:none;background:rgba(5,150,105,.1);border:1px solid #059669;color:var(--ink);border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit;font-weight:600}',
      '@media(max-width:620px){#dp-cap{flex-direction:column}}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- selection and keys ----------
  var FOCUS = function () {}, LN = '#059669', DOT = '#10b981';
  function open(id) { FOCUS(id, true); }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.dp-wrap') && PID) FOCUS(null); });
    var rt, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if ($('.dp-wrap')) render(); }, 250); });
  }
  function hook(node, p) {
    node.classList.add('dp-hit'); node.setAttribute('tabindex', 0); node.setAttribute('role', 'button'); node.setAttribute('aria-label', p.t);
    node.appendChild(el('title', {}, p.t + ' · ' + rs(p.sa) + ' · ' + Math.round(p.ph) + '% done'));
    node.addEventListener('click', function () { open(p.id); });
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(p.id); });
  }

  // ---------- project constellation ----------
  function bubbles(list) {
    var tok = ++TOK, cv = $('#dp-cv'), W = cv.clientWidth, H = 540, mob = W < 620, dpr = devicePixelRatio || 1, ctx = cv.getContext('2d');
    var still = matchMedia('(prefers-reduced-motion:reduce)').matches, n = list.length;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    var mx = Math.max.apply(null, list.map(function (p) { return num(p.sa); }).concat([1]));
    var k = Math.min(1, Math.sqrt(10 / n)) * (mob ? .72 : 1);
    var B = list.map(function (p, i) {
      var r = (22 + 34 * Math.sqrt(num(p.sa) / mx)) * k, a = i / n * 6.283 + .5, q = i % 2 ? .24 : .37;
      var hx = n === 1 ? W / 2 : W / 2 + Math.cos(a) * W * q * 1.1, hy = n === 1 ? H / 2 : H / 2 + Math.sin(a) * H * q * 1.1;
      return { p: p, r: r, hx: hx, hy: hy, x: W / 2, y: H / 2, cr: r, ph: i * 1.7 };
    });
    var i, j, it;
    for (it = 0; it < 200; it++) {
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        var a = B[i], c = B[j], dx = c.hx - a.hx, dy = c.hy - a.hy, d = Math.hypot(dx, dy) || .1, m = a.r + c.r + (mob ? 16 : 46);
        if (d < m) { var f = (m - d) / d / 2; a.hx -= dx * f; a.hy -= dy * f; c.hx += dx * f; c.hy += dy * f; }
      }
      B.forEach(function (b) { b.hx = Math.max(b.r + 8, Math.min(W - b.r - 8, b.hx)); b.hy = Math.max(b.r + 8, Math.min(H - b.r - 8, b.hy)); });
    }
    // lines: shortest tree joining every bubble, plus each bubble's second nearest neighbour
    var E2 = {}, edges = [];
    function link(i, j) { var key = Math.min(i, j) + '-' + Math.max(i, j); if (!E2[key]) { E2[key] = 1; edges.push([i, j]); } }
    function dist(i, j) { return Math.hypot(B[i].hx - B[j].hx, B[i].hy - B[j].hy); }
    var inT = [0], rest = B.map(function (b, i) { return i; }).slice(1);
    while (rest.length) {
      var best = null;
      inT.forEach(function (i) { rest.forEach(function (j) { var d = dist(i, j); if (!best || d < best[0]) best = [d, i, j]; }); });
      link(best[1], best[2]); inT.push(best[2]); rest.splice(rest.indexOf(best[2]), 1);
    }
    if (n > 2) B.forEach(function (b, i) { var o = B.map(function (c, j) { return j; }).filter(function (j) { return j !== i; }).sort(function (x, y) { return dist(i, x) - dist(i, y); }); link(i, o[1]); });

    var sel = null, info = [], hov = null, since = 0;
    function infoFor(p) {
      var sa = num(p.sa), re = num(p.re), ex = num(p.ex), rr = mob ? 39 : 50;
      var list = [
        ['Sanctioned', '₹' + n1(sa), 'Cr', NAVY], ['Released', '₹' + n1(re), Math.round(pc(re, sa)) + '% of sanctioned', SKY],
        ['Utilized', '₹' + n1(ex), Math.round(pc(ex, re)) + '% of released', DONE], ['Progress', Math.round(p.ph) + '%', 'physical', ONG],
        ['Timeline', sd(p) ? String(sd(p).getFullYear()) + '–' + (ed(p) ? ed(p).getFullYear() : '') : dt(ed(p)), sd(p) ? 'to ' + dt(ed(p)) : 'completion', '#7b6cd9'],
        ['Status', p.st || '—', '', stc(p.st)], ['Agency', p.ag || 'Not stated', '', '#e76f51'],
        ['Districts', String(p.ds.length), p.ds.join(', '), '#8ab17d']];
      return list.map(function (d, i) {
        var a = -1.5708 + i / list.length * 6.283;
        return { l: d[0], v: d[1], s: d[2], c: d[3], pct: d[0] === 'Progress' ? p.ph : null, r: rr, bx: W / 2 + Math.cos(a) * W * (mob ? .36 : .27), by: H / 2 + Math.sin(a) * H * (mob ? .36 : .31), x: W / 2, y: H / 2, ph: i * 2.1 };
      });
    }
    FOCUS = function (id, scroll) {
      sel = B.filter(function (b) { return b.p.id === id; })[0] || null;
      PID = sel ? id : null; since = 0;
      info = sel ? infoFor(sel.p) : [];
      var cap = $('#dp-cap');
      cap.innerHTML = sel ? '<button type="button" class="dp-back">← All projects</button><div><b>' + E(sel.p.t) + '</b><div class="sub2" style="margin:0">' + E(sel.p.s) + ' · Agency: ' + E(sel.p.ag || 'Not stated') + ' · Districts: ' + E(sel.p.ds.join(', ') || '—') +
        ' · Sanctioned ' + rs(sel.p.sa) + ', released ' + rs(sel.p.re) + ', utilized ' + rs(sel.p.ex) + ' · ' + E(sel.p.st) + ', ' + Math.round(sel.p.ph) + '% progress</div></div>' : '';
      if (sel) cap.querySelector('button').onclick = function () { FOCUS(null); };
      if (sel && scroll) cv.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (still) settle();
    };
    function move(t, ease) {
      var others = B.filter(function (b) { return b !== sel; });
      B.forEach(function (b) {
        var tx = b.hx, ty = b.hy, tr = b.r, w = still ? 0 : 4;
        if (sel && b === sel) { tx = W / 2; ty = H / 2; tr = mob ? 50 : 72; w = 0; }
        else if (sel) { var a = -1.5708 + .3927 + others.indexOf(b) / others.length * 6.283; tx = W / 2 + Math.cos(a) * W * .46; ty = H / 2 + Math.sin(a) * H * .455; tr = mob ? 0 : Math.min(22, b.r * .5); }
        tx = Math.max(tr + 4, Math.min(W - tr - 4, tx + Math.sin(t / 1300 + b.ph) * w)); ty = Math.max(tr + 4, Math.min(H - tr - 4, ty + Math.cos(t / 1500 + b.ph) * w));
        b.x += (tx - b.x) * ease; b.y += (ty - b.y) * ease; b.cr += (tr - b.cr) * ease;
      });
      info.forEach(function (s) { var w = still ? 0 : 3; s.x += (s.bx + Math.sin(t / 1100 + s.ph) * w - s.x) * ease; s.y += (s.by + Math.cos(t / 1200 + s.ph) * w - s.y) * ease; });
    }
    function line(a, b, solid, alpha, width) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = LN; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.setLineDash(solid ? [] : [1, 7]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    function spark(a, b, f) {
      if (still) return;
      ctx.fillStyle = DOT; ctx.shadowColor = DOT; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    }
    function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); }
    function wrap(text, width, max) {
      var out = [], cur = '';
      String(text).split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > width && cur) { out.push(cur); cur = w; } else cur = t; });
      out.push(cur);
      if (out.length > max) { out = out.slice(0, max); out[max - 1] += '…'; }
      return out.map(function (s) { var x = s; while (x.length > 2 && ctx.measureText(x).width > width) x = x.slice(0, -2) + '…'; return x; });
    }
    function draw(t) {
      var cs = getComputedStyle(document.body), ink = cs.color, card = getComputedStyle(cv).getPropertyValue('--card').trim() || '#fff', mut = getComputedStyle(cv).getPropertyValue('--mut').trim() || '#6b7794';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      edges.forEach(function (e, i) {
        var a = B[e[0]], b = B[e[1]];
        if (sel && (mob || a === sel || b === sel)) return;
        line(a, b, false, sel ? .35 : .85, 2.4); if (!sel) spark(a, b, (t / 3500 + i * .37) % 1);
      });
      if (sel) info.forEach(function (s, i) {
        var next = info[(i + 1) % info.length];
        line(s, next, false, .85, 2.4); line(sel, s, true, .7, 2.2); spark(sel, s, (t / 2200 + i * .13) % 1);
      });
      B.forEach(function (b) {
        if (b.cr < 2) return;
        var done = b.p.st === 'Completed', on = b === sel;
        ctx.shadowColor = on ? DOT : 'rgba(28,39,64,.25)'; ctx.shadowBlur = on ? 26 : hov === b ? 18 : 8; circle(b.x, b.y, b.cr, card); ctx.shadowBlur = 0;
        ctx.globalAlpha = done && !on ? .45 : .95; circle(b.x, b.y, Math.max(1, b.cr - 3), col(b.p)); ctx.globalAlpha = 1;
        ctx.lineWidth = on ? 4 : hov === b ? 3 : 1.5; ctx.strokeStyle = on || hov === b ? LN : col(b.p); ctx.beginPath(); ctx.arc(b.x, b.y, b.cr, 0, 7); ctx.stroke();
        if (b.cr >= 17) {
          ctx.fillStyle = done && !on ? ink : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = '700 ' + Math.max(10, Math.min(18, b.cr * .32)) + 'px Inter,sans-serif';
          ctx.fillText((done ? '✓ ' : '') + '₹' + F(b.p.sa), b.x, b.y - (b.cr >= 34 ? 8 : 0));
          if (b.cr >= 34) { ctx.font = '500 11px Inter,sans-serif'; wrap(b.p.t, b.cr * 1.55, 2).forEach(function (s, i) { ctx.fillText(s, b.x, b.y + 9 + i * 13); }); }
        }
      });
      info.forEach(function (s) {
        ctx.shadowColor = s.c; ctx.shadowBlur = 14; circle(s.x, s.y, s.r, card); ctx.shadowBlur = 0;
        ctx.lineWidth = 2.5; ctx.strokeStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.stroke();
        if (s.pct !== null) { ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(s.x, s.y, s.r - 5, -1.5708, -1.5708 + Math.min(100, s.pct) / 100 * 6.283); ctx.stroke(); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = mut; ctx.font = '600 ' + (mob ? 9 : 10.5) + 'px Inter,sans-serif'; ctx.fillText(s.l, s.x, s.y - s.r * .46);
        ctx.fillStyle = ink;
        if (s.l === 'Agency') { ctx.font = '600 ' + (mob ? 9 : 10.5) + 'px Inter,sans-serif'; wrap(s.v, s.r * 1.6, 3).forEach(function (x, i) { ctx.fillText(x, s.x, s.y - s.r * .12 + i * (mob ? 11 : 13)); }); }
        else {
          ctx.font = '700 ' + (mob ? 12 : 16) + 'px Inter,sans-serif'; ctx.fillText(s.v, s.x, s.y - 1);
          ctx.fillStyle = mut; ctx.font = '500 ' + (mob ? 8.5 : 10) + 'px Inter,sans-serif'; wrap(s.s, s.r * 1.5, 2).forEach(function (x, i) { ctx.fillText(x, s.x, s.y + s.r * .34 + i * 11); });
        }
      });
    }
    function settle() { move(0, 1); draw(0); }
    function at(e) { var bb = cv.getBoundingClientRect(), x = e.clientX - bb.left, y = e.clientY - bb.top; return B.filter(function (b) { return Math.hypot(b.x - x, b.y - y) <= b.cr; })[0] || null; }
    cv.onmousemove = function (e) { hov = at(e); cv.style.cursor = hov || sel ? 'pointer' : 'default'; cv.title = hov ? hov.p.t + ' · ' + rs(hov.p.sa) : ''; if (still) draw(0); };
    cv.onmouseleave = function () { hov = null; };
    cv.onclick = function (e) {
      var b = at(e); if (b) { FOCUS(b.p.id); return; }
      var bb = cv.getBoundingClientRect(), x = e.clientX - bb.left, y = e.clientY - bb.top;
      if (sel && !info.some(function (s) { return Math.hypot(s.x - x, s.y - y) <= s.r; })) FOCUS(null);
    };
    FOCUS(PID);
    if (still) settle();
    else (function loop(t) { if (tok !== TOK || !document.body.contains(cv)) return; move(t || 0, .09); draw(t || 0); requestAnimationFrame(loop); })(0);
  }

  // ---------- comparison, districts ----------
  function compare(l) {
    var A = D.P;
    function m(x) { return [['Released of sanctioned', pc(sm(x, 're'), sm(x, 'sa'))], ['Utilized of released', pc(sm(x, 'ex'), sm(x, 're'))], ['Utilized of sanctioned', pc(sm(x, 'ex'), sm(x, 'sa'))], ['Avg physical progress', avg(x)], ['Projects completed', pc(x.filter(function (p) { return p.st === 'Completed'; }).length, x.length)]]; }
    var a = m(l), b = m(A);
    return a.map(function (r, i) {
      return '<div class="dp-cm"><div class="t"><span>' + r[0] + '</span><span><b>' + Math.round(r[1]) + '%</b> <span>all: ' + Math.round(b[i][1]) + '%</span></span></div><div class="b"><i style="width:' + Math.min(100, r[1]) + '%"></i><u style="left:' + Math.min(100, b[i][1]) + '%"></u></div></div>';
    }).join('');
  }
  function districts(l) {
    var m = {};
    l.forEach(function (p) {
      (DF[p.id] || []).forEach(function (r) {
        var n = canon(r['District']), o = m[n] || (m[n] = { d: n, s: 0, r: 0, u: 0 });
        o.s += num(r['Sanctioned']); o.r += num(r['Released']); o.u += num(r['Utilized']);
      });
    });
    var rows = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.s - a.s; });
    if (!rows.length) return '<div class="sub2">No district figures available.</div>';
    var mx = Math.max.apply(null, rows.map(function (r) { return Math.max(r.s, r.r, r.u); }).concat([1]));
    function bar(v, c) { return '<div style="display:flex;align-items:center;gap:6px"><i style="height:7px;border-radius:3px;background:' + c + ';width:' + (v / mx * 75) + '%;min-width:2px"></i><span style="font-size:10.5px;color:var(--mut)">' + n1(v) + '</span></div>'; }
    return '<div class="dp-lg">' + key(NAVY, 'Sanctioned') + key(SKY, 'Released') + key(DONE, 'Utilized') + '</div>' + rows.map(function (r) {
      return '<div style="display:grid;grid-template-columns:90px 1fr;gap:8px;align-items:center;margin:8px 0"><span style="font-size:12px">' + E(r.d) + '</span><div>' + bar(r.s, NAVY) + bar(r.r, SKY) + bar(r.u, DONE) + '</div></div>';
    }).join('');
  }

  // ---------- scatter ----------
  function scatter(l) {
    var host = $('#dp-xy'), W = Math.max(host.clientWidth, 300), H = 320, L = 46, R = 14, T = 12, B = 40;
    function x(v) { return L + Math.min(100, Math.max(0, v)) / 100 * (W - L - R); }
    function y(v) { return H - B - Math.min(100, Math.max(0, v)) / 100 * (H - T - B); }
    var s = el('svg', { width: W, height: H });
    for (var v = 0; v <= 100; v += 25) {
      s.appendChild(el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), style: 'stroke:var(--line)' }));
      s.appendChild(el('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 11, style: 'fill:var(--mut)' }, v + '%'));
      s.appendChild(el('text', { x: x(v), y: H - B + 15, 'text-anchor': 'middle', 'font-size': 11, style: 'fill:var(--mut)' }, v + '%'));
    }
    s.appendChild(el('text', { x: (L + W) / 2, y: H - 4, 'text-anchor': 'middle', 'font-size': 11.5, style: 'fill:var(--mut)' }, 'Physical progress'));
    s.appendChild(el('text', { x: 11, y: H / 2, transform: 'rotate(-90 11 ' + H / 2 + ')', 'text-anchor': 'middle', 'font-size': 11.5, style: 'fill:var(--mut)' }, 'Utilized of sanctioned'));
    s.appendChild(el('line', { x1: x(0), y1: y(0), x2: x(100), y2: y(100), style: 'stroke:var(--mut)', 'stroke-dasharray': '5 4' }));
    D.P.filter(function (p) { return dnm(p) !== SEL; }).forEach(function (p) { s.appendChild(el('circle', { cx: x(p.ph), cy: y(pc(p.ex, p.sa)), r: 3.5, fill: GREY, opacity: .45 })); });
    l.forEach(function (p) { var c = el('circle', { cx: x(p.ph), cy: y(pc(p.ex, p.sa)), r: 8, fill: col(p), opacity: .9, style: 'stroke:var(--card)' }); hook(c, p); s.appendChild(c); });
    host.appendChild(s);
  }

  // ---------- timeline ----------
  function timeline(l) {
    var host = $('#dp-tl'), rows = [], miss = 0;
    l.forEach(function (p) { var s = sd(p), e = ed(p); if (s && e) rows.push({ p: p, s: s, e: e < s ? s : e }); else miss++; });
    if (miss) $('#dp-miss').textContent = miss + (miss === 1 ? ' project' : ' projects') + ' without a start or completion date ' + (miss === 1 ? 'is' : 'are') + ' not shown.';
    if (!rows.length) { host.innerHTML = '<div class="sub2">No project dates to show.</div>'; return; }
    rows.sort(function (a, b) { return a.s - b.s; });
    var W = Math.max(host.clientWidth, 720), L = 220, R = 14, T = 24, RH = 24, H = T + rows.length * RH + 18, today = new Date();
    var y0 = Math.min.apply(null, rows.map(function (r) { return r.s.getFullYear(); }));
    var y1 = Math.max(today.getFullYear(), Math.max.apply(null, rows.map(function (r) { return r.e.getFullYear(); })));
    var t0 = new Date(y0, 0, 1), t1 = new Date(y1 + 1, 0, 1);
    function x(d) { return L + (d - t0) / (t1 - t0) * (W - L - R); }
    var s = el('svg', { width: W, height: H });
    for (var y = y0; y <= y1; y++) {
      var xx = x(new Date(y, 0, 1));
      s.appendChild(el('line', { x1: xx, x2: xx, y1: T - 6, y2: H - 16, style: 'stroke:var(--line)' }));
      s.appendChild(el('text', { x: xx + 3, y: 12, 'font-size': 11, style: 'fill:var(--mut)' }, String(y)));
    }
    rows.forEach(function (r, i) {
      var p = r.p, cy = T + i * RH + RH / 2, a = x(r.s), b = x(r.e), c = col(p), g = el('g', {});
      g.appendChild(el('text', { x: 4, y: cy + 4, 'font-size': 11, style: 'fill:var(--ink)' }, cut(p.t, 34)));
      g.appendChild(el('rect', { x: a, y: cy - 4, width: Math.max(b - a, 2), height: 8, rx: 4, fill: c, opacity: .28 }));
      g.appendChild(el('rect', { x: a, y: cy - 4, width: Math.max((b - a) * Math.min(100, p.ph) / 100, 2), height: 8, rx: 4, fill: c }));
      g.appendChild(el('circle', { cx: b, cy: cy, r: 5.5, fill: p.st === 'Completed' ? DONE : 'none', stroke: stc(p.st), 'stroke-width': 2.5 }));
      g.appendChild(el('rect', { x: 0, y: cy - RH / 2, width: W, height: RH, fill: 'transparent' }));
      hook(g, p); s.appendChild(g);
    });
    var tx = x(today);
    s.appendChild(el('line', { x1: tx, x2: tx, y1: T - 6, y2: H - 16, style: 'stroke:var(--mut)', 'stroke-dasharray': '4 3' }));
    s.appendChild(el('text', { x: tx, y: H - 4, 'text-anchor': 'middle', 'font-size': 11, style: 'fill:var(--mut)' }, 'Today'));
    host.appendChild(s);
  }

  // ---------- status, agencies, table ----------
  function status(l) {
    var sts = uniq(l.map(function (p) { return p.st; })).sort();
    function of(s) { return l.filter(function (p) { return p.st === s; }); }
    function bar(label, f) { return '<div class="sub2" style="margin:0">' + label + '</div><div class="dp-st">' + sts.map(function (s) { var v = f(of(s)); return v ? '<i title="' + E(s) + ': ' + n1(v) + '" style="flex:' + v + ';background:' + stc(s) + '"></i>' : ''; }).join('') + '</div>'; }
    var ag = {};
    l.forEach(function (p) { var k = p.ag || 'Not stated'; (ag[k] || (ag[k] = [])).push(p); });
    var rows = Object.keys(ag).sort(function (a, b) { return sm(ag[b], 'sa') - sm(ag[a], 'sa'); });
    return '<div class="dp-lg">' + sts.map(function (s) { return key(stc(s), s + ' ' + of(s).length); }).join('') + '</div>' +
      bar('By number of projects', function (x) { return x.length; }) + bar('By sanctioned amount', function (x) { return sm(x, 'sa'); }) +
      '<div class="dp-tb"><table><tr><th>Implementing agency</th><th class="r">Projects</th><th class="r">Sanctioned (Cr)</th><th class="r">Utilized (Cr)</th></tr>' +
      rows.map(function (k) { return '<tr><td>' + E(k) + '</td><td class="r">' + ag[k].length + '</td><td class="r">' + n2(sm(ag[k], 'sa')) + '</td><td class="r">' + n2(sm(ag[k], 'ex')) + '</td></tr>'; }).join('') + '</table></div>';
  }
  function table(l) {
    return '<div class="dp-tb"><table><tr><th>Project</th><th>Sector</th><th>Status</th><th>Completion</th><th class="r">Sanctioned (Cr)</th><th class="r">Released (Cr)</th><th class="r">Utilized (Cr)</th><th class="r">Progress</th></tr>' +
      l.map(function (p) { return '<tr data-id="' + E(p.id) + '" tabindex="0"><td>' + E(p.t) + '</td><td>' + E(p.s) + '</td><td>' + badge(p.st) + '</td><td>' + dt(ed(p)) + '</td><td class="r">' + n2(p.sa) + '</td><td class="r">' + n2(p.re) + '</td><td class="r">' + n2(p.ex) + '</td><td class="r">' + Math.round(p.ph) + '%</td></tr>'; }).join('') + '</table></div>';
  }

  // ---------- page ----------
  function render() {
    var v = $('#v'), by = {};
    TOK++;
    LP.forEach(function (p) { (by[dnm(p)] || (by[dnm(p)] = [])).push(p); });
    var names = Object.keys(by).sort(function (a, b) { return sm(by[b], 'sa') - sm(by[a], 'sa'); });
    if (!names.length) { v.innerHTML = '<div class="dp-wrap"><div class="card" style="grid-column:1/-1"><h2>Departments</h2><div class="sub2">No projects match the current filters. Press Reset to see all departments.</div></div></div>'; return; }
    if (names.indexOf(SEL) < 0) SEL = names[0];
    var l = by[SEL].slice().sort(function (a, b) { return num(b.sa) - num(a.sa); });
    var mx = sm(by[names[0]], 'sa') || 1, sa = sm(l, 'sa'), re = sm(l, 're'), ex = sm(l, 'ex');
    var done = l.filter(function (p) { return p.st === 'Completed'; }).length;
    var K = [['Projects', l.length, done + ' completed'], ['Sanctioned', cr(sa), Math.round(pc(sa, sm(LP, 'sa'))) + '% of total shown'], ['Released', cr(re), Math.round(pc(re, sa)) + '% of sanctioned'], ['Utilized', cr(ex), Math.round(pc(ex, re)) + '% of released'], ['Avg physical progress', avg(l).toFixed(1) + '%', 'simple average of projects']];
    var used = uniq(l.map(function (p) { return p.s; }));
    v.innerHTML = '<div class="dp-wrap"><div class="card dp-side"><h2>Departments</h2><div class="sub2">Ranked by sanctioned amount</div>' +
      names.map(function (n, i) { var s = sm(by[n], 'sa'); return '<button data-i="' + i + '" aria-current="' + (n === SEL) + '"><div class="n"><span>' + E(n) + '</span><b>₹' + F(s) + ' Cr</b></div><div class="m"><i style="width:' + (s / mx * 100) + '%"></i></div></button>'; }).join('') + '</div>' +
      '<div class="dp-main"><div class="dp-mob"><select id="dp-sel" aria-label="Department">' + names.map(function (n, i) { return '<option value="' + i + '"' + (n === SEL ? ' selected' : '') + '>' + E(n) + '</option>'; }).join('') + '</select></div>' +
      '<h2 style="font-size:19px">' + E(SEL) + '</h2>' +
      '<div class="dp-k">' + K.map(function (k, i) { return '<div class="card k"><div class="l">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="s">' + E(k[2]) + '</div><i style="background:' + PAL[i] + '"></i></div>'; }).join('') + '</div>' +
      card('Projects', 'Each bubble is a project, sized by sanctioned amount (₹ Cr). Faded with ✓ means completed. Click one to open its information bubbles.', '<div class="dp-lg">' + used.map(function (s) { return key(col({ s: s }), s); }).join('') + '</div><canvas class="dp-cv" id="dp-cv"></canvas><div id="dp-cap"></div>') +
      '<div class="dp-two">' + card('Compared with all projects', 'Bar is this department. The dark mark is all projects together.', compare(l)) + card('District money', '₹ Cr, for this department’s projects', districts(l)) + '</div>' +
      '<div class="dp-two">' + card('Spending and physical progress', 'Above the dashed line, spending is ahead of work. Grey dots are other departments.', '<div class="dp-sc" id="dp-xy"></div>') + card('Status and agencies', 'Where projects stand and who is executing them', status(l)) + '</div>' +
      card('Timeline', 'Faded bar is the planned span, solid part is physical progress, circle is the completion date.', '<div class="dp-sc" id="dp-tl"></div><div class="sub2" id="dp-miss" style="margin:8px 0 0"></div>') +
      card('Project table', 'Click a row for details', table(l)) + '</div></div>';
    function pick(i) { SEL = names[i]; PID = null; render(); }
    v.querySelectorAll('.dp-side button').forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-i')); }; });
    $('#dp-sel').onchange = function () { pick(+this.value); };
    v.querySelectorAll('tr[data-id]').forEach(function (r) { r.onclick = function () { open(r.getAttribute('data-id')); }; r.onkeydown = function (e) { if (e.key === 'Enter') r.onclick(); }; });
    bubbles(l); scatter(l); timeline(l);
  }

  V.dp = function (P) {
    css(); bind(); LP = P;
    RB = {}; DF = {};
    (DRAW.projects || []).forEach(function (r) { RB[r['Project ID']] = r; });
    (DRAW.districtFinancials || []).forEach(function (r) { (DF[r['Project ID']] = DF[r['Project ID']] || []).push(r); });
    SECS = D.sec;
    render();
  };
})();
