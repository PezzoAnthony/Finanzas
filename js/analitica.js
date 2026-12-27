/* Gráficos (Chart.js), desglose en árbol y ranking. */
'use strict';
let graficos = [], mesesEvol = 6, soloMercadona = false;
function grafico(id, config) {
  const c = document.getElementById(id);
  if (!c) return;
  if (!window.Chart) { c.parentElement.innerHTML = '<p class="vacio">Gráfico no disponible: abre la app una vez con conexión para descargarlo.</p>'; return; }
  config.options = { responsive: true, maintainAspectRatio: false, animation: false, ...config.options };
  graficos.push(new Chart(c, config));
}
const lineaLimite = {
  id: 'lineaLimite',
  afterDatasetsDraw(chart, _, o) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save(); ctx.strokeStyle = o.color; ctx.lineWidth = 3;
    (o.valores || []).forEach((v, i) => {
      const px = x.getPixelForValue(v), py = y.getPixelForValue(i);
      ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px, py + 16); ctx.stroke();
    });
    ctx.restore();
  }
};
function agrupar(arr, clave) {
  const m = new Map();
  arr.forEach(t => { const k = clave(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); });
  return [...m].map(([k, items]) => ({ k, items, total: suma(items) })).sort((a, b) => b.total - a.total);
}

VISTAS.analitica = v => {
  graficos.forEach(g => g.destroy()); graficos = [];
  const r = resumen(estado.mes), gastos = r.lista.filter(t => t.tipo === 'gasto'), bloques = Object.values(BLOQUES);
  const cats = agrupar(gastos, t => etiqueta(t).cat).slice(0, 7);
  const arbolHtml = bloques.map(b => {
    const suyos = gastos.filter(t => t.block === b.id);
    return `<details><summary><i style="background:${b.color}"></i>${b.corto}<b>${fmt(suma(suyos))}</b></summary>
      ${agrupar(suyos, t => etiqueta(t).cat).map(c => `<details><summary>${esc(c.k)}<b>${fmt(c.total)}</b></summary>
        ${agrupar(c.items, t => etiqueta(t).sub).map(s => `<details><summary>${esc(s.k)}<b>${fmt(s.total)}</b></summary>
          ${agrupar(s.items, t => t.producto || t.comercio || 'Sin producto').map(p => `<div class="hoja-arbol">${esc(p.k)} <small>×${p.items.length}</small><b>${fmt(p.total)}</b></div>`).join('')}
        </details>`).join('')}</details>`).join('') || '<p class="vacio">Sin gastos.</p>'}</details>`;
  }).join('');
  const base = soloMercadona ? gastos.filter(t => norm(t.comercio) === 'mercadona') : gastos.filter(t => t.producto || t.comercio);
  const top = agrupar(base, t => t.producto || t.comercio).slice(0, 10);
  v.innerHTML = `<header class="cab"><h1>Analítica</h1></header>${selectorMes()}
    <div class="card"><h2>Objetivo vs. real</h2><p class="nota">Anillo exterior: real. Anillo interior: objetivo 50/30/20.</p><div class="lienzo"><canvas id="g-anillo"></canvas></div>
      <p class="nota">${bloques.map(b => `${b.corto}: ${r.gastos ? Math.round(r.bloques[b.id] / r.gastos * 100) : 0} % (objetivo ${b.pct * 100} %)`).join(' · ')}</p></div>
    <div class="card"><h2>Gasto y límite por bloque</h2><p class="nota">La marca vertical es el límite.</p><div class="lienzo bajo"><canvas id="g-limite"></canvas></div></div>
    <div class="card"><h2>Top categorías</h2><div class="lienzo"><canvas id="g-cats"></canvas></div></div>
    <div class="card"><div class="linea"><h2>Evolución</h2><button class="chip" data-a="rango">${mesesEvol} meses</button></div><div class="lienzo"><canvas id="g-evol"></canvas></div></div>
    <div class="card"><h2>Desglose</h2><div class="arbol">${arbolHtml}</div></div>
    <div class="card"><div class="linea"><h2>Top 10</h2><button class="chip ${soloMercadona ? 'on' : ''}" data-a="mercadona">Resumen Mercadona</button></div>
      ${soloMercadona ? `<p class="nota">${fmt(suma(base))} en ${new Set(base.map(t => t.ticketId || t.id)).size} compra(s) este mes.</p>` : ''}
      ${top.map((p, i) => `<div class="rank"><span>${i + 1}. ${esc(p.k)} <small>×${p.items.length}</small></span><b>${fmt(p.total)}</b></div>`).join('') || '<p class="vacio">Añade producto o comercio a tus gastos para verlos aquí.</p>'}</div>`;

  const estilo = getComputedStyle(document.documentElement), texto = estilo.getPropertyValue('--texto').trim(), rejilla = estilo.getPropertyValue('--borde').trim();
  if (window.Chart) Chart.defaults.color = texto;
  const eur = x => x / 100, ejes = { x: { beginAtZero: true, grid: { color: rejilla } }, y: { grid: { display: false } } };
  const colores = bloques.map(b => b.color);
  grafico('g-anillo', { type: 'doughnut', data: { labels: bloques.map(b => b.corto), datasets: [
      { label: 'Real', data: bloques.map(b => eur(r.bloques[b.id])), backgroundColor: colores, borderWidth: 1 },
      { label: 'Objetivo', data: bloques.map(b => eur(r.base * b.pct)), backgroundColor: colores.map(c => c + '66'), borderWidth: 1 }] },
    options: { cutout: '45%', plugins: { legend: { position: 'bottom' } } } });
  const limites = bloques.map(b => eur(r.base * b.pct));
  grafico('g-limite', { type: 'bar', plugins: [lineaLimite], data: { labels: bloques.map(b => b.corto), datasets: [{ data: bloques.map(b => eur(r.bloques[b.id])), backgroundColor: colores, borderRadius: 6 }] },
    options: { indexAxis: 'y', scales: { ...ejes, x: { ...ejes.x, suggestedMax: Math.max(1, ...limites) * 1.05 } }, plugins: { legend: { display: false }, lineaLimite: { valores: limites, color: texto } } } });
  grafico('g-cats', { type: 'bar', data: { labels: cats.map(c => c.k.length > 22 ? c.k.slice(0, 21) + '…' : c.k), datasets: [{ data: cats.map(c => eur(c.total)), backgroundColor: '#0A84FF', borderRadius: 6 }] },
    options: { indexAxis: 'y', scales: ejes, plugins: { legend: { display: false } } } });
  const meses = Array.from({ length: mesesEvol }, (_, i) => sumaMes(estado.mes, i - mesesEvol + 1)), res = meses.map(resumen);
  const serie = (label, color, f) => ({ label, data: res.map(x => eur(f(x))), borderColor: color, backgroundColor: color, tension: 0.3, pointRadius: 2 });
  grafico('g-evol', { type: 'line', data: { labels: meses.map(m => nombreMes(m, true)), datasets: [
      serie('Ingresos', '#34C759', x => x.ingresos), serie('Básicos', BLOQUES.A.color, x => x.bloques.A),
      serie('Ahorro/Inv.', BLOQUES.B.color, x => x.bloques.B), serie('Ocio', BLOQUES.C.color, x => x.bloques.C)] },
    options: { scales: { y: { beginAtZero: true, grid: { color: rejilla } }, x: { grid: { display: false } } }, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } } } });
};
ACCIONES.rango = () => { mesesEvol = mesesEvol === 6 ? 12 : 6; repintar(); };
ACCIONES.mercadona = () => { soloMercadona = !soloMercadona; repintar(); };
