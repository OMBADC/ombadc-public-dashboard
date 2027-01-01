'use strict';
// Districts tab. Loaded by app.js the first time the tab is opened. Everything comes from the live data and map.svg.
(function () {
  var RAW = null, SVG = '', RB = {}, SEL = '';
  var OM = '#27406b', AMB = '#e9b44c';

  function css() {
    if (document.getElementById('di-css')) return;
    var s = document.createElement('style'); s.id = 'di-css';
    s.textContent = '.mh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.mh h2{margin:0;flex:1}.hint{font-size:11px;background:rgba(90,169,230,.15);color:var(--navy);border-radius:4px;padding:3px 9px}' +
      '.zb{width:26px;height:26px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:5px;font-weight:700;cursor:pointer}.lg{display:flex;gap:12px;font-size:11px;color:var(--mut);flex-wrap:wrap;margin-top:6px}.lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}' +
      '.dm{background:rgba(128,140,170,.07);border-radius:8px;overflow:hidden;touch-action:none}.dm svg{display:block;width:100%;height:auto;max-height:620px;cursor:grab}.dm path{fill:#d3d9e5;stroke:#fff;stroke-width:.8;vector-effect:non-scaling-stroke}.dm path.on{fill:' + OM + ';cursor:pointer}.dm path.on:hover{fill:#3d5e99}.dm path.sel{fill:' + AMB + '}' +
      '.dm text{font:600 7px Inter,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#1c2f52;stroke-width:2px}.dm text.c{font-weight:500;font-size:6px}' +
      '#ov2{position:fixed;inset:0;background:rgba(15,25,45,.55);z-index:40;display:flex;align-items:center;justify-content:center;padding:18px}#md{background:var(--card);color:var(--ink);border-radius:12px;width:820px;max-width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35)}' +
      '#mh{background:linear-gradient(120deg,#1c2f52,#27406b);color:#fff;padding:18px 22px}#mh h3{margin:0;font-size:22px}#mh small{color:#9fc3ea;letter-spacing:.08em;text-transform:uppercase;font-size:10px}.x2{float:right;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fff;border-radius:6px;width:30px;height:30px;font-size:16px;cursor:pointer}' +
      '.mk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 10px}.mk>div{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:10px 12px}.mk>div.k1{background:rgba(90,169,230,.22);border-color:rgba(90,169,230,.5);border-top:3px solid #5aa9e6}.mk>div.k2{background:rgba(138,177,125,.22);border-color:rgba(138,177,125,.5);border-top:3px solid #8ab17d}.mk>div.k3{background:rgba(233,180,76,.2);border-color:rgba(233,180,76,.5);border-top:3px solid #e9b44c}.mk b{display:block;font-size:22px}.mk span{font-size:10px;color:#9fc3ea;text-transform:uppercase;letter-spacing:.07em}' +
      '.mb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mb>div{background:rgba(255,255,255,.07);border-radius:6px;padding:8px 12px;font-size:11px;color:#c9dbf2}.mb b{float:right;color:#fff}.pbar{height:5px;background:rgba(128,140,170,.25);border-radius:3px;overflow:hidden;margin-top:5px}.pbar u{display:block;height:100%}' +
      '#mbody{overflow:auto;padding:14px 22px 22px}.sf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.sf button{border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:5px;padding:4px 11px;font-size:11px;cursor:pointer}.sf button.on{background:var(--navy);color:var(--card);border-color:var(--navy)}' +
      '.pc{border:1px solid var(--line);border-left:3px solid var(--navy);border-radius:7px;padding:11px 14px;margin-bottom:9px}.pc h4{margin:0 0 5px;font-size:13px;font-weight:600}.tg{display:inline-block;color:#fff;font-size:9px;font-weight:700;border-radius:3px;padding:2px 8px;text-transform:uppercase;letter-spacing:.04em}' +
      '.pm{display:grid;grid-template-columns:1fr 1fr;gap:3px 14px;margin:8px 0;font-size:11px;color:var(--mut)}.pm b{display:block;color:var(--ink);font-weight:600}.pp{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:10.5px;color:var(--mut)}.pp span b{float:right;color:var(--ink)}@media(max-width:700px){.mk,.mb,.pm,.pp{grid-template-columns:1fr}}';
    s.textContent += '.dx6{grid-column:span 6}.dx12{grid-column:span 12}@media(max-width:900px){.dx6,.dx12{grid-column:span 12}}.dfx{display:flex}.dfx>.card{flex:1;display:flex;flex-direction:column;min-width:0}.dfx .ch{flex:1 1 0;min-height:300px;height:auto;position:relative}.hmw{overflow:auto}.hmt{width:100%;min-width:680px;border-collapse:separate;border-spacing:3px;font-size:12px}' +
      '.hmt th{font-size:10px;font-weight:500;color:var(--mut);text-align:center;padding:4px 2px;vertical-align:bottom;line-height:1.2}.hmt th.tt{font-weight:600}' +
      '.hmt td{text-align:center;padding:9px 4px;border-radius:3px;color:var(--ink)}.hmt td.dn{text-align:left;color:var(--mut);padding-left:2px;white-space:nowrap}.hmt td.e{color:var(--mut);opacity:.55}.hmt .tt{font-weight:700;color:var(--ink)}';
    // pop-up: deep teal green header, and one colour each for Sanctioned, Released and Utilized
    s.textContent += '#mh{background:linear-gradient(120deg,#0d3b35,#12735f)}#mh small{color:#a9e3d3}#mh .mk>div.k1,#mh .mk>div.k2,#mh .mk>div.k3{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-top:3px solid #a9e3d3}.sf button.on{background:#12735f;border-color:#12735f;color:#fff}.pc{border-left-width:3px}' +
      '.am{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#mh .am{margin-top:10px}.am>div{border-radius:8px;padding:8px 12px;border-top:3px solid var(--c);background:rgba(128,140,170,.08)}#mh .am>div{background:#fff}.am span{display:block;font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--c)}.am b{display:block;font-size:14px;color:var(--c);font-variant-numeric:tabular-nums}#mh .am b{font-size:20px}.pc .am{margin:0 0 9px}.pc .am>div{background:color-mix(in srgb,var(--c) 10%,transparent)}.pc .am b{color:var(--ink)}@media(max-width:700px){.am{gap:6px}#mh .am b{font-size:15px}.am>div{padding:6px 8px}#md{display:block;overflow:auto}#mbody{overflow:visible}#mh .mk{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#mh .mk>div{padding:7px 8px}#mh .mk span{font-size:8.5px;letter-spacing:0}.mb{gap:6px}}';
    s.textContent += ".dc,.dc-page{--bg:#eaf2fd;--card:#fff;--ink:#1c2740;--mut:#5d6f92;--line:#cddcf0;--soft:#eef4fd;--acc:#1f8a80;color:var(--ink)}.dc.dark,.dc-page.dark{--bg:#0b1426;--card:#14213d;--ink:#eef3ff;--mut:#9fb0d0;--line:#2c3d63;--soft:#1b2b4d;--acc:#5fd6c4}.dc{position:relative;height:calc(100vh - 20px);min-height:520px;background:var(--bg);border-radius:12px;overflow:hidden}.dc.full{position:fixed;inset:0;height:auto;z-index:30;border-radius:0}.dc canvas{display:block;width:100%;touch-action:none;cursor:grab}.pn,.snap{position:absolute;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:11.5px;overflow:auto}.lp{left:10px;top:10px;bottom:10px;width:262px}.rp{right:10px;top:10px;bottom:58px;width:286px}.dc.has .rp{bottom:268px}.dc.big .pn{display:none}.dc h4,.dc-page h4{margin:8px 0 4px;font-size:12px;border-bottom:1px solid var(--line);padding-bottom:3px}.dc h4 em,.dc-page h4 em{float:right;font-style:normal;color:var(--mut)}.st{display:grid;grid-template-columns:100px 1fr 26px;gap:6px;align-items:center;margin:2px 0;font-size:11px}.st b{text-align:right}.st.sn{grid-template-columns:1fr auto;color:var(--mut)}.st strong{color:var(--acc)}.br{display:block;height:5px;background:var(--soft);border-radius:3px;overflow:hidden;text-decoration:none;margin:2px 0}.br s{display:block;height:100%}.rgs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rg{text-align:center;font-size:10px;color:var(--mut)}.rg i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 3px;border-radius:50%;font-style:normal}.rg i b{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--card);color:var(--ink);font-size:13px}.rg span,.rg em{display:block;font-style:normal}.rg em{color:var(--ink);font-weight:600}.dr{display:grid;grid-template-columns:1fr 44px 66px;gap:6px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;background:var(--soft);border:1px solid transparent;border-radius:7px;padding:4px 8px;margin:3px 0;cursor:pointer}.dr b{display:block;font-size:12px}.dr em{font-style:normal;text-align:right;color:var(--acc)}.dr.on{border-color:var(--acc)}.snap{right:10px;bottom:58px;width:286px;box-shadow:0 10px 30px rgba(0,0,0,.18);z-index:2}.snap[hidden]{display:none}.snap.bg{width:380px;font-size:14px}.hd{display:flex;gap:6px;align-items:start;cursor:move;touch-action:none;color:var(--mut)}.hd span{flex:1}.hd b{display:block;font-size:17px;color:var(--ink)}.kv{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0}.kv div{background:var(--soft);border-radius:7px;padding:4px 8px;color:var(--mut)}.kv b{display:block;color:var(--ink)}.dc button,.dc-page button,.dc-page input,.dc-page select{font-family:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:5px 10px;cursor:pointer}.dc .dr{background:var(--soft)}.snap button.go,.snap button[data-a=map]{width:100%;margin-top:5px}.snap button.go,.dc-page button.on{background:var(--acc);color:var(--card)}.ctl{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}.dc-page{position:fixed;inset:0;z-index:50;background:var(--bg);overflow:auto;font-size:12px}.wr{max-width:1240px;margin:0 auto;padding:14px}.pnl{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px}.hero{display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:center;margin:10px 0}.hero h2{margin:2px 0;font-size:34px}.hero .rgs{width:300px}.six{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0;color:var(--mut)}.six b{display:block;font-size:18px;color:var(--ink)}.six.four{grid-template-columns:repeat(4,minmax(0,1fr))}.four b{font-size:13px}@media(max-width:700px){.six.four{grid-template-columns:1fr 1fr}}.flt{display:flex;flex-wrap:wrap;gap:8px}.flt input{flex:1;min-width:220px}.chs{width:100%;display:flex;flex-wrap:wrap;gap:6px}.chs i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:10px}.dc-page button.pj{display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px 14px}.pj h3{margin:0;font-size:14px}.pj span{color:var(--mut)}.tp{display:flex;justify-content:space-between;gap:10px}.md{display:grid;grid-template-columns:70px 1fr;gap:12px}.md strong{display:block;font-size:19px;color:var(--ink)}#dc-pop{z-index:60;background:rgba(10,20,40,.55);display:grid;place-items:center;padding:14px;overflow:hidden}.pop{width:min(820px,100%);max-height:calc(100vh - 28px);overflow-y:auto;overflow-x:hidden;box-sizing:border-box}.pop .x{float:right}.pop table{width:100%;border-collapse:collapse}.pop td,.pop th{text-align:right;padding:5px;border-bottom:1px solid var(--line)}.pop td:first-child,.pop th:first-child{text-align:left}.pop tr.on{color:var(--acc);font-weight:700}@media(max-width:899px){.dc,.dc.full{height:auto;overflow:auto}.pn,.snap,.ctl{position:static;width:auto;margin:8px}.ctl{flex-wrap:wrap}}";
    s.textContent += ".dc canvas{cursor:default}.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.tiles div{background:var(--soft);border-top:3px solid var(--c);border-radius:7px;text-align:center;padding:4px 2px;font-size:10px}.tiles b{display:block;font-size:17px;color:var(--c)}.sc{display:grid;grid-template-columns:1fr auto;gap:0 6px;margin:4px 0;font-size:11px}.sc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sc .br{grid-column:1/-1}.tint .pnl{border-top:4px solid var(--t);background:color-mix(in srgb,var(--t) 13%,var(--card))}.tint .pnl:nth-child(1){--t:#1f8a80}.tint .pnl:nth-child(2){--t:#3b82d6}.tint .pnl:nth-child(3){--t:#7c6bd6}.tint .pnl:nth-child(4){--t:#c25a9a}.tint .pnl:nth-child(5){--t:#d1873a}.tint .pnl:nth-child(6){--t:#6f9f4f}.tint .pnl:nth-child(7){--t:#2aa0b8}.dc-page button.pj{border-left:4px solid var(--c);position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s}.dc-page button.pj:hover,.dc-page button.pj:focus-visible{transform:translateY(-6px) scale(1.012);box-shadow:0 12px 28px color-mix(in srgb,var(--c) 45%,transparent);border-color:var(--c)}.pj::after{content:\"\";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);pointer-events:none;opacity:0}.pj:hover::after{animation:pjf .7s ease}@keyframes pjf{from{left:-60%;opacity:1}to{left:130%;opacity:1}}.pj code{background:color-mix(in srgb,var(--c) 15%,transparent);color:var(--c);padding:2px 8px;border-radius:5px;font-weight:700}.pj em{font-style:normal;font-weight:700;text-transform:uppercase}.pj .sq{display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--c);margin-right:6px}.pj .md{align-items:center}.pj .ln{display:grid;grid-template-columns:58px 1fr 62px;gap:8px;align-items:center}.ln b{text-align:right;color:var(--ink)}.pj .dt{border-top:1px dashed var(--line);padding-top:7px}@media(prefers-reduced-motion:reduce){.dc-page button.pj{transition:none}.dc-page button.pj:hover{transform:none}.pj:hover::after{animation:none}}.dc.dark,.dc-page.dark{--bg:#06121c;--card:#0f2433;--ink:#f2fdff;--mut:#8fb7c6;--line:#3d6b7d;--soft:#16323f;--acc:#96e8f5;background:radial-gradient(circle at 50% 45%,#123044,#06121c 68%)}.dc.dark .pn,.dc.dark .snap,.dc-page.dark .pnl{background:linear-gradient(180deg,rgba(25,58,74,.94),rgba(12,32,45,.94));border:1px solid #4d8598;border-radius:3px;box-shadow:inset 0 0 18px rgba(127,240,255,.12),0 0 10px rgba(127,240,255,.12)}.dc.dark .pn,.dc.dark .snap{clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}.dc.dark h4,.dc-page.dark h4{background:linear-gradient(90deg,#245064,transparent);border-bottom:1px solid #96e8f5;padding:4px 8px;text-transform:uppercase;letter-spacing:.08em}.dc.dark button,.dc-page.dark button:not(.pnl),.dc-page.dark input,.dc-page.dark select{background:#16323f;border-color:#4d8598;border-radius:3px}.dc.dark button:hover,.dc-page.dark button:hover,.dc-page.dark button.pj:focus-visible{border-color:#96e8f5;box-shadow:0 0 16px rgba(127,240,255,.6)}.dc-page.dark button.pj:hover{box-shadow:0 10px 30px rgba(127,240,255,.45);border-color:#96e8f5}.dark .pj::after{background:linear-gradient(100deg,transparent,rgba(150,232,245,.35),transparent)}.dc.dark .dr.on{border-color:#ffc44d;background:rgba(255,196,77,.16);box-shadow:0 0 14px rgba(255,196,77,.5)}.dc.dark .dr.on b,.dc.dark .dr.on em{color:#ffc44d}.dc.dark .hd b{color:#ffc44d}.dc.dark button.go,.dc-page.dark button.on{background:#96e8f5!important;color:#06121c!important}.dc.dark .kv b,.dc-page.dark .six b,.dc-page.dark .md strong,.dc.dark .st strong{color:#fff;text-shadow:0 0 10px rgba(127,240,255,.7)}.dark .br{border:1px solid #3d6b7d;border-radius:0;background:#0a1c29;height:7px}.dark .br s{background-image:repeating-linear-gradient(90deg,transparent 0 7px,#0a1c29 7px 9px)!important;filter:brightness(1.4)}.dc.dark .tiles div:nth-child(1){--c:#96e8f5!important}.dc.dark .tiles div:nth-child(2){--c:#3ee6a0!important}.dc-page.dark .pj em[style*=\"1f9d5b\"]{color:#3ee6a0!important}.dc-page.dark .pj em[style*=\"3b82d6\"]{color:#96e8f5!important}.dc-page.dark h2,.dc-page.dark .hero small{text-shadow:0 0 12px rgba(127,240,255,.6)}";
    document.head.appendChild(s);
  }

  // Sanctioned, Released, Utilized boxes (Rs Cr)
  function amounts(a) {
    return '<div class="am">' + [['Sanctioned', a.sa, '#6c5bd0'], ['Released', a.re, '#a86f00'], ['Utilized', a.ex, '#cc5236']].map(function (x) {
      return '<div style="--c:' + x[2] + '"><span>' + x[0] + '</span><b>₹ ' + x[1].toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr</b></div>';
    }).join('') + '</div>';
  }

  function load() {
    if (RAW) return Promise.resolve();
    return Promise.all([fetch(C.dataUrl).then(function (r) { return r.json(); }), fetch('map.svg').then(function (r) { return r.text(); })]).then(function (a) {
      RAW = a[0]; SVG = a[1]; RB = {};
      (RAW.projects || []).forEach(function (p) { RB[p['Project ID']] = p; });
    });
  }

  function inD(P, n) { return P.filter(function (p) { return p.ds.some(function (d) { return same(d, n); }); }); }

  V.di = function (P) {
    css(); FULL = false; document.body.style.overflow = '';
    ['dc-rep', 'dc-pop'].forEach(function (i) { var o = document.getElementById(i); if (o) o.remove(); });
    $('#v').innerHTML = '<div class="grid"><div class="dx12" id="dm">Loading map…</div><div class="dx12 dfx" id="dr1"></div><div class="card dx12" id="dh"></div><div class="dx6 dfx" id="dr2"></div><div class="dx6 dfx" id="dr3"></div></div>';
    load().then(function () { map(P); side(P); heat(P); }).catch(function () { $('#dm').textContent = 'Map unavailable. Please try again later.'; });
  };

  // ---------- district command view (flat map on canvas) ----------
  var GEO = null;
  function geometry() {
    if (GEO) return GEO;
    var doc = new DOMParser().parseFromString(SVG, 'image/svg+xml');
    function inside(x, y, rings) { var c = false; rings.forEach(function (r) { for (var i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; }); return c; }
    GEO = Array.prototype.map.call(doc.querySelectorAll('#districts path'), function (p) {
      var rings = p.getAttribute('d').split(/[Zz]/).map(function (part) {
        var v = (part.match(/-?\d+(\.\d+)?/g) || []).map(Number), out = [], i;
        for (i = 0; i + 1 < v.length; i += 2) { var last = out[out.length - 1]; if (!last || Math.hypot(v[i] - last[0], v[i + 1] - last[1]) > 2.2) out.push([v[i], v[i + 1]]); }
        return out;
      }).filter(function (r) { return r.length > 2; });
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      rings.forEach(function (r) { r.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
      var pts = [], x, y;
      for (y = y0 + 2; y < y1; y += 5) for (x = x0 + 2; x < x1; x += 5) if (inside(x, y, rings)) pts.push([x, y]);
      return { name: p.getAttribute('data-name'), rings: rings, pts: pts, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    });
    return GEO;
  }

  var THEME = 'light'; try { THEME = localStorage.getItem('ombadc-cmd-theme') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  var FULL = false;
  function cr2(v) { return '₹' + (+v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Cr'; }
  function pct(a, b) { return b > 0 ? a / b * 100 : 0; }
  function colOf(s) { return PAL[(Math.max(0, D.sec.indexOf(s)) + 1) % PAL.length]; }
  function ring(v, c, label, sub) { return '<div class="rg"><i style="background:conic-gradient(' + c + ' ' + Math.min(100, v) * 3.6 + 'deg,var(--soft) 0)"><b>' + Math.round(v) + '%</b></i><span>' + label + '</span><em>' + sub + '</em></div>'; }
  function bar(v, c) { return '<u class="br"><s style="width:' + Math.min(100, v) + '%;background:' + c + '"></s></u>'; }
  function money(P, n) {
    var ids = {}, m = {}; P.forEach(function (p) { ids[p.id] = 1; });
    (RAW.districtFinancials || []).forEach(function (r) {
      var id = r['Project ID']; if (!ids[id] || !same(canon(r['District']), n)) return;
      var o = m[id] || (m[id] = { sa: 0, re: 0, ex: 0 }); o.sa += +r['Sanctioned'] || 0; o.re += +r['Released'] || 0; o.ex += +r['Utilized'] || 0;
    });
    return m;
  }
  function info(P, n) {
    var L = inD(P, n), m = money(P, n), f = { n: n, list: L, m: m, cnt: L.length, sa: 0, re: 0, ex: 0, w: 0 };
    L.forEach(function (p) { var d = m[p.id]; if (d) { f.sa += d.sa; f.re += d.re; f.ex += d.ex; f.w += d.sa * p.ph; } });
    f.ph = f.sa > 0 ? f.w / f.sa : 0; return f;
  }
  function dials(f) { return '<div class="rgs">' + ring(pct(f.re, f.sa), '#3f74ad', 'Released', '₹' + F(f.re) + ' Cr') + ring(pct(f.ex, f.re), '#1f8a5a', 'Utilized, of released', '₹' + F(f.ex) + ' Cr') + ring(f.ph, '#1f8a80', 'Progress', 'weighted') + '</div>'; }

  function map(P) {
    var root = $('#dm'); if (!root) return;
    var geo = geometry(), found = [], isP = {};
    geo.forEach(function (g) {
      var n = D.dist.filter(function (d) { return same(d, g.name); })[0];
      if (!n || (FL.d && !same(FL.d, n)) || !inD(P, n).length) return;
      var f = info(P, n); f.g = g; found.push(f); isP[g.name] = 1;
    });
    found.sort(function (a, b) { return b.sa - a.sa; });
    root.className = 'dx12 dc ' + THEME + (FULL ? ' full' : '');
    root.innerHTML = '<canvas aria-label="Map of Odisha project districts"></canvas><div class="pn lp"></div><div class="pn rp"></div><div class="snap" hidden></div>' +
      '<div class="ctl"><button id="zi">+</button><button id="zo">−</button><button id="zr">Reset</button><button id="th"></button><button id="fs"></button></div>';
    var q = function (s) { return root.querySelector(s); }, cv = q('canvas'), c = cv.getContext('2d'), snap = q('.snap'), lp = q('.lp'), rp = q('.rp');
    var W = 0, H = 0, cx = 0, cy = 0, base = 1, cam = { x: 372, y: 300, z: 1 }, to = { x: 372, y: 300, z: 1 }, pan = [0, 0], sel = null, big = false, orbs = [], labs = [], hov = null, hd = null, pick = null, T = 0, drag = null, still = matchMedia('(prefers-reduced-motion:reduce)').matches, boxBig = false, boxAt = null;

    function panels() {
      var all = sel || (function () { var a = { n: 'Portfolio', list: P, sa: 0, re: 0, ex: 0, w: 0, cnt: P.length }; found.forEach(function (f) { a.sa += f.sa; a.re += f.re; a.ex += f.ex; a.w += f.w; }); a.ph = a.sa ? a.w / a.sa : 0; return a; })();
      function num(k, v) { return all.list.filter(function (p) { return p[k] === v; }).length; }
      var secs = uniq(all.list.map(function (p) { return p.s; })).sort(function (a, b) { return num('s', b) - num('s', a); });
      function short(t) { return /^Environment/.test(t) ? 'Environment & Pollution Control' : /^Water Conservation/.test(t) ? 'Water Conservation & SMC' : t; }
      lp.innerHTML = '<h4>' + E(all.n) + ' <em>' + all.cnt + ' projects</em></h4>' + dials(all) + '<div class="st sn"><span>Sanctioned</span><strong>₹' + F(all.sa) + ' Cr</strong></div><h4>Status</h4><div class="tiles">' +
        [['Ongoing', '#3b82d6'], ['Completed', '#1f9d5b'], ['Not Started', '#8a93a6']].map(function (x) { return '<div style="--c:' + x[1] + '"><b>' + num('st', x[0]) + '</b>' + x[0] + '</div>'; }).join('') + '</div><h4>Sectors</h4>' +
        secs.map(function (t) { return '<div class="sc" title="' + E(t) + '"><span>' + E(short(t)) + '</span><b>' + num('s', t) + '</b>' + bar(pct(num('s', t), all.cnt), colOf(t)) + '</div>'; }).join('');
      rp.innerHTML = '<h4>OMBADC Districts</h4>' + found.map(function (f, i) { return '<button class="dr' + (sel === f ? ' on' : '') + '" data-i="' + i + '"><span><b>' + E(f.n) + '</b>' + f.cnt + ' projects</span>' + bar(pct(f.sa, found[0].sa), 'var(--acc)') + '<em>₹' + F(f.sa) + ' Cr</em></button>'; }).join('');
      snap.hidden = !sel; root.classList.toggle('has', !!sel); if (!sel) return;
      snap.classList.toggle('bg', boxBig);
      snap.innerHTML = '<div class="hd"><span>District Snapshot<b>' + E(sel.n) + '</b></span><button data-a="size" title="Change box size">⤢</button><button data-a="x" title="Close">×</button></div><div class="kv">' +
        [['Sanctioned', '₹' + F(sel.sa) + ' Cr'], ['Released', '₹' + F(sel.re) + ' Cr'], ['Utilized', '₹' + F(sel.ex) + ' Cr'], ['Spent of sanctioned', pct(sel.ex, sel.sa).toFixed(0) + '%']].map(function (k) { return '<div>' + k[0] + '<b>' + k[1] + '</b></div>'; }).join('') +
        '</div><button class="go" data-a="rep">View District Report</button><button data-a="map">' + (big ? 'Show side panels' : 'Enlarge map') + '</button>';
    }
    function select(f) {
      sel = f; pick = hov = null; pan = [0, 0];
      if (!f) { to = { x: 372, y: 300, z: 1 }; }
      else {
        var half = Math.hypot(f.g.w, f.g.h) / 2 * .8, n = 0, left = f.cnt, r = 90;
        while (left > 0) { left -= Math.floor(6.283 * r / 24); r += 24; n++; }
        var room = Math.min(W - (big || W < 900 ? 0 : 560), H) / 2 - 24;
        to = { x: f.g.x, y: f.g.y, z: Math.max(.8, Math.min(4, (room - n * 24) / (half * base))) };
        f.half = half;
      }
      panels();
    }
    root.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (b.hasAttribute('data-i')) select(found[+b.getAttribute('data-i')]);
      else if (a === 'x') select(null);
      else if (a === 'size') { boxBig = !boxBig; panels(); }
      else if (a === 'rep') report(sel.n, P);
      else if (a === 'map') { big = !big; root.classList.toggle('big', big); select(sel); }
      else if (b.id === 'zi') to.z = Math.min(6, to.z * 1.25);
      else if (b.id === 'zo') to.z = Math.max(.5, to.z / 1.25);
      else if (b.id === 'zr') { big = false; boxAt = null; snap.style.cssText = ''; root.classList.remove('big'); select(null); }
      else if (b.id === 'th') { THEME = THEME === 'light' ? 'dark' : 'light'; try { localStorage.setItem('ombadc-cmd-theme', THEME); } catch (x) {} root.classList.remove('light', 'dark'); root.classList.add(THEME); labels(); }
      else if (b.id === 'fs') { FULL = !FULL; root.classList.toggle('full', FULL); document.body.style.overflow = FULL ? 'hidden' : ''; labels(); size(); }
    };
    function labels() { q('#th').textContent = THEME === 'light' ? 'Dark view' : 'Light view'; q('#fs').textContent = FULL ? '✕ Exit full screen' : 'Full screen'; }

    // drag the District Snapshot box by its heading
    snap.onpointerdown = function (e) {
      if (!e.target.closest('.hd') || e.target.closest('button')) return;
      var r = snap.getBoundingClientRect(), o = root.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      snap.setPointerCapture(e.pointerId);
      snap.onpointermove = function (m) { snap.style.left = Math.max(0, Math.min(o.width - r.width, m.clientX - o.left - dx)) + 'px'; snap.style.top = Math.max(0, Math.min(o.height - 60, m.clientY - o.top - dy)) + 'px'; snap.style.right = snap.style.bottom = 'auto'; };
      snap.onpointerup = snap.onpointercancel = function () { snap.onpointermove = null; };
    };

    function at(x, y) { var s = base * cam.z; return [cx + pan[0] + (x - cam.x) * s, cy + pan[1] + (y - cam.y) * s]; }
    function xy(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function inside(m, rings) { var on = false; rings.forEach(function (g) { var p = g.map(function (v) { return at(v[0], v[1]); }); for (var i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > m[1]) !== (p[j][1] > m[1]) && m[0] < (p[j][0] - p[i][0]) * (m[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; }); return on; }
    function dotAt(m) { return orbs.filter(function (o) { return Math.hypot(o.x - m[0], o.y - m[1]) < 10; })[0]; }
    cv.onpointerdown = function (e) { drag = { m: xy(e), p: pan.slice(), moved: false }; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = function (e) {
      var m = xy(e);
      if (drag) { var dx = m[0] - drag.m[0], dy = m[1] - drag.m[1]; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true; if (drag.moved) { pan = [drag.p[0] + dx, drag.p[1] + dy]; cv.style.cursor = 'grabbing'; } return; }
      var d = dotAt(m); hov = d ? d.p.id : null; var u = found.filter(function (o) { return inside(m, o.g.rings); })[0]; hd = u ? u.g : null; cv.style.cursor = d || labs.some(function (o) { return m[0] >= o.x && m[0] <= o.x + o.w && m[1] >= o.y && m[1] <= o.y + 40; }) || found.some(function (o) { return inside(m, o.g.rings); }) ? 'pointer' : 'default';
    };
    cv.onpointerup = function (e) {
      var moved = drag && drag.moved; drag = null; cv.style.cursor = 'default'; if (moved) return;
      var m = xy(e), d = dotAt(m); if (d) { pick = d.p.id; return; }
      var l = labs.filter(function (o) { return m[0] >= o.x && m[0] <= o.x + o.w && m[1] >= o.y && m[1] <= o.y + 40; })[0];
      var f = l ? l.f : found.filter(function (o) { return inside(m, o.g.rings); })[0];
      if (f) select(f); else if (pick) pick = null; else if (sel) select(null);
    };
    cv.onpointerleave = function () { hov = hd = null; };
    cv.addEventListener('wheel', function (e) { e.preventDefault(); to.z = Math.max(.5, Math.min(6, to.z * (e.deltaY < 0 ? 1.12 : .89))); }, { passive: false });

    function size() {
      W = root.clientWidth; var small = W < 900; H = small ? 440 : root.clientHeight;
      var d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px'; c.setTransform(d, 0, 0, d, 0, 0);
      cx = W / 2; cy = H / 2 + (small ? 0 : 20); base = Math.min(H / 660, (small ? W : W - 560) / 620);
    }
    function circle(x, y, r, a, b) { c.beginPath(); c.arc(x, y, r, a || 0, b == null ? 6.2832 : b); c.stroke(); }
    function draw() {
      var dark = THEME === 'dark', ink = dark ? '#f2fdff' : '#1c2740', blue = dark ? '104,164,188' : '63,116,173', teal = dark ? '150,232,245' : '31,138,128', box = dark ? '#0f2433' : '#ffffff';
      c.clearRect(0, 0, W, H);
      var R = Math.min(H * .46, W * .3), sw = still ? -.8 : T / 1900;
      c.lineWidth = 1; c.strokeStyle = 'rgba(' + blue + ',.3)'; circle(cx, cy, R); c.setLineDash([3, 7]); circle(cx, cy, R * 1.08); c.setLineDash([]);
      for (var t = 0; t < 72; t++) { var a = t * .08727, k = t % 6 ? 1.02 : 1.04; c.beginPath(); c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k); c.stroke(); }
      c.lineWidth = 4; c.strokeStyle = 'rgba(' + teal + ',.6)'; circle(cx, cy, R * .94, T / 9000, T / 9000 + 1.1); circle(cx, cy, R * .94, T / 9000 + 3.1, T / 9000 + 4);
      for (var w = 0; w < 20; w++) { c.fillStyle = 'rgba(' + blue + ',' + .1 * (1 - w / 20) + ')'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, sw - (w + 1) * .035, sw - w * .035); c.fill(); }
      geo.forEach(function (g) {
        var own = isP[g.name], on = sel && sel.g === g, hv = dark && own && !on && hd === g, col = dark && on ? '255,196,77' : own ? teal : blue;
        c.beginPath(); g.rings.forEach(function (r) { r.forEach(function (v, i) { var p = at(v[0], v[1]); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); });
        if (own) { c.fillStyle = 'rgba(' + col + ',' + (on ? (dark ? .34 + .14 * Math.sin(T / 300) : .4) : hv ? .42 : dark ? .2 : .12) + ')'; c.fill('evenodd'); }
        c.strokeStyle = 'rgba(' + col + ',' + (own ? .9 : .4) + ')'; c.lineWidth = on ? 2.2 : own ? 1.4 : .8; c.shadowColor = on ? '#ffc44d' : '#7ff0ff'; c.shadowBlur = dark && own ? (on || hv ? 22 : 7) : 0; c.stroke(); c.shadowBlur = 0;
        c.fillStyle = 'rgba(' + col + ',' + (sel && !on ? .2 : .45) + ')'; g.pts.forEach(function (v) { var p = at(v[0], v[1]); c.fillRect(p[0], p[1], 1.4, 1.4); });
        if (!own && W >= 900) { var m = at(g.x, g.y); c.font = '500 9.5px Inter,sans-serif'; c.textAlign = 'center'; c.fillStyle = dark ? '#86b3c4' : '#4d6a92'; c.fillText(g.name.toUpperCase(), m[0], m[1]); }
      });
      // district name boxes, two columns beside the map; hidden while a district is open
      labs = [];
      if (!sel && W >= 900) {
        var lx = big ? 40 : 292, rx = W - (big ? 40 : 316) - 158;
        var order = found.map(function (f) { return { f: f, p: at(f.g.x, f.g.y) }; }).sort(function (a, b) { return a.p[0] - b.p[0]; }), half = Math.ceil(order.length / 2);
        [order.slice(0, half), order.slice(half)].forEach(function (side, s) {
          side.sort(function (a, b) { return a.p[1] - b.p[1]; }).forEach(function (o, i) {
            var x = s ? rx : lx, y = H * (i + 1) / (side.length + 1) - 20;
            c.strokeStyle = 'rgba(' + teal + ',.6)'; c.lineWidth = 1; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(s ? x : x + 158, y + 20); c.lineTo(o.p[0], o.p[1]); c.stroke(); c.setLineDash([]);
            c.fillStyle = box; c.fillRect(x, y, 158, 40); c.strokeStyle = 'rgba(' + teal + ',.7)'; c.strokeRect(x, y, 158, 40);
            c.textAlign = 'center'; c.fillStyle = ink; c.font = '700 12px Inter,sans-serif'; c.fillText(o.f.n.toUpperCase(), x + 79, y + 17);
            c.fillStyle = 'rgb(' + teal + ')'; c.font = '600 10.5px Inter,sans-serif'; c.fillText(o.f.cnt + ' projects · ₹' + F(o.f.sa) + ' Cr', x + 79, y + 32);
            labs.push({ f: o.f, x: x, y: y, w: 158 });
          });
        });
      }
      // one dot per project on evenly spaced circular orbits
      orbs = [];
      if (sel) {
        var o = at(sel.g.x, sel.g.y), r = sel.half * base * cam.z + 22, i = 0, ringNo = 0, tag = null;
        while (i < sel.list.length) {
          var n = Math.min(sel.list.length - i, Math.floor(6.283 * r / 24));
          c.strokeStyle = 'rgba(' + teal + ',.35)'; c.lineWidth = 1; circle(o[0], o[1], r);
          for (var j = 0; j < n; j++, i++) {
            var p = sel.list[i], an = j / n * 6.2832 + T / (14000 + ringNo * 5000) * (ringNo % 2 ? -1 : 1), x = o[0] + Math.cos(an) * r, y = o[1] + Math.sin(an) * r, on2 = p.id === hov || p.id === pick;
            c.fillStyle = colOf(p.s); c.beginPath(); c.arc(x, y, on2 ? 9 : 6.5, 0, 7); c.fill(); c.strokeStyle = box; if (dark) c.strokeStyle = '#d9fbff'; c.lineWidth = on2 ? 2 : 1.4; c.shadowColor = '#7ff0ff'; c.shadowBlur = dark && on2 ? 18 : 0; c.stroke(); c.shadowBlur = 0;
            orbs.push({ p: p, x: x, y: y }); if (on2 && (!tag || p.id === hov)) tag = orbs[orbs.length - 1];
          }
          r += 24; ringNo++;
        }
        if (dark) for (var k = 0; k < 3; k++) {
          var ta = -1.5708 + k * 2.0944, rr = r + 2 + 3 * Math.sin(T / 400);
          c.save(); c.translate(o[0] + Math.cos(ta) * rr, o[1] + Math.sin(ta) * rr); c.rotate(ta); c.fillStyle = '#ff3d6e'; c.shadowColor = '#ff3d6e'; c.shadowBlur = 14;
          c.beginPath(); c.moveTo(-9, 0); c.lineTo(7, -9); c.lineTo(7, 9); c.fill(); c.restore();
        }
        var nm = sel.n.toUpperCase(); c.font = '800 14px Inter,sans-serif'; var nw = c.measureText(nm).width + 18;
        c.fillStyle = box; c.fillRect(o[0] - nw / 2, o[1] - 13, nw, 26); c.strokeStyle = 'rgb(' + teal + ')'; c.strokeRect(o[0] - nw / 2, o[1] - 13, nw, 26); c.fillStyle = ink; c.textAlign = 'center'; c.fillText(nm, o[0], o[1] + 5);
        if (tag) {
          c.font = '600 12px Inter,sans-serif'; var name = tag.p.t.length > 70 ? tag.p.t.slice(0, 69) + '…' : tag.p.t, tw = c.measureText(name).width + 22, tx = Math.max(6, Math.min(W - tw - 6, tag.x - tw / 2)), ty = Math.max(6, tag.y - 44);
          c.fillStyle = box; c.fillRect(tx, ty, tw, 30); c.strokeStyle = colOf(tag.p.s); c.strokeRect(tx, ty, tw, 30); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(name, tx + 11, ty + 19);
        }
      }
    }
    labels(); document.body.style.overflow = FULL ? 'hidden' : ''; size(); panels();
    var last = performance.now(), ow = 0, oh = 0;
    (function loop(now) {
      if (!cv.isConnected) return;
      requestAnimationFrame(loop);
      var dt = Math.min(60, Math.max(0, (now || last) - last)); last = now || last;
      if (root.clientWidth !== ow || (W >= 900 && root.clientHeight !== oh)) { size(); ow = root.clientWidth; oh = root.clientHeight; }
      if (!still && !hov) T += dt;
      cam.x += (to.x - cam.x) * .1; cam.y += (to.y - cam.y) * .1; cam.z += (to.z - cam.z) * .1; draw();
    })();
  }

  // ---------- district report page and project pop-up ----------
  function layer(id, html) {
    var o = document.getElementById(id); if (o) o.remove();
    o = document.createElement('div'); o.id = id; o.className = 'dc-page ' + THEME; o.innerHTML = html; document.body.appendChild(o); return o;
  }
  function report(n, P) {
    var f = info(P, n), all = D.dist.map(function (d) { return info(P, d); }).sort(function (a, b) { return b.sa - a.sa; });
    var total = all.reduce(function (a, x) { return a + x.sa; }, 0), rank = all.map(function (x) { return x.n; }).indexOf(n) + 1;
    var done = f.list.filter(function (p) { return p.st === 'Completed'; }).length, secs = uniq(f.list.map(function (p) { return p.s; })).sort(), sts = uniq(f.list.map(function (p) { return p.st; })).sort();
    var st = '', sec = '', find = '', sort = 'sa';
    function sa(p) { return (f.m[p.id] || {}).sa || 0; }
    var o = layer('dc-rep', '<div class="wr"><button class="bk">← Back to map</button><div class="pnl hero"><div><small>District · rank ' + rank + ' of ' + all.filter(function (x) { return x.cnt; }).length + '</small><h2>' + E(n) + '</h2><p>' + f.cnt + ' projects · ' + secs.length + ' sectors · ' + pct(f.sa, total).toFixed(0) + '% of the district-wise sanctioned total</p><p>₹' + F(f.sa) + ' Cr sanctioned, of which ' + pct(f.ex, f.sa).toFixed(0) + '% is utilized. ' + done + ' of ' + f.cnt + ' projects are completed.</p></div>' + dials(f) + '</div>' +
      '<div class="six">' + [['Sanctioned', F(f.sa) + ' Cr'], ['Released', F(f.re) + ' Cr'], ['Utilized', F(f.ex) + ' Cr'], ['Projects', f.cnt], ['Completed', done + ' of ' + f.cnt], ['Largest project', F(Math.max.apply(null, f.list.map(sa).concat(0))) + ' Cr']].map(function (k) { return '<div class="pnl">' + k[0] + '<b>' + k[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="pnl flt"><input type="search" placeholder="Search project, ID, agency, department" aria-label="Search projects"><span class="sts"></span><select aria-label="Sort"><option value="sa">Sort: Sanctioned</option><option value="ph">Sort: Physical progress</option><option value="t">Sort: Name</option></select><div class="chs"></div></div><p class="cnt"></p><div class="cards"></div></div>');
    function list() {
      o.querySelector('.sts').innerHTML = [''].concat(sts).map(function (s) { return '<button data-st="' + E(s) + '" class="' + (s === st ? 'on' : '') + '">' + E(s || 'All') + ' ' + f.list.filter(function (p) { return !s || p.st === s; }).length + '</button>'; }).join('');
      o.querySelector('.chs').innerHTML = secs.map(function (s) { return '<button data-sec="' + E(s) + '" class="' + (s === sec ? 'on' : '') + '"><i style="background:' + colOf(s) + '"></i>' + E(s) + '</button>'; }).join('');
      var l = f.list.filter(function (p) { return (!st || p.st === st) && (!sec || p.s === sec) && (p.t + ' ' + p.id + ' ' + p.ag + ' ' + p.dp).toLowerCase().indexOf(find) >= 0; })
        .sort(function (a, b) { return sort === 't' ? a.t.localeCompare(b.t) : sort === 'ph' ? b.ph - a.ph : sa(b) - sa(a); });
      o.querySelector('.cnt').textContent = 'Showing ' + l.length + ' of ' + f.cnt + ' projects in ' + n;
      o.querySelector('.cards').innerHTML = l.map(function (p) {
        var m = f.m[p.id], r = RB[p.id] || {}, c = colOf(p.s), others = p.ds.length - 1;
        var sc = p.st === 'Completed' ? '#1f9d5b' : p.st === 'Ongoing' ? '#3b82d6' : '#8a93a6';
        function line(t, v) { return '<span class="ln">' + t + bar(pct(v, m.sa), c) + '<b>' + F(v) + '</b></span>'; }
        return '<button class="pnl pj" data-id="' + E(p.id) + '" style="--c:' + c + '"><span class="tp"><code>' + E(p.id) + '</code><em style="color:' + sc + '">● ' + E(p.st) + '</em></span><h3>' + E(p.t) + '</h3><span><i class="sq"></i>' + E(p.s + (p.dp ? ' · ' + p.dp : '')) + '</span><span class="md">' + ring(p.ph, c, '', '') + '<span>Sanctioned in ' + E(n) + '<strong>' + (m ? cr2(m.sa) : 'Not available') + '</strong>' + (m ? line('Released', m.re) + line('Utilized', m.ex) : '') + '</span></span><span class="tp dt"><span>▸ ' + E((r['Start Date'] || '—') + ' → ' + (r['Current Completion'] || '—')) + '</span><span>' + E(p.ag) + '</span></span>' +
          (others > 0 ? '<span>Project total ₹' + F(+r['Sanctioned'] || 0) + ' Cr · shared with ' + others + (others > 1 ? ' other districts' : ' other district') + '</span>' : '') + '</button>';
      }).join('') || '<p>No projects match.</p>';
    }
    o.querySelector('input').oninput = function () { find = this.value.toLowerCase(); list(); };
    o.querySelector('select').onchange = function () { sort = this.value; list(); };
    o.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('bk')) return o.remove();
      if (b.hasAttribute('data-st')) st = b.getAttribute('data-st');
      else if (b.hasAttribute('data-sec')) sec = sec === b.getAttribute('data-sec') ? '' : b.getAttribute('data-sec');
      else if (b.hasAttribute('data-id')) return project(f.list.filter(function (p) { return String(p.id) === b.getAttribute('data-id'); })[0], n);
      list();
    };
    list();
  }
  function project(p, n) {
    var r = RB[p.id] || {}, c = colOf(p.s), sa = +r['Sanctioned'] || 0, ex = +r['Utilized'] || 0;
    function prog(t, v, c) { return '<h4>' + t + ' <em>' + v.toFixed(0) + '%</em></h4>' + bar(v, c); }
    var rows = (RAW.districtFinancials || []).filter(function (x) { return x['Project ID'] === p.id; });
    var o = layer('dc-pop', '<div class="pnl pop"><button class="x">× Close</button><p><code>' + E(p.id) + '</code> ' + E(p.st) + '</p><h2>' + E(p.t) + '</h2><p>' + E(p.s) + '</p>' + prog('Physical progress', p.ph, '#1f8a80') + prog('Financial progress', pct(ex, sa), '#e8891c') +
      '<div class="six four tint">' + [['Department', p.dp], ['Implementing agency', p.ag], ['Start', r['Start Date']], ['Completion date', r['Current Completion']], ['Sanctioned (total)', cr2(sa)], ['Released (total)', cr2(r['Released'])], ['Utilized (total)', cr2(ex)]].map(function (k) { return '<div class="pnl">' + k[0] + '<b>' + E(k[1] || '—') + '</b></div>'; }).join('') + '</div>' +
      '<h4>District-wise money</h4><table><tr><th>District</th><th>Sanctioned</th><th>Released</th><th>Utilized</th></tr>' + rows.map(function (x) { return '<tr class="' + (same(canon(x['District']), n) ? 'on' : '') + '"><td>' + E(canon(x['District'])) + '</td><td>' + cr2(x['Sanctioned']) + '</td><td>' + cr2(x['Released']) + '</td><td>' + cr2(x['Utilized']) + '</td></tr>'; }).join('') + '</table></div>');
    o.onclick = function (e) { if (e.target === o || e.target.closest('.x')) o.remove(); };
  }

  function side(P) {
    var ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
    var rows = (RAW.districtFinancials || []).filter(function (r) { return ids[r['Project ID']]; });
    var ds = D.dist.filter(function (d) { return !FL.d || same(d, FL.d); }).sort(function (a, b) { return tot(b) - tot(a); });
    function tot(d) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r['Sanctioned'] || 0); }, 0); }
    function by(d, key) { return rows.filter(function (r) { return same(canon(r['District']), d); }).reduce(function (x, r) { return x + (+r[key] || 0); }, 0); }
    var prof = RAW.districtProfile || [];
    $('#dr1').innerHTML = box('', 'Funds by district', 'Sanctioned, released and utilized (₹ Cr) · a project counts in every district it covers', 'd1');
    $('#dr2').innerHTML = prof.length ? box('', 'Villages and blocks covered', 'Per district', 'd2') : '';
    $('#dr3').innerHTML = prof.length ? box('', 'Population covered', 'Persons per district', 'd3') : '';
    mk('d1', 'bar', { labels: ds, datasets: [['Sanctioned', 'Sanctioned', PAL[0]], ['Released', 'Released', PAL[1]], ['Utilized', 'Utilized', PAL[2]]].map(function (a) { return { label: a[0], backgroundColor: a[2], borderRadius: 3, data: ds.map(function (d) { return by(d, a[1]); }) }; }) },
      { plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { grid: { display: false } }, y: { ticks: { callback: function (v) { return F(v); } } } } });
    if (prof.length) {
      var pl = prof.map(function (r) { return canon(r['District']); });
      mk('d2', 'bar', { labels: pl, datasets: [{ type: 'bar', label: 'Blocks', data: prof.map(function (r) { return +r['Blocks'] || 0; }), backgroundColor: PAL[0], yAxisID: 'y' }, { type: 'line', label: 'Villages', data: prof.map(function (r) { return +r['Villages'] || 0; }), borderColor: PAL[3], backgroundColor: PAL[3], yAxisID: 'y1', tension: 0 }] }, { plugins: { legend: { position: 'bottom' } }, scales: { y: { position: 'left' }, y1: { position: 'right', grid: { drawOnChartArea: false } } } });
      mk('d3', 'bar', { labels: pl, datasets: [{ label: 'Population', data: prof.map(function (r) { return +r['Population'] || 0; }), backgroundColor: PAL[1], borderRadius: 3 }] }, { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: function (v) { return (v / 100000).toFixed(0) + 'L'; } } } } });
    }
  }

  // District x sector heatmap: sanctioned amount (Rs Cr) of each district and sector, darker means more funding.
  function heat(P) {
    var h = $('#dh'); if (!h) return;
    var byId = {}; P.forEach(function (p) { byId[p.id] = p; });
    var cell = {}, dt = {}, st = {}, mx = 0;
    (RAW.districtFinancials || []).forEach(function (r) {
      var p = byId[r['Project ID']]; if (!p) return;
      var dn = D.dist.filter(function (x) { return same(x, canon(r['District'])); })[0]; if (!dn) return;
      var s = p.s || 'Other', v = +r['Sanctioned'] || 0, key = dn + '|' + s;
      cell[key] = (cell[key] || 0) + v; dt[dn] = (dt[dn] || 0) + v; st[s] = (st[s] || 0) + v;
      if ((!FL.d || same(dn, FL.d)) && cell[key] > mx) mx = cell[key];
    });
    if (FL.d) Object.keys(st).forEach(function (s) { if (!D.dist.some(function (d) { return same(d, FL.d) && cell[d + '|' + s] > 0; })) st[s] = 0; });
    var rowsD = D.dist.filter(function (d) { return dt[d] > 0 && (!FL.d || same(d, FL.d)); }).sort(function (a, b) { return dt[b] - dt[a]; });
    var cols = Object.keys(st).filter(function (s) { return st[s] > 0; }).sort(function (a, b) { return a.localeCompare(b); });
    var top = '<h2>District × sector heatmap</h2><div class="sub2">Sanctioned ₹ Cr · darker = more funding · a project counts in every district it covers</div>';
    if (!rowsD.length || !cols.length) { h.innerHTML = top + '<div class="sub2">No district funds match the current filters.</div>'; return; }
    function fmt(v) { var r = Math.round(v); return r === 0 ? '<1' : r.toLocaleString('en-IN'); }
    var head = '<tr><th></th>' + cols.map(function (c) { return '<th>' + E(c) + '</th>'; }).join('') + '<th class="tt">Total</th></tr>';
    var body = rowsD.map(function (d) {
      return '<tr><td class="dn">' + E(d) + '</td>' + cols.map(function (c) {
        var v = cell[d + '|' + c] || 0;
        if (!(v > 0)) return '<td class="e">–</td>';
        var a = 0.12 + 0.88 * (v / mx);
        return '<td style="background:rgba(42,157,143,' + a.toFixed(2) + ');color:' + (a > 0.55 ? '#fff' : 'var(--ink)') + '" title="' + E(d + ' · ' + c + ' · ₹' + v.toFixed(2) + ' Cr') + '">' + fmt(v) + '</td>';
      }).join('') + '<td class="tt">' + fmt(dt[d]) + '</td></tr>';
    }).join('');
    h.innerHTML = top + '<div class="hmw"><table class="hmt"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }

})();
