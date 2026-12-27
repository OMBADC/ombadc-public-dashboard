'use strict';
// Finance tab. Loaded by app.js the first time the tab is opened. Uses only the live data.
V.fi = function (P) {
  if (!document.getElementById('tbl-css')) {
    var st = document.createElement('style'); st.id = 'tbl-css';
    st.textContent = 'table.t{width:100%;border-collapse:collapse;font-size:13px}table.t th{font-size:11.5px;color:var(--mut);text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);font-weight:600;white-space:nowrap}table.t td{padding:9px 10px;border-bottom:1px solid var(--line)}table.t .n{text-align:right}table.t tbody tr{cursor:pointer}table.t tbody tr:hover td{background:rgba(90,169,230,.1)}table.t tfoot td{font-weight:700;background:rgba(42,157,143,.08);cursor:default}.dotc{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px}';
    document.head.appendChild(st);
  }
  if (!document.getElementById('fin-css')) {
    var hd = document.createElement('style'); hd.id = 'fin-css';
    hd.textContent = 'table.t.fin thead th{background:#27406b;color:#fff;border-bottom:0;padding:10px}table.t.fin thead th:first-child{border-radius:8px 0 0 8px}table.t.fin thead th:last-child{border-radius:0 8px 8px 0}';
    document.head.appendChild(hd);
  }
  var sec = uniq(P.map(function (p) { return p.s; })).sort(function (a, b) {
    return sum(P.filter(function (p) { return p.s === b; }), 'sa') - sum(P.filter(function (p) { return p.s === a; }), 'sa');
  });
  var sd = sec.map(function (s) { return P.filter(function (p) { return p.s === s; }); });
  var lab = sec.map(function (s) { return s.length > 24 ? s.slice(0, 22) + '…' : s; });

  var rows = sec.map(function (s, i) {
    var l = sd[i], a = sum(l, 'sa'), r = sum(l, 're'), u = sum(l, 'ex');
    return '<tr data-s="' + E(s) + '"><td><span class="dotc" style="background:' + PAL[i % PAL.length] + '"></span>' + E(s) + '</td><td class="n">' + l.length + '</td><td class="n">' + F(a) + '</td><td class="n">' + F(r) + '</td><td class="n">' + F(u) + '</td><td class="n">' + pc(u, r).toFixed(1) + '%</td><td class="n">' + pc(u, a).toFixed(1) + '%</td><td class="n">' + (l.length ? (sum(l, 'ph') / l.length).toFixed(1) : '0.0') + '%</td></tr>';
  }).join('');
  var A = sum(P, 'sa'), R = sum(P, 're'), U = sum(P, 'ex');
  var foot = '<tr><td>All shown</td><td class="n">' + P.length + '</td><td class="n">' + F(A) + '</td><td class="n">' + F(R) + '</td><td class="n">' + F(U) + '</td><td class="n">' + pc(U, R).toFixed(1) + '%</td><td class="n">' + pc(U, A).toFixed(1) + '%</td><td class="n">' + (P.length ? (sum(P, 'ph') / P.length).toFixed(1) : '0.0') + '%</td></tr>';

  $('#v').innerHTML = '<div class="grid">' + box('c8', 'Fund flow by sector', 'Sanctioned, released and utilized compared across sectors (₹ Cr)', 'fi1') +
    box('c4', 'Utilization of released funds', 'Utilized as % of released, by sector', 'fi2') + '</div>' +
    '<div class="grid"><div class="card c12" style="overflow:auto"><h2>Sector finance summary</h2><div class="sub2">Amounts in ₹ Cr · Absorption = utilized ÷ released · Spend = utilized ÷ sanctioned · click a row to filter</div>' +
    '<table class="t fin"><thead><tr><th>Sector</th><th class="n">Projects</th><th class="n">Sanctioned</th><th class="n">Released</th><th class="n">Utilized</th><th class="n">Absorption</th><th class="n">Spend</th><th class="n">Avg physical</th></tr></thead><tbody>' + rows + '</tbody><tfoot>' + foot + '</tfoot></table></div></div>';

  var trio = [PAL[0], PAL[1], PAL[2]];
  mk('fi1', 'line', { labels: lab, datasets: [['Sanctioned', 'sa'], ['Released', 're'], ['Utilized', 'ex']].map(function (a, i) {
    return { label: a[0], data: sd.map(function (l) { return sum(l, a[1]); }), borderColor: trio[i], backgroundColor: trio[i], pointRadius: 5, pointHoverRadius: 7, borderWidth: 2.5, tension: 0.4, cubicInterpolationMode: 'monotone' };
  }) }, { interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ₹' + F(c.parsed.y) + ' Cr'; } } } }, scales: { x: { grid: { display: false } }, y: { ticks: { callback: function (v) { return F(v); } } } } });

  mk('fi2', 'bar', { labels: lab, datasets: [{ label: 'Utilized % of released', data: sd.map(function (l) { return pc(sum(l, 'ex'), sum(l, 're')); }), backgroundColor: sec.map(function (s, i) { return PAL[i % PAL.length]; }), borderRadius: 4 }] },
    { indexAxis: 'y', plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.parsed.x.toFixed(1) + '%'; } } } }, scales: { x: { max: 100, ticks: { callback: function (v) { return v + '%'; } } }, y: { grid: { display: false } } }, onClick: function (e, el) { if (el.length) setF('s', sec[el[0].index]); } });

  document.querySelectorAll('table.t tbody tr').forEach(function (tr) { tr.onclick = function () { setF('s', tr.getAttribute('data-s')); }; });
};
