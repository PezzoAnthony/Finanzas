/* Metas futuras. */
'use strict';
const TIPOS_META = { Viaje: ['✈️', '7.3'], 'Vehículo': ['🚗', '7.4'], 'Fondo de emergencia': ['🛟', '7.1'], 'Compra grande': ['🛋️', '7.4'], Otra: ['🎯', '7.6'] };
const PRIORIDADES = ['Alta', 'Media', 'Baja'];
function planMeta(m) {
  const falta = Math.max(0, m.objetivo - m.ahorrado);
  const dias = Math.ceil((new Date(m.fecha + 'T23:59') - new Date()) / 864e5);
  const meses = Math.max(1, dias / 30.4375), semanas = Math.max(1, dias / 7);
  return { falta, dias, mensual: Math.ceil(falta / meses), semanal: Math.ceil(falta / semanas) };
}
VISTAS.metas = v => {
  const r = resumen(mesDe(hoy())), bloque30 = r.base * 0.3;
  const metas = [...estado.metas].sort((a, b) => PRIORIDADES.indexOf(a.prioridad) - PRIORIDADES.indexOf(b.prioridad) || a.fecha.localeCompare(b.fecha));
  const total = suma(metas, m => planMeta(m).mensual);
  v.innerHTML = `<header class="cab"><h1>Metas</h1></header>
    ${metas.length ? `<div class="card"><small>Para llegar a todo necesitas</small><b class="cifra">${fmt(total)} / mes</b>
      <p class="nota">${bloque30 ? `Compromete el ${Math.round(total / bloque30 * 100)} % de tu bloque del 30 % (${fmt(bloque30)}).` : 'Registra tus ingresos para calcular el porcentaje del 30 %.'}</p></div>` : '<p class="vacio">Crea tu primera meta: un viaje, un vehículo, tu colchón…</p>'}
    ${metas.map(m => {
      const p = planMeta(m), ratio = m.objetivo ? m.ahorrado / m.objetivo : 0;
      return `<div class="card"><div class="linea"><b>${TIPOS_META[m.tipo]?.[0] || '🎯'} ${esc(m.nombre)}</b><button class="chip" data-a="formMeta" data-id="${m.id}">Editar</button></div>
        <p class="nota">${fmt(m.ahorrado)} de ${fmt(m.objetivo)} · prioridad ${m.prioridad.toLowerCase()} · ${new Date(m.fecha + 'T12:00').toLocaleDateString('es-ES')}</p>
        ${barra(ratio, 'var(--verde)')}
        ${p.falta === 0 ? '<p class="nota">¡Meta conseguida! 🎉</p>' : `${p.dias <= 0 ? `<p class="negativo">Fecha vencida: faltan ${fmt(p.falta)}.</p>` : `<p><b>${fmt(p.mensual)}</b> al mes · <b>${fmt(p.semanal)}</b> por semana${bloque30 ? ` · ${Math.round(p.mensual / bloque30 * 100)} % del 30 %` : ''}</p>`}
        <button class="btn sec" data-a="aportar" data-id="${m.id}">Aportar a meta</button>`}</div>`;
    }).join('')}
    <button class="btn" data-a="formMeta">Nueva meta</button>`;
};
ACCIONES.formMeta = el => {
  const x = buscarEn('metas', el);
  hoja(x ? 'Editar meta' : 'Nueva meta', `<form data-s="guardarMeta" data-id="${x?.id || ''}">${campo('nombre', 'Nombre', x?.nombre, 'text', 'required')}
    ${lista('tipo', 'Tipo', Object.keys(TIPOS_META), x?.tipo)}
    ${campo('objetivo', 'Monto objetivo', x ? aTexto(x.objetivo) : '', 'text', 'inputmode="decimal" required')}
    ${campo('ahorrado', 'Ya ahorrado', x ? aTexto(x.ahorrado) : '0', 'text', 'inputmode="decimal"')}
    ${campo('fecha', 'Fecha límite', x?.fecha || `${sumaMes(mesDe(hoy()), 6)}-01`, 'date', 'required')}
    ${lista('prioridad', 'Prioridad', PRIORIDADES, x?.prioridad || 'Media')}<button class="btn">Guardar</button>${botonBorrar('metas', x)}</form>`);
};
ACCIONES.guardarMeta = async f => {
  const d = datos(f), objetivo = aCent(d.objetivo);
  if (objetivo <= 0) return avisar('El objetivo debe ser mayor que cero');
  await guardar('metas', { id: f.dataset.id || uid(), nombre: d.nombre, tipo: d.tipo, objetivo, ahorrado: aCent(d.ahorrado), fecha: d.fecha, prioridad: d.prioridad });
  cerrarHoja(); pintar();
};
ACCIONES.aportar = el => {
  const m = buscarEn('metas', el);
  hoja('Aportar a ' + m.nombre, `<form data-s="confirmarAporte" data-id="${m.id}">${campo('importe', 'Importe', aTexto(Math.min(planMeta(m).mensual, planMeta(m).falta)), 'text', 'inputmode="decimal" required')}<button class="btn">Aportar</button></form>`);
};
ACCIONES.confirmarAporte = async f => {
  const m = estado.metas.find(y => y.id === f.dataset.id), cents = aCent(datos(f).importe);
  if (cents <= 0) return avisar('Importe no válido');
  await guardarTx({ id: uid(), tipo: 'gasto', cents, fecha: hoy(), block: 'B', catId: '7', subId: TIPOS_META[m.tipo][1], producto: m.nombre, comercio: '', nota: 'Aportación a meta', metodo: 'Transferencia', metaId: m.id });
  cerrarHoja(); pintar(); avisar('Aportación registrada ✓');
};
