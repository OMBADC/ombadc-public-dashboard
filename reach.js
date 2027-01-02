'use strict';
// Reach tab: summary boxes, indicator-by-district table, district map and detail panel.
// Figures come from window.DRAW.coverage (sum of all monthly values). No targets are shown.
(function () {
  var K = null, SD = '', FS = false, MAP = null, BOUND = false, P0 = [];
  var SEL = '#1f8a80', RING = ['#27406b', '#2a9d8f', '#e9b44c', '#e76f51', '#7c6bd6', '#5aa9e6', '#8ab17d', '#c25a9a'];
  function fm(x) { return Number(x).toLocaleString('en-IN', { maximumFractionDigits: 1 }); }
  function sh(x) { return x >= 100000 ? (x / 100000).toFixed(1) + 'L' : x >= 1000 ? (x / 1000).toFixed(1) + 'k' : fm(x); }
  function unit(u) { return /^number$/i.test(u) ? '' : /^person/i.test(u) ? 'persons' : u; }
  function css() {
    if (document.getElementById('rq-css')) return;
    var s = document.createElement('style'); s.id = 'rq-css';
    s.textContent = '.rq{display:flex;flex-direction:column;gap:10px;height:calc(100vh - 24px);min-height:560px}.rq.max{position:fixed;inset:0;z-index:40;height:auto;min-height:0;padding:10px;background:var(--card)}' +
      '.rq-top{display:flex;gap:10px;align-items:stretch}.rq-k{flex:1;min-width:0;background:var(--card);border:1px solid var(--line);border-top:3px solid var(--c);border-radius:10px;padding:8px 12px;font-size:11px;color:var(--mut)}.rq-k b{display:block;font-size:22px;color:var(--ink)}.rq-k small{font-size:11px;font-weight:600;margin-left:4px}' +
      '.rq button.fs{align-self:center;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit;font-size:12px;white-space:nowrap}' +
      '.rq-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,.8fr);gap:10px}.rq-p{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;overflow:auto;min-height:0;display:flex;flex-direction:column}.rq-p h3{margin:0 0 2px;font-size:14px}.rq-p .sub2{margin:0 0 6px}' +
      '.rq-r{display:grid;grid-template-columns:minmax(110px,1.8fr) repeat(var(--n),minmax(0,1fr)) 52px;gap:2px;align-items:center;font-size:11px;margin:1px 0;cursor:pointer;flex:none}.rq-r>span{padding:4px 2px;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rq-r>span:first-child{text-align:left}.rq-r.on{outline:2px solid ' + SEL + ';border-radius:4px}.rq-r .c{background:rgba(31,138,128,var(--a));border-radius:3px}.rq-r .dc{box-shadow:inset 0 0 0 1.5px #e9b44c}' +
      '.rq-h{position:sticky;top:-10px;background:var(--card);z-index:1;font-weight:700}.rq-h span.on{color:' + SEL + ';text-decoration:underline}.rq-sg{flex:none;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-top:7px;border-bottom:2px solid var(--c);color:var(--c)}' +
      '.rq-map{flex:1;min-height:0;width:100%}.rq-map path,.rq-map polygon{stroke:#8ba4c7;stroke-width:1;vector-effect:non-scaling-stroke}.rq-map text{text-anchor:middle;fill:var(--ink);font-weight:700;pointer-events:none;paint-order:stroke;stroke:var(--card);stroke-width:3px;vector-effect:non-scaling-stroke}' +
      '.rq-d svg{width:150px;height:150px;flex:none;align-self:center}.rq-li{display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:4px 0;border-bottom:1px solid var(--line);flex:none}.rq-li i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}.rq-li.on{font-weight:700;color:' + SEL + '}' +
      '@media(max-width:1000px){.rq{height:auto}.rq.max{overflow:auto}.rq-top{flex-wrap:wrap}.rq-k{flex-basis:140px}.rq-body{grid-template-columns:minmax(0,1fr)}.rq-p{max-height:70vh}.rq-map{height:360px}}';
    document.head.appendChild(s);
  }
  function setFull(on) { FS = on; document.body.style.overflow = on ? 'hidden' : ''; if ($('.rq')) draw(); }
  function draw() {
    var P = P0, by = {}, M = {}, persons = 0, hh = 0, km = 0, pj = {}, dists = D.dist.filter(function (d) { return !FL.d || same(d, FL.d); });
    P.forEach(function (p) { by[p.id] = p; });
    (DRAW.coverage || []).forEach(function (r) {
      var p = by[r['Project ID']], v = +r['Value'], d = canon(r['District']);
      if (!p || !isFinite(v) || !v || (FL.d && !same(d, FL.d))) return;
      var n = String(r['Indicator']), u = String(r['Unit'] || ''), k = p.s + '|' + n + '|' + u;
      var it = M[k] || (M[k] = { k: k, s: p.s, n: n, u: u, v: 0, d: {}, p: {} });
      var dn = dists.filter(function (x) { return same(x, d); })[0] || d || 'District not stated';
      it.v += v; it.d[dn] = (it.d[dn] || 0) + v; var q = it.p[p.id] || (it.p[p.id] = { t: p.t, v: 0, d: {} }); q.v += v; q.d[dn] = (q.d[dn] || 0) + v;
      pj[p.id] = 1; if (/^person/i.test(u)) persons += v; if (/household/i.test(n)) hh += v; if (/^km$/i.test(u)) km += v;
    });
    var L = Object.keys(M).map(function (k) { return M[k]; }).sort(function (a, b) { return D.sec.indexOf(a.s) - D.sec.indexOf(b.s) || b.v - a.v; }), host = $('#v');
    if (!L.length) { FS = false; document.body.style.overflow = ''; host.innerHTML = '<div class="card"><h2>Reach</h2><div class="sub2">No coverage figures to show' + (FL.s || FL.t || FL.d ? ' for the current filters. Press Reset to see everything.' : ' yet.') + '</div></div>'; return; }
    if (!M[K]) K = L[0].k;
    if (SD && dists.indexOf(SD) < 0) SD = '';
    var a = M[K], fill = 0; L.forEach(function (x) { fill += dists.filter(function (d) { return x.d[d]; }).length; });
    var kp = [['Beneficiaries', sh(persons), 'persons', 'students, patients, women, farmers', '#27406b'], ['Households connected', sh(hh), '', 'as reported', '#2a9d8f'], ['Roads and pipelines', sh(km), 'km', 'built or laid', '#e9b44c'],
      ['Projects contributing', Object.keys(pj).length, '', 'with reported figures', '#e76f51'], ['Coverage', Math.round(fill / Math.max(1, L.length * dists.length) * 100) + '%', '', 'indicator-district cells with figures', '#7c6bd6']];
    var cur = '', rows = L.map(function (x) {
      var head = x.s !== cur ? '<div class="rq-sg" style="--c:' + PAL[(Math.max(0, D.sec.indexOf(x.s)) + 1) % PAL.length] + '">' + E(cur = x.s) + '</div>' : '';
      var mx = Math.max.apply(null, dists.map(function (d) { return x.d[d] || 0; }).concat([1]));
      return head + '<div class="rq-r' + (x.k === K ? ' on' : '') + '" tabindex="0" data-k="' + E(x.k) + '"><span title="' + E(x.n) + '">' + E(x.n) + '</span>' + dists.map(function (d) {
        var v = x.d[d]; return '<span class="' + (v ? 'c' : '') + (SD === d ? ' dc' : '') + '" data-d="' + E(d) + '" style="--a:' + (v ? (.1 + .6 * v / mx).toFixed(2) : 0) + '" title="' + E(d + ': ' + (v ? fm(v) : 'no figures')) + '">' + (v ? sh(v) : '–') + '</span>';
      }).join('') + '<span><b>' + sh(x.v) + '</b></span></div>';
    }).join('');
    var rank = dists.filter(function (d) { return a.d[d]; }).sort(function (x, y) { return a.d[y] - a.d[x]; }), off = 0, C = 251.3;
    var ring = rank.map(function (d) { var f = a.d[d] / a.v, s = '<circle r="40" cx="60" cy="60" fill="none" stroke="' + RING[D.dist.indexOf(d) % 8] + '" stroke-width="' + (SD === d ? 20 : 14) + '" stroke-dasharray="' + Math.max(0, f * C - 1) + ' ' + C + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 60 60)" opacity="' + (SD && SD !== d ? .3 : 1) + '"><title>' + E(d) + ': ' + fm(a.d[d]) + '</title></circle>'; off += f * C; return s; }).join('');
    var prj = Object.keys(a.p).map(function (i) { return a.p[i]; }).map(function (p) { return { t: p.t, v: SD ? p.d[SD] || 0 : p.v }; }).filter(function (p) { return p.v; }).sort(function (x, y) { return y.v - x.v; });
    host.innerHTML = '<div class="rq' + (FS ? ' max' : '') + '"><div class="rq-top">' + kp.map(function (k) { return '<div class="rq-k" style="--c:' + k[4] + '">' + k[0] + '<b>' + k[1] + '<small>' + k[2] + '</small></b>' + k[3] + '</div>'; }).join('') + '<button type="button" class="fs">' + (FS ? '✕ Exit full screen' : '⛶ Full screen') + '</button></div><div class="rq-body">' +
      '<div class="rq-p" style="--n:' + dists.length + '"><h3>Indicator matrix</h3><div class="sub2">Click a row or district to cross-filter</div><div class="rq-r rq-h"><span>Indicator</span>' + dists.map(function (d) { return '<span class="' + (SD === d ? 'on' : '') + '" data-d="' + E(d) + '" title="' + E(d) + '">' + E(d.slice(0, 4)) + '</span>'; }).join('') + '<span>Total</span></div>' + rows + '</div>' +
      '<div class="rq-p"><h3>' + E(a.n) + '</h3><div class="sub2">' + E(a.s + (unit(a.u) ? ' · ' + unit(a.u) : '')) + ' · darker means higher</div><svg class="rq-map" aria-label="District map"></svg></div>' +
      '<div class="rq-p rq-d"><h3>' + (SD ? E(SD) : 'All districts') + '</h3><div class="sub2">' + (SD ? (a.d[SD] ? fm(a.d[SD]) + ' · ' + Math.round(a.d[SD] / a.v * 100) + '% of total · rank ' + (rank.indexOf(SD) + 1) + ' of ' + rank.length : 'No figures for this indicator') : 'Total ' + fm(a.v) + (unit(a.u) ? ' ' + E(unit(a.u)) : '')) + '</div>' +
      '<svg viewBox="0 0 120 120">' + ring + '<text x="60" y="65" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">' + (SD ? (a.d[SD] ? Math.round(a.d[SD] / a.v * 100) + '%' : '–') : rank.length) + '</text></svg>' +
      rank.map(function (d) { return '<div class="rq-li' + (SD === d ? ' on' : '') + '" data-d="' + E(d) + '"><span><i style="background:' + RING[D.dist.indexOf(d) % 8] + '"></i>' + E(d) + '</span><span>' + fm(a.d[d]) + '</span></div>'; }).join('') +
      '<h3 style="margin-top:10px">Projects behind it (' + prj.length + ')</h3>' + prj.map(function (p) { return '<div class="rq-li"><span>' + E(p.t) + '</span><span>' + fm(p.v) + '</span></div>'; }).join('') + '</div></div></div>';
    var root = host.querySelector('.rq');
    root.onclick = function (e) {
      if (e.target.closest('.fs')) {
        setFull(!FS); var d = document, el = d.documentElement;
        try { var q = FS ? el.requestFullscreen && el.requestFullscreen() : d.fullscreenElement && d.exitFullscreen(); if (q && q.catch) q.catch(function () {}); } catch (x) {}
        return;
      }
      var c = e.target.closest('[data-d]'), r = e.target.closest('[data-k]');
      if (!c && !r) return;
      var dn = c && c.getAttribute('data-d');
      if (r) { var nk = r.getAttribute('data-k'), same0 = nk === K; K = nk; if (dn) SD = same0 && SD === dn ? '' : dn; }
      else if (dists.indexOf(dn) >= 0) SD = SD === dn ? '' : dn;
      var top = host.querySelector('.rq-p').scrollTop; draw(); var pn = host.querySelector('.rq-p'); if (pn) pn.scrollTop = top;
    };
    root.onkeydown = function (e) { if (e.key === 'Enter' && e.target.hasAttribute('data-k')) { K = e.target.getAttribute('data-k'); draw(); } };
    map(a, dists);
  }
  function map(a, dists) {
    var svg = $('.rq-map'); if (!svg || !MAP) return;
    var all = MAP.querySelectorAll('#districts [data-name]'); if (!all.length) all = MAP.querySelectorAll('[data-name]');
    var mx = Math.max.apply(null, dists.map(function (d) { return a.d[d] || 0; }).concat([1]));
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(g);
    var own = [];
    [].forEach.call(all, function (el) {
      var n = dists.filter(function (d) { return same(d, el.getAttribute('data-name')); })[0], c = document.importNode(el, true), v = n && a.d[n];
      c.removeAttribute('class'); c.removeAttribute('id');
      [c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function (x) { x.removeAttribute('fill'); x.removeAttribute('style'); x.style.fill = v ? 'rgba(31,138,128,' + (.2 + .75 * v / mx).toFixed(2) + ')' : n ? 'rgba(128,140,170,.25)' : 'rgba(128,140,170,.08)'; if (n && SD === n) { x.style.stroke = '#e9b44c'; x.style.strokeWidth = '3'; } });
      if (n) { c.setAttribute('data-d', n); c.style.cursor = 'pointer'; var t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = n + ': ' + (v ? fm(v) + ' (' + Math.round(v / a.v * 100) + '% of total)' : 'no figures'); c.appendChild(t); own.push([c, n, v]); }
      g.appendChild(c);
    });
    var b = g.getBBox(); if (!b.width) return;
    svg.setAttribute('viewBox', [b.x - 5, b.y - 5, b.width + 10, b.height + 10].join(' '));
    own.forEach(function (o) {
      var r = o[0].getBBox(), t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', r.x + r.width / 2); t.setAttribute('y', r.y + r.height / 2); t.setAttribute('font-size', b.width / 45);
      t.textContent = o[2] ? sh(o[2]) : '–'; svg.appendChild(t);
    });
  }
  V.rc = function (P) {
    css(); P0 = P;
    if (!BOUND) {
      BOUND = true;
      document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && FS) setFull(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && FS) setFull(false); });
      $('#tabs').addEventListener('click', function () { FS = false; document.body.style.overflow = ''; });
      fetch('map.svg').then(function (r) { return r.text(); }).then(function (t) { MAP = new DOMParser().parseFromString(t, 'image/svg+xml'); if (cur === 'rc') draw(); }).catch(function () {});
    }
    draw();
  };
})();
