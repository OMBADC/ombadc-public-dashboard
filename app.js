'use strict';
// OMBADC public dashboard. Every figure comes from the live data link named in config.json.
var C = {}, D = null, CH = [], cur = 'ov', selD = '';
var MENU = [['ov', 'Overview'], ['se', 'Sectors'], ['di', 'Districts'], ['pr', 'Projects'], ['fi', 'Financial'], ['ex', 'Explorer']];
var V = {};
var PAL = ['#12372A', '#C98A2B', '#3E8E7E', '#7A5C9E', '#B5543A', '#4F7CA8', '#8C9A5B', '#6B7775'];

function $(s) { return document.querySelector(s); }
function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function F(n) { return Math.round(n).toLocaleString('en-IN'); }
function pc(a, b) { return b > 0 ? a / b * 100 : 0; }
function sum(a, k) { return a.reduce(function (x, r) { return x + r[k]; }, 0); }
function cv(n) { return getComputedStyle(document.body).getPropertyValue(n).trim(); }
function canon(n) { n = String(n || '').trim(); return (C.districtAliases && C.districtAliases[n]) || n; }
function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }

function theme(t) {
  document.body.dataset.t = t;
  document.querySelectorAll('.dot').forEach(function (d) { d.classList.toggle('on', d.getAttribute('onclick').indexOf("'" + t + "'") > -1); });
  try { localStorage.setItem('ombadcTheme', t); } catch (e) { }
  if (D) go(cur);
}

function prep(d) {
  D = { last: d.lastRefreshed || '' };
  D.P = (d.projects || []).map(function (p) {
    return {
      id: p['Project ID'], t: p['Project Title'] || '', s: p['Sector'] || 'Unspecified', dp: p['Department'] || '',
      ag: p['Implementing Agency'] || '', st: p['Status'] || '', ph: +p['Physical Progress %'] || 0,
      sa: +p['Sanctioned'] || 0, re: +p['Released'] || 0, ex: +p['Utilized'] || 0,
      ds: String(p['Districts'] || '').split(',').map(canon).filter(Boolean)
    };
  });
  D.F = (d.districtFinancials || []).map(function (r) {
    return { id: r['Project ID'], d: canon(r['District']), sa: +r['Sanctioned'] || 0, re: +r['Released'] || 0, ex: +r['Utilized'] || 0 };
  });
  var seen = {};
  D.dist = [];
  (d.projectDistricts || []).forEach(function (r) { var n = canon(r['District']); if (n && !seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; D.dist.push(n); } });
  D.dist.sort();
  var bySec = {};
  D.P.forEach(function (p) { bySec[p.s] = (bySec[p.s] || 0) + p.sa; });
  D.sec = Object.keys(bySec).sort(function (a, b) { return bySec[b] - bySec[a]; });
}

function start() {
  fetch('config.json').then(function (r) { return r.json(); }).then(function (cfg) {
    C = cfg;
    $('#eye').textContent = C.eyebrow || ''; $('#ttl').textContent = C.title || 'OMBADC'; $('#sub').textContent = C.subtitle || '';
    $('#b1').textContent = C.unitBadge || ''; $('#b2').textContent = C.liveBadge || '';
    if (C.staffLoginUrl) { var a = $('#staff'); a.href = C.staffLoginUrl; a.hidden = false; }
    return fetch(C.dataUrl);
  }).then(function (r) { return r.json(); }).then(function (d) {
    if (d.error) throw new Error('unavailable');
    prep(d); ready();
  }).catch(function () { $('#msg').textContent = 'Data is temporarily unavailable. Please try again later.'; });
}

function ready() {
  var st = [[F(sum(D.P, 'sa')), 'Crores sanctioned'], [D.P.length, 'Projects'], [D.dist.length, 'Districts'], [F(sum(D.P, 'ex')), 'Crores utilized']];
  $('#ls').innerHTML = st.map(function (x) { return '<div class="st"><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></div>'; }).join('');
  $('#msg').textContent = '';
  $('#ft').textContent = (C.footer || '') + ' · Amounts in ' + (C.unitBadge || '') + ' · Figures as on ' + D.last;
  var b = $('#enter'); b.disabled = false;
  b.onclick = function () { $('#land').classList.add('off'); if (innerWidth > 800) $('#nv').classList.remove('h'); go('ov'); };
}

function go(v, a) {
  cur = v; selD = a || '';
  CH.forEach(function (c) { c.destroy(); }); CH = [];
  $('#nv').innerHTML = '<div class="br"><b>' + E(C.title || 'OMBADC') + '</b><small>Public Dashboard</small></div><div style="padding-top:8px">' +
    MENU.map(function (m) { return '<a class="' + (m[0] === v ? 'on' : '') + '" onclick="go(\'' + m[0] + '\')">' + E(m[1]) + '</a>'; }).join('') + '</div>';
  var name = (MENU.filter(function (m) { return m[0] === v; })[0] || ['', ''])[1];
  Chart.defaults.font.family = "'DM Sans',system-ui,sans-serif"; Chart.defaults.font.size = 11; Chart.defaults.color = cv('--mut');
  (V[v] || soon)(a, name);
  if (innerWidth <= 800) $('#nv').classList.add('h');
  scrollTo(0, 0);
}

function head(t, s) { $('#h2').textContent = t; $('#h2s').textContent = s || ''; }
function soon(a, name) { head(name, ''); $('#v').innerHTML = '<div class="c"><h3>' + E(name) + '</h3><div class="s">This section is being added.</div></div>'; }
function mk(id, cfg) {
  cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options || {});
  CH.push(new Chart(document.getElementById(id), cfg));
}
function trio() { return [cv('--deep'), cv('--c2'), cv('--acc')]; }
function kp(items) {
  return '<div class="kp">' + items.map(function (k) { return '<div class="k"><div class="l">' + E(k[0]) + '</div><div class="v">' + E(k[1]) + '</div><div class="s">' + E(k[2]) + '&nbsp;</div></div>'; }).join('') + '</div>';
}
function card(t, s, id, extra) { return '<div class="c"><h3>' + E(t) + '</h3><div class="s">' + E(s) + '</div><div class="cv"' + (extra || '') + '><canvas id="' + id + '"></canvas></div></div>'; }
function short(s) { return s.length > 22 ? s.slice(0, 20) + '…' : s; }

V.ov = function () {
  head('Overview', 'All districts · all sectors');
  var P = D.P, S = sum(P, 'sa'), R = sum(P, 're'), U = sum(P, 'ex');
  var done = P.filter(function (p) { return p.st === 'Completed'; }).length;
  var avg = P.length ? sum(P, 'ph') / P.length : 0;
  $('#v').innerHTML = kp([
    ['Projects', P.length, done + ' completed · ' + (P.length - done) + ' other'],
    ['Sanctioned (Cr)', F(S), 'each project counted once'],
    ['Released (Cr)', F(R), pc(R, S).toFixed(1) + '% of sanctioned'],
    ['Utilized (Cr)', F(U), pc(U, R).toFixed(1) + '% of released'],
    ['Avg physical progress', avg.toFixed(1) + '%', 'simple average of projects']
  ]) + '<div class="g">' + card('Funds by sector', 'Sanctioned, released and utilized (₹ crore)', 'c1') + card('Project status', 'Number of projects by status', 'c2') + '</div>' +
    '<div class="g"><div class="c" id="mc"><h3>Where we work</h3><div class="s">Click a highlighted district for a summary</div><div id="map">Loading map…</div></div>' +
    card('Physical progress by sector', 'Average completion %', 'c3') + '</div>';
  var t = trio(), sd = D.sec.map(function (s) { return P.filter(function (p) { return p.s === s; }); });
  mk('c1', { type: 'bar', data: { labels: D.sec.map(short), datasets: [['Sanctioned', 'sa'], ['Released', 're'], ['Utilized', 'ex']].map(function (a, i) { return { label: a[0], backgroundColor: t[i], borderRadius: 2, data: sd.map(function (l) { return sum(l, a[1]); }) }; }) }, options: { plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 30 } }, y: { ticks: { callback: function (v) { return F(v); } } } } } });
  var sts = []; P.forEach(function (p) { if (sts.indexOf(p.st) < 0) sts.push(p.st); });
  mk('c2', { type: 'doughnut', data: { labels: sts, datasets: [{ data: sts.map(function (s) { return P.filter(function (p) { return p.st === s; }).length; }), backgroundColor: [cv('--pri'), cv('--acc'), cv('--c2'), '#9AA5A0'], borderWidth: 0 }] }, options: { cutout: '64%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } } } });
  mk('c3', { type: 'bar', data: { labels: D.sec.map(short), datasets: [{ label: 'Avg physical %', backgroundColor: D.sec.map(function (s, i) { return PAL[i % PAL.length]; }), borderRadius: 2, data: sd.map(function (l) { return sum(l, 'ph') / l.length; }) }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { max: 100, ticks: { callback: function (v) { return v + '%'; } } }, y: { grid: { display: false } } } } });
  drawMap();
};

function drawMap() {
  fetch('map.svg').then(function (r) { return r.text(); }).then(function (t) {
    var box = $('#map'); if (!box) return;
    box.innerHTML = t;
    var svg = box.querySelector('svg'), ns = 'http://www.w3.org/2000/svg';
    svg.querySelectorAll('path').forEach(function (p) {
      var name = p.getAttribute('data-name'), hit = D.dist.filter(function (d) { return same(d, name); })[0];
      if (!hit) return;
      p.classList.add('on');
      p.addEventListener('click', function () { pickDistrict(hit); });
      var b = p.getBBox(), n = D.P.filter(function (q) { return q.ds.some(function (d) { return same(d, hit); }); }).length;
      [[hit, -3], [n + (n === 1 ? ' project' : ' projects'), 6]].forEach(function (l) {
        var x = document.createElementNS(ns, 'text'); x.setAttribute('x', b.x + b.width / 2); x.setAttribute('y', b.y + b.height / 2 + l[1]); x.textContent = l[0]; svg.appendChild(x);
      });
    });
  }).catch(function () { var b = $('#map'); if (b) b.textContent = 'Map unavailable.'; });
}

function pickDistrict(n) {
  var rows = D.F.filter(function (r) { return same(r.d, n); }), ps = D.P.filter(function (p) { return p.ds.some(function (d) { return same(d, n); }); });
  document.querySelectorAll('#map path').forEach(function (p) { p.classList.toggle('sel', same(p.getAttribute('data-name'), n)); });
  var old = $('#mc .pop'); if (old) old.remove();
  var h = '<div class="pop"><button class="x" aria-label="Close" onclick="this.parentNode.remove()">×</button><h4>' + E(n) + '</h4>' +
    '<p><span>Projects</span><b>' + ps.length + '</b></p><p><span>Sanctioned</span><b>₹' + F(sum(rows, 'sa')) + ' cr</b></p>' +
    '<p><span>Released</span><b>₹' + F(sum(rows, 're')) + ' cr</b></p><p><span>Utilized</span><b>₹' + F(sum(rows, 'ex')) + ' cr</b></p>' +
    '<p><span>Avg physical</span><b>' + (ps.length ? (sum(ps, 'ph') / ps.length).toFixed(1) : '0') + '%</b></p>' +
    '<button class="go" onclick="go(\'di\',this.getAttribute(\'data-d\'))" data-d="' + E(n) + '">View district details →</button></div>';
  $('#mc').insertAdjacentHTML('beforeend', h);
}

try { var t0 = localStorage.getItem('ombadcTheme'); if (t0) document.body.dataset.t = t0; } catch (e) { }
document.querySelectorAll('.dot').forEach(function (d) { d.classList.toggle('on', d.getAttribute('onclick').indexOf("'" + document.body.dataset.t + "'") > -1); });
start();
