/* Pantalla Inicio: resumen del mes y semáforo 50/30/20. */
'use strict';
const semaforo = r => r > 0.9 ? 'var(--rojo)' : r >= 0.75 ? 'var(--ambar)' : 'var(--verde)';

VISTAS.inicio = v => {
  const r = resumen(estado.mes), actual = estado.mes === mesDe(hoy());
  const diasQuedan = actual ? diasDelMes(estado.mes) - new Date().getDate() + 1 : 0;
  const alertas = [];
  const bloques = Object.values(BLOQUES).map(b => {
    const limite = Math.round(r.base * b.pct), gasto = r.bloques[b.id], ratio = limite ? gasto / limite : 0, resto = limite - gasto;
    if (limite && ratio > 0.9) alertas.push(resto < 0 ? `${b.corto}: superado en ${fmt(-resto)}` : `${b.corto}: al ${Math.round(ratio * 100)} % del límite`);
    return `<div class="bloque">
      <div class="linea"><b>${b.corto} · ${b.pct * 100} %</b><span>${fmt(gasto)} <small>de ${fmt(limite)}</small></span></div>
      ${barra(ratio, limite ? semaforo(ratio) : 'var(--borde)')}
      <div class="linea sub"><span>${limite ? Math.round(ratio * 100) + ' % usado' : 'Sin ingresos: no hay límite'}</span>
      <span>${!limite ? '' : resto < 0 ? 'Excedido ' + fmt(-resto) : actual ? fmt(Math.floor(resto / diasQuedan)) + ' / día' : 'Sobraron ' + fmt(resto)}</span></div></div>`;
  }).join('');
  const libre = Math.round(r.base * 0.7) - r.bloques.A - r.bloques.C;
  const ultimos = [...r.lista].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id));
  const respaldo = avisoRespaldo();
  v.innerHTML = `
    <header class="cab"><h1>Inicio</h1><button class="icono" data-a="ir" data-v="ajustes" aria-label="Ajustes">⚙️</button></header>
    ${selectorMes()}
    ${respaldo ? `<button class="banner ambar" data-a="ir" data-v="ajustes">☁️ ${respaldo}</button>` : ''}
    ${alertas.length ? `<div class="banner rojo">⚠️ ${alertas.join('<br>⚠️ ')}</div>` : ''}
    <div class="kpis">
      <div class="card"><small>Ingresos</small><b class="ingreso">${fmt(r.ingresos)}</b></div>
      <div class="card"><small>Gastos totales</small><b>${fmt(r.gastos)}</b></div>
      <div class="card"><small>Balance disponible</small><b class="${r.balance < 0 ? 'negativo' : ''}">${fmt(r.balance)}</b></div>
      <div class="card"><small>Tasa real de ahorro</small><b>${r.tasa === null ? '—' : Math.round(r.tasa * 100) + ' %'}</b></div>
    </div>
    <div class="card"><h2>Presupuesto 50/30/20</h2>
      ${r.previsto ? `<p class="nota">Límites calculados con tu ingreso previsto (${fmt(r.base)}) porque los ingresos registrados del mes todavía no lo alcanzan.</p>` : ''}
      ${bloques}
      ${actual && r.base ? `<p class="nota">Para Básicos + Ocio ${libre >= 0 ? `puedes gastar <b>${fmt(Math.floor(libre / diasQuedan))}</b> al día durante ${diasQuedan} día(s).` : `vas <b>${fmt(-libre)}</b> por encima.`}</p>` : ''}
    </div>
    <div class="card"><h2>Últimos movimientos</h2>
      ${ultimos.slice(0, 8).map(filaTx).join('') || '<p class="vacio">Aún no hay movimientos este mes. Toca + para añadir el primero.</p>'}
      ${ultimos.length > 8 ? `<button class="btn sec" data-a="todos">Ver los ${ultimos.length}</button>` : ''}
    </div>`;
};
ACCIONES.todos = () => hoja(nombreMes(estado.mes), [...txDelMes(estado.mes)].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(filaTx).join(''));

ACCIONES.editarTx = el => {
  const t = estado.tx.find(x => x.id === el.dataset.id);
  const subs = arbol().filter(c => t.tipo === 'ingreso' ? c.id === 'I' : c.id !== 'I')
    .flatMap(c => c.subs.filter(s => !s.off || s.id === t.subId).map(s => [s.id, `${c.nombre} › ${s.nombre}`]));
  if (!t.subId) subs.unshift(['', `${etiqueta(t).cat} › Sin detallar`]);
  hoja('Editar movimiento', `<form data-s="guardarEdicion" data-id="${esc(t.id)}">
    ${campo('importe', 'Importe', aTexto(t.cents), 'text', 'inputmode="decimal" required')}
    ${campo('fecha', 'Fecha', t.fecha, 'date', 'required')}
    ${lista('subId', 'Subcategoría', subs, t.subId || '')}
    ${t.tipo === 'gasto' ? lista('block', 'Bloque 50/30/20', Object.values(BLOQUES).map(b => [b.id, b.nombre]), t.block) : ''}
    ${campo('producto', 'Producto', t.producto || '')}
    ${campo('comercio', 'Comercio', t.comercio || '')}
    ${campo('nota', 'Nota', t.nota || '')}
    ${lista('metodo', 'Método de pago', METODOS, t.metodo)}
    <button class="btn">Guardar cambios</button>
    <button type="button" class="btn peligro" data-a="borrarTx" data-id="${esc(t.id)}">Eliminar</button></form>`);
};
ACCIONES.guardarEdicion = async f => {
  const t = estado.tx.find(x => x.id === f.dataset.id), d = datos(f), cents = aCent(d.importe);
  if (cents <= 0) return avisar('El importe debe ser mayor que cero');
  const subId = d.subId || null;
  await guardarTx({ ...t, cents, fecha: d.fecha, subId, catId: subId ? subId.split('.')[0] : t.catId,
    block: t.tipo === 'gasto' ? d.block : null, producto: d.producto.trim(), comercio: d.comercio.trim(), nota: d.nota.trim(), metodo: d.metodo });
  if (d.producto.trim() && cents !== t.cents) await aprender(d.producto, subId, cents, d.comercio.trim());
  cerrarHoja(); pintar(); avisar('Guardado');
};
ACCIONES.borrarTx = async el => {
  if (!confirm('¿Eliminar este movimiento?')) return;
  await borrarTx(el.dataset.id); cerrarHoja(); pintar(); avisar('Eliminado');
};
