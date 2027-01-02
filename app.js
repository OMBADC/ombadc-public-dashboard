'use strict';
// OMBADC public dashboard, part 1. Every figure comes from the live data link named in config.json.
var C = {}, D = null, CH = {}, cur = 'ov', FL = { s: '', t: '', d: '' }, V = {};
var PAL = ['#27406b', '#2a9d8f', '#e9b44c', '#e76f51', '#7b6cd9', '#5aa9e6', '#8ab17d'];

function $(s) { return document.querySelector(s); }
function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function F(n) { return Math.round(n).toLocaleString('en-IN'); }
function pc(a, b) { return b > 0 ? a / b * 100 : 0; }
function sum(a, k) { return a.reduce(function (x, r) { return x + r[k]; }, 0); }
function cr(n) { return '₹' + F(n) + ' <small>Cr</small>'; }
function canon(n) { n = String(n || '').trim(); return (C.districtAliases && C.districtAliases[n]) || n; }
function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
function uniq(a) { var o = []; a.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }

function prep(d) {
  D = { last: d.lastRefreshed || '' };
  D.P = (d.projects || []).map(function (p) {
    var cc = String(p['Current Completion'] || '');
    return {
      id: p['Project ID'], t: p['Project Title'] || '', s: p['Sector'] || 'Unspecified', dp: p['Department'] || '',
      ag: p['Implementing Agency'] || '', st: p['Status'] || '', ph: +p['Physical Progress %'] || 0,
      sa: +p['Sanctioned'] || 0, re: +p['Released'] || 0, ex: +p['Utilized'] || 0,
      ds: String(p['Districts'] || '').split(',').map(canon).filter(Boolean),
      yr: cc.split('/')[2] || ''
    };
  });
  var seen = {}; D.dist = [];
  (d.projectDistricts || []).forEach(function (r) { var n = canon(r['District']); if (n && !seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; D.dist.push(n); } });
  D.dist.sort();
  D.sec = uniq(D.P.map(function (p) { return p.s; })).sort();
  D.sts = uniq(D.P.map(function (p) { return p.st; })).sort();
}

function start() {
  fetch('config.json').then(function (r) { return r.json(); }).then(function (cfg) {
    C = cfg;
    $('#eye').textContent = C.eyebrow || ''; $('#ttl').textContent = C.title || ''; $('#sub').textContent = C.subtitle || '';
    $('#ht').textContent = C.headerTitle || ''; $('#hs').textContent = C.headerSub || '';
    $('#b1').textContent = C.unitBadge || ''; $('#b2').textContent = C.liveBadge || '';
    if (C.staffLoginUrl) { var a = $('#staff'); a.href = C.staffLoginUrl; a.hidden = false; }
        return getData(3);
  }).then(function (d) {
    window.DRAW = d; prep(d); ready();
  }).catch(showSaved);
}

// ask for the figures up to "tries" times, and keep a copy of the last good answer in this browser
function getData(tries) {
  var opt = window.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(25000) } : {};
  return fetch(C.dataUrl, opt).then(function (r) { return r.json(); }).then(function (d) {
    if (d.error || !d.projects) throw new Error('unavailable');
    try { localStorage.setItem('ombadc-data', JSON.stringify(d)); } catch (e) {}
    return d;
  }).catch(function (err) {
    if (tries <= 1) throw err;
    $('#msg').textContent = 'Still loading, please wait…';
    return new Promise(function (ok) { setTimeout(ok, 3000); }).then(function () { return getData(tries - 1); });
  });
}

// if the latest figures cannot be loaded, show the saved copy with its date
function showSaved() {
  try {
    var d = JSON.parse(localStorage.getItem('ombadc-data'));
    window.DRAW = d; prep(d); ready();
    var note = 'Latest figures could not be loaded. Showing saved figures as on ' + D.last + '.';
    $('#msg').textContent = note;
    $('#ft2').textContent += ' · ' + note;
  } catch (e) {
    $('#msg').textContent = 'Data is temporarily unavailable. Please try again later.';
  }
}

function ready() {
  var st = [[F(sum(D.P, 'sa')), 'Crores sanctioned'], [D.P.length, 'Projects'], [D.dist.length, 'Districts'], [F(sum(D.P, 'ex')), 'Crores utilized']];
  $('#ls').innerHTML = st.map(function (x) { return '<div class="st"><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></div>'; }).join('');
  $('#msg').textContent = '';
  if (window.LANDSET) window.LANDSET();
  $('#ft2').textContent = (C.footer || '') + ' · Amounts in ' + (C.unitBadge || '') + ' · Figures as on ' + D.last;
  fill('#fs', 'All sectors', D.sec); fill('#ft', 'All statuses', D.sts); fill('#fd', 'All districts', D.dist);
  ['#fs', '#ft', '#fd'].forEach(function (id, i) { $(id).onchange = function () { FL[['s', 't', 'd'][i]] = this.value; render(); }; });
  $('#rs').onclick = reset;
  $('#tabs').innerHTML = (C.tabs || []).map(function (t) { return '<button data-t="' + E(t.id) + '">' + E(t.label) + '</button>'; }).join('');
  $('#tabs').onclick = function (e) { var b = e.target.closest('button'); if (b) { cur = b.getAttribute('data-t'); render(); } };
  var b = $('#enter'); b.disabled = false;
  b.onclick = function () { $('#land').classList.add('off'); render(); };
  var back = null; try { back = sessionStorage.getItem('ombadc-reset'); sessionStorage.removeItem('ombadc-reset'); } catch (e) {}
  if (back) { cur = back; $('#land').classList.add('off'); render(); }
}

function fill(id, all, list) { $(id).innerHTML = '<option value="">' + all + '</option>' + list.map(function (x) { return '<option>' + E(x) + '</option>'; }).join(''); }
// Reset: reload on the same tab, so every tab starts again from its default (light/dark choice is kept)
function reset() { try { sessionStorage.setItem('ombadc-reset', cur); history.replaceState(null, '', location.pathname); } catch (e) {} location.reload(); }
function setF(k, v) { FL[k] = (FL[k] === v ? '' : v); $({ s: '#fs', t: '#ft', d: '#fd' }[k]).value = FL[k]; render(); }

// with a district chosen, every tab gets that district's share of each project's money
function share(list) {
  var note = document.getElementById('dnote');
  if (!note) { note = document.createElement('div'); note.id = 'dnote'; note.className = 'sub2'; $('#kpis').parentNode.insertBefore(note, $('#kpis')); }
  note.textContent = FL.d ? 'Amounts show ' + FL.d + '’s share only.' : '';
  note.style.display = FL.d ? '' : 'none';
  if (!FL.d) return list;
  var m = {};
  ((window.DRAW || {}).districtFinancials || []).forEach(function (r) {
    if (!same(canon(r['District']), FL.d)) return;
    var o = m[r['Project ID']] || (m[r['Project ID']] = { sa: 0, re: 0, ex: 0 });
    o.sa += +r['Sanctioned'] || 0; o.re += +r['Released'] || 0; o.ex += +r['Utilized'] || 0;
  });
  return list.map(function (p) { return Object.assign({}, p, m[p.id] || { sa: 0, re: 0, ex: 0 }); });
}

function FP() {
  return share(D.P.filter(function (p) {
    return (!FL.s || p.s === FL.s) && (!FL.t || p.st === FL.t) && (!FL.d || p.ds.some(function (x) { return same(x, FL.d); }));
  }));
}

function render() {
  Object.keys(CH).forEach(function (k) { CH[k].destroy(); }); CH = {};
  document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === cur); });
  var P = FP();
  var S = sum(P, 'sa'), R = sum(P, 're'), U = sum(P, 'ex'), n = P.length;
  var avg = n ? sum(P, 'ph') / n : 0;
  // with a district chosen, money is that district's share only, taken from the district financial rows
  if (FL.d) {
    var ids = {}; P.forEach(function (p) { ids[p.id] = 1; });
    S = R = U = 0;
    ((window.DRAW || {}).districtFinancials || []).forEach(function (r) {
      if (!ids[r['Project ID']] || !same(canon(r['District']), FL.d)) return;
      S += +r['Sanctioned'] || 0; R += +r['Released'] || 0; U += +r['Utilized'] || 0;
    });
  }
  cards(P, S, R, U, n, avg);
  var tab = (C.tabs || []).filter(function (t) { return t.id === cur; })[0] || { label: '' };
  if (V[cur]) V[cur](P);
  else if (VF[cur] && !LD[cur]) loadView(cur);
  else $('#v').innerHTML = '<div class="card"><h2>' + E(tab.label) + '</h2><div class="sub2">' + (LD[cur] === 2 ? 'This section is being added.' : 'Loading…') + '</div></div>';
}

// Each tab lives in its own file, loaded the first time the tab is opened.
var VF = { fi: 'finance.js', di: 'districts.js', ex: 'explorer.js', vi: 'visuals.js', tl: 'timeline.js', dp: 'departments.js', ar: 'arcs.js', rc: 'reach.js', gx: 'galaxy.js' }, LD = {};
function loadView(id) {
  LD[id] = 1;
  var sc = document.createElement('script');
  sc.src = VF[id] + '?v=' + Date.now();
  sc.onload = function () { if (V[id]) render(); else { LD[id] = 2; render(); } };
  sc.onerror = function () { LD[id] = 2; render(); };
  document.head.appendChild(sc);
}

function mk(id, type, data, opt) {
  Chart.defaults.color = getComputedStyle(document.body).color;
  Chart.defaults.font.family = 'Inter,Segoe UI,sans-serif'; Chart.defaults.font.size = 12;
  Chart.defaults.borderColor = 'rgba(128,140,170,.18)';
  var o = Object.assign({ responsive: true, maintainAspectRatio: false }, opt || {});
  CH[id] = new Chart(document.getElementById(id), { type: type, data: data, options: o });
}
function box(cls, title, sub, id) { return '<div class="card ' + cls + '"><h2>' + E(title) + '</h2><div class="sub2">' + E(sub) + '</div><div class="ch"><canvas id="' + id + '"></canvas></div></div>'; }
function liveMount(P) {
  if (window.LIVEP) { window.LIVEP(P); return; }
  if (LD.lv) return;
  LD.lv = 1;
  var sc = document.createElement('script');
  sc.src = 'livefolio.js?v=' + Date.now();
  sc.onload = function () { if (window.LIVEP && $('#lv')) window.LIVEP(FP()); };
  sc.onerror = function () { var c = $('#lv'); if (c) c.innerHTML = '<h2>Living portfolio</h2><div class="sub2">This section is unavailable right now.</div>'; };
  document.head.appendChild(sc);
}
V.ov = function (P) {
  var S = sum(P, 'sa'), R = sum(P, 're'), U = sum(P, 'ex');
  var fun = [['Sanctioned', S, PAL[0]], ['Released', R, PAL[1]], ['Utilized', U, PAL[2]]].map(function (x) {
    return '<div><b><span style="display:inline;height:auto;margin:0;background:none">' + x[0] + '</span><span style="display:inline;height:auto;margin:0;background:none">' + cr(x[1]) + '</span></b><span style="width:' + Math.max(2, pc(x[1], S)) + '%;background:' + x[2] + '"></span></div>';
  }).join('');
  $('#v').innerHTML = '<div class="grid"><div class="card c4"><h2>Funds flow</h2><div class="sub2">Sanctioned → released → utilized</div><div class="fun">' + fun + '</div></div>' +
    box('c3', 'Project status', 'Click a slice to filter', 'o1') + box('c5', 'Sanctioned by sector', 'Click a bar to filter · dark fill shows utilized', 'o2') +
    '<div class="card c12" id="lv"><h2>Living portfolio</h2><div class="sub2">Loading…</div></div></div>';
  var sts = uniq(P.map(function (p) { return p.st; })).sort();
  mk('o1', 'doughnut', { labels: sts, datasets: [{ data: sts.map(function (s) { return P.filter(function (p) { return p.st === s; }).length; }), backgroundColor: sts.map(function (s, i) { return PAL[(i + 1) % PAL.length]; }), borderWidth: 0 }] },
    { cutout: '62%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, onClick: function (e, el) { if (el.length) setF('t', sts[el[0].index]); } });
  var sec = uniq(P.map(function (p) { return p.s; })).sort(function (a, b) { return sum(P.filter(function (p) { return p.s === b; }), 'sa') - sum(P.filter(function (p) { return p.s === a; }), 'sa'); });
  var sd = sec.map(function (s) { return P.filter(function (p) { return p.s === s; }); });
  mk('o2', 'bar', { labels: sec.map(function (s) { return s.length > 24 ? s.slice(0, 22) + '…' : s; }), datasets: [{ label: 'Sanctioned', data: sd.map(function (l) { return sum(l, 'sa'); }), backgroundColor: '#c9d6ee', borderRadius: 4, grouped: false, order: 2 }, { label: 'Utilized', data: sd.map(function (l) { return sum(l, 'ex'); }), backgroundColor: PAL[0], borderRadius: 4, grouped: false, order: 1 }] },
    { indexAxis: 'y', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { x: { ticks: { callback: function (v) { return F(v); } } }, y: { grid: { display: false } } }, onClick: function (e, el) { if (el.length) setF('s', sec[el[0].index]); } });
  liveMount(P);
};

start();

function cardRow(el, k) {
  el.style.display = k.length ? '' : 'none';
  el.style.gridTemplateColumns = 'repeat(auto-fit,minmax(180px,1fr))';
  el.innerHTML = k.map(function (x, i) { return '<div class="card k"><div class="l">' + E(x[0]) + '</div><div class="v">' + x[1] + '</div><div class="s">' + E(x[2]) + '</div><i style="background:' + PAL[i % PAL.length] + '"></i></div>'; }).join('');
}
function pday(v) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v || ''), d = m ? new Date(+m[3], m[2] - 1, +m[1]) : new Date(v || NaN); return isNaN(d) ? null : d; }
// each tab shows the cards that answer its own question
function cards(P, S, R, U, n, avg) {
  var raw = window.DRAW || {}, done = P.filter(function (p) { return p.st === 'Completed'; }).length, k = [];
  function count(st) { return P.filter(function (p) { return p.st === st; }).length; }
  function top(key, val) { var m = {}; P.forEach(function (p) { if (p[key]) m[p[key]] = (m[p[key]] || 0) + (+p[val] || 0); }); var t = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })[0]; return t ? [t, m[t]] : ['—', 0]; }
  if (cur === 'ov') k = [['Projects', n, done + ' completed'], ['Total sanctioned', cr(S), FL.d ? 'share of ' + FL.d : 'each project counted once'], ['Avg physical progress', avg.toFixed(1) + '%', 'simple average of projects']];
  else if (cur === 'fi') k = [['Sanctioned', cr(S), FL.d ? 'share of ' + FL.d : 'each project counted once'], ['Released', cr(R), pc(R, S).toFixed(1) + '% of sanctioned'], ['Utilized', cr(U), pc(U, R).toFixed(1) + '% of released'], ['Released but not utilized', cr(Math.max(0, R - U)), pc(R - U, R).toFixed(1) + '% of released']];
  else if (cur === 'dp') { var a = top('dp', 'sa'), b = top('dp', 'ex'); k = [['Departments', uniq(P.map(function (p) { return p.dp; }).filter(Boolean)).length, 'with projects shown'], ['Largest by sanction', cr(a[1]), a[0]], ['Highest expenditure', cr(b[1]), b[0]], ['Projects not started', count('Not Started'), 'of ' + n]]; }
  else if (cur === 'tl') {
    var by = {}; (raw.projects || []).forEach(function (x) { by[x['Project ID']] = x; });
    var lo = null, hi = null, act = 0, y = new Date().getFullYear();
    P.forEach(function (p) { var x = by[p.id] || {}, s0 = pday(x['Start Date']), e0 = pday(x['Current Completion']); if (s0 && (!lo || s0 < lo)) lo = s0; if (e0 && (!hi || e0 > hi)) hi = e0; if (s0 && s0.getFullYear() <= y && p.st !== 'Not Started' && (p.st !== 'Completed' || (e0 && e0.getFullYear() >= y))) act++; });
    var f = function (d) { return d ? d.toLocaleDateString('en-GB') : '—'; };
    k = [['Earliest start', f(lo), 'first project start date'], ['Latest completion date', f(hi), 'last completion date'], ['Active this year', act, 'projects in ' + y], ['Completed', done, 'of ' + n]];
  } else if (cur === 'vi') {
    var sec = top('s', 'sa'), big = P.slice().sort(function (a, b) { return b.sa - a.sa; })[0], ids = {}, dm = {};
    P.forEach(function (p) { ids[p.id] = 1; });
    (raw.districtFinancials || []).forEach(function (x) { var d = canon(x['District']); if (ids[x['Project ID']] && (!FL.d || same(d, FL.d))) dm[d] = (dm[d] || 0) + (+x['Sanctioned'] || 0); });
    var dn = Object.keys(dm).sort(function (a, b) { return dm[b] - dm[a]; })[0];
    k = [['Largest sector', cr(sec[1]), sec[0]], ['Top district', dn ? cr(dm[dn]) : '—', dn || 'no match'], ['Largest project', big ? cr(big.sa) : '—', big ? big.t : 'no match'], ['Utilized of sanctioned', pc(U, S).toFixed(1) + '%', 'for the projects shown']];
  }
  var box = document.getElementById('kpis'), cov = document.getElementById('cov');
  if (!cov) { cov = document.createElement('div'); cov.id = 'cov'; cov.className = box.className; box.parentNode.insertBefore(cov, box); }
  var prof = cur === 'ov' ? (raw.districtProfile || []).filter(function (x) { return !FL.d || same(canon(x['District']), FL.d); }) : [];
  function tot(key) { return prof.reduce(function (a, x) { return a + (+String(x[key] || 0).replace(/,/g, '') || 0); }, 0); }
  var pop = tot('Population');
  cardRow(cov, prof.length ? [['Districts covered', prof.length, 'Mining-affected districts'], ['Total blocks', tot('Blocks').toLocaleString('en-IN'), 'Blocks under OMBADC'], ['Total villages', tot('Villages').toLocaleString('en-IN'), 'Villages covered'], ['Total population', pop >= 1e6 ? (pop / 1e6).toFixed(2) + 'M' : pop.toLocaleString('en-IN'), 'Persons under coverage']] : []);
  cardRow(box, k);
}
