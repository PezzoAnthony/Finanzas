/* Ahorros, inversiones, deudas y simulador de amortización. */
'use strict';
let pestanaPat = 'ahorros';
const TIPOS_INV = ['Fondo indexado / ETF', 'Acciones', 'Renta fija', 'Depósito', 'Criptomonedas', 'Plan de pensiones', 'Inmobiliaria / Crowdlending', 'Otro'];

/* Media de gasto básico de los últimos 3 meses cerrados con datos (o el mes actual si no hay). */
function basicoMensual() {
  const actual = mesDe(hoy());
  const v = [1, 2, 3].map(i => resumen(sumaMes(actual, -i)).bloques.A).filter(Boolean);
  return v.length ? suma(v, x => x) / v.length : resumen(actual).bloques.A;
}
/* Simula mes a mes. Cuotas liberadas y el extra van a la deuda prioritaria. */
function simular(deudas, extra, metodo) {
  const d = deudas.filter(x => x.pendiente > 0).map(x => ({ nombre: x.nombre, s: x.pendiente, i: (x.tasa || 0) / 1200, cuota: x.cuota }));
  d.sort(metodo === 'nieve' ? (a, b) => a.s - b.s : (a, b) => b.i - a.i);
  const presupuesto = suma(d, x => x.cuota) + extra, orden = [];
  let meses = 0, intereses = 0;
  while (d.some(x => x.s > 0) && meses < 600) {
    meses++;
    let caja = presupuesto;
    d.forEach(x => { if (x.s > 0) { const int = Math.round(x.s * x.i); x.s += int; intereses += int; const p = Math.min(x.cuota, x.s, caja); x.s -= p; caja -= p; } });
    d.forEach(x => { if (x.s > 0 && caja > 0) { const p = Math.min(x.s, caja); x.s -= p; caja -= p; } });
    d.forEach(x => { if (x.s <= 0 && !orden.includes(x.nombre)) orden.push(x.nombre); });
  }
  return { meses, intereses, orden, imposible: d.some(x => x.s > 0) };
}

VISTAS.patrimonio = v => {
  const totalA = suma(estado.cuentas), valorI = suma(estado.inversiones, x => x.valor), deudaT = suma(estado.deudas, x => x.pendiente);
  const seg = [['ahorros', 'Ahorros'], ['inversiones', 'Inversiones'], ['deudas', 'Deudas']]
    .map(([id, t]) => `<button class="${pestanaPat === id ? 'on' : ''}" data-a="pat" data-id="${id}">${t}</button>`).join('');
  let cuerpo = '';
  if (pestanaPat === 'ahorros') {
    const emergencia = suma(estado.cuentas.filter(c => c.tipo === 'emergencia')), basico = basicoMensual();
    const meses = basico ? emergencia / basico : 0;
    cuerpo = `<div class="card"><h2>Fondo de emergencia</h2><b class="cifra">${basico ? meses.toFixed(1).replace('.', ',') + ' meses' : '—'}</b>
        <p class="nota">${fmt(emergencia)} cubren tus gastos básicos (${fmt(basico)} al mes de media). Referencia habitual: 3 a 6 meses.</p>${barra(meses / 6, 'var(--verde)')}</div>
      <div class="card">${estado.cuentas.map(c => `<button class="fila" data-a="formCuenta" data-id="${c.id}"><span class="ico">${c.tipo === 'emergencia' ? '🛟' : '🐷'}</span><span class="txt"><b>${esc(c.nombre)}</b><small>${c.tipo === 'emergencia' ? 'Fondo de emergencia' : 'Cuenta / hucha'}</small></span><span class="imp">${fmt(c.cents)}</span></button>`).join('') || '<p class="vacio">Sin cuentas todavía.</p>'}
      <button class="btn" data-a="formCuenta">Añadir cuenta o hucha</button></div>`;
  } else if (pestanaPat === 'inversiones') {
    const aportado = suma(estado.inversiones, x => x.aportado), g = valorI - aportado;
    cuerpo = `<div class="card"><small>Valor actual</small><b class="cifra">${fmt(valorI)}</b><p class="nota">Aportado ${fmt(aportado)} · <span class="${g < 0 ? 'negativo' : 'ingreso'}">${fmt(g)} (${aportado ? (g / aportado * 100).toFixed(2).replace('.', ',') : 0} %)</span></p></div>
      <div class="card">${estado.inversiones.map(x => { const d = x.valor - x.aportado; return `<button class="fila" data-a="formInversion" data-id="${x.id}"><span class="ico">📈</span><span class="txt"><b>${esc(x.nombre)}</b><small>${esc(x.tipo)} · aportado ${fmt(x.aportado)}</small></span><span class="imp">${fmt(x.valor)}<small class="${d < 0 ? 'negativo' : 'ingreso'}">${fmt(d)} · ${x.aportado ? (d / x.aportado * 100).toFixed(1).replace('.', ',') : 0} %</small></span></button>`; }).join('') || '<p class="vacio">Sin inversiones registradas.</p>'}
      <button class="btn" data-a="formInversion">Añadir inversión</button></div>`;
  } else {
    cuerpo = `<div class="card"><small>Saldo pendiente total</small><b class="cifra">${fmt(deudaT)}</b></div>
      ${estado.deudas.map(d => `<div class="card"><div class="linea"><b>${esc(d.nombre)}</b><button class="chip" data-a="formDeuda" data-id="${d.id}">Editar</button></div>
        <p class="nota">Pendiente ${fmt(d.pendiente)} de ${fmt(d.inicial)} · cuota ${fmt(d.cuota)} · ${String(d.tasa).replace('.', ',')} % anual</p>
        ${barra(d.inicial ? 1 - d.pendiente / d.inicial : 0, 'var(--verde)')}
        ${d.pendiente > 0 ? `<button class="btn sec" data-a="pagarDeuda" data-id="${d.id}">Registrar pago</button>` : '<p class="nota">Deuda liquidada 🎉</p>'}</div>`).join('')}
      <button class="btn" data-a="formDeuda">Añadir deuda</button>
      ${estado.deudas.some(d => d.pendiente > 0) ? `<div class="card"><h2>Simulador de amortización</h2>
        <label class="campo"><span>Extra mensual además de las cuotas</span><input id="extra" inputmode="decimal" value="50" data-i="simulador"></label><div id="simulacion"></div></div>` : ''}`;
  }
  v.innerHTML = `<header class="cab"><h1>Patrimonio</h1></header>
    <div class="card"><small>Patrimonio neto</small><b class="cifra">${fmt(totalA + valorI - deudaT)}</b></div><div class="seg">${seg}</div>${cuerpo}`;
  if ($('#extra')) ACCIONES.simulador();
};
ACCIONES.pat = el => { pestanaPat = el.dataset.id; pintar(); };
ACCIONES.simulador = () => {
  const extra = aCent($('#extra').value);
  $('#simulacion').innerHTML = [['nieve', '⛄ Bola de Nieve', 'primero el saldo más pequeño'], ['avalancha', '🏔️ Avalancha', 'primero el interés más alto']].map(([m, t, d]) => {
    const s = simular(estado.deudas, extra, m);
    return `<div class="sim"><b>${t}</b><small>${d}</small>${s.imposible ? '<p class="negativo">Con esas cuotas no se liquida en 50 años. Sube la cuota o el extra.</p>'
      : `<p>${s.meses} meses · intereses ${fmt(s.intereses)}</p><small>Orden: ${s.orden.map(esc).join(' → ')}</small>`}</div>`;
  }).join('');
};

const botonBorrar = (store, x) => x ? `<button type="button" class="btn peligro" data-a="borrarItem" data-store="${store}" data-id="${x.id}">Eliminar</button>` : '';
ACCIONES.borrarItem = async el => { if (!confirm('¿Eliminar? Los movimientos ya registrados se conservan.')) return; await borrar(el.dataset.store, el.dataset.id); cerrarHoja(); pintar(); };
const buscarEn = (store, el) => estado[store].find(x => x.id === el.dataset.id);
ACCIONES.formCuenta = el => {
  const x = buscarEn('cuentas', el);
  hoja(x ? 'Editar cuenta' : 'Nueva cuenta', `<form data-s="guardarCuenta" data-id="${x?.id || ''}">${campo('nombre', 'Nombre', x?.nombre, 'text', 'required')}
    ${lista('tipo', 'Tipo', [['ahorro', 'Cuenta / hucha'], ['emergencia', 'Fondo de emergencia']], x?.tipo)}
    ${campo('saldo', 'Saldo actual', x ? aTexto(x.cents) : '', 'text', 'inputmode="decimal" required')}<button class="btn">Guardar</button>${botonBorrar('cuentas', x)}</form>`);
};
ACCIONES.guardarCuenta = async f => { const d = datos(f); await guardar('cuentas', { id: f.dataset.id || uid(), nombre: d.nombre, tipo: d.tipo, cents: aCent(d.saldo) }); cerrarHoja(); pintar(); };
ACCIONES.formInversion = el => {
  const x = buscarEn('inversiones', el);
  hoja(x ? 'Editar inversión' : 'Nueva inversión', `<form data-s="guardarInversion" data-id="${x?.id || ''}">${campo('nombre', 'Nombre', x?.nombre, 'text', 'required')}
    ${lista('tipo', 'Tipo', TIPOS_INV, x?.tipo)}
    ${campo('aportado', 'Capital aportado', x ? aTexto(x.aportado) : '', 'text', 'inputmode="decimal" required')}
    ${campo('valor', 'Valor actual', x ? aTexto(x.valor) : '', 'text', 'inputmode="decimal" required')}<button class="btn">Guardar</button>${botonBorrar('inversiones', x)}</form>`);
};
ACCIONES.guardarInversion = async f => { const d = datos(f); await guardar('inversiones', { id: f.dataset.id || uid(), nombre: d.nombre, tipo: d.tipo, aportado: aCent(d.aportado), valor: aCent(d.valor) }); cerrarHoja(); pintar(); };
ACCIONES.formDeuda = el => {
  const x = buscarEn('deudas', el);
  hoja(x ? 'Editar deuda' : 'Nueva deuda', `<form data-s="guardarDeuda" data-id="${x?.id || ''}">${campo('nombre', 'Nombre', x?.nombre, 'text', 'required')}
    ${campo('inicial', 'Monto inicial', x ? aTexto(x.inicial) : '', 'text', 'inputmode="decimal" required')}
    ${campo('pendiente', 'Saldo pendiente', x ? aTexto(x.pendiente) : '', 'text', 'inputmode="decimal" required')}
    ${campo('cuota', 'Cuota mensual', x ? aTexto(x.cuota) : '', 'text', 'inputmode="decimal" required')}
    ${campo('tasa', 'Interés anual (%)', x ? String(x.tasa).replace('.', ',') : '0', 'text', 'inputmode="decimal"')}<button class="btn">Guardar</button>${botonBorrar('deudas', x)}</form>`);
};
ACCIONES.guardarDeuda = async f => { const d = datos(f); await guardar('deudas', { id: f.dataset.id || uid(), nombre: d.nombre, inicial: aCent(d.inicial), pendiente: aCent(d.pendiente), cuota: aCent(d.cuota), tasa: aCent(d.tasa) / 100 }); cerrarHoja(); pintar(); };
ACCIONES.pagarDeuda = el => {
  const x = buscarEn('deudas', el);
  hoja('Pago: ' + x.nombre, `<form data-s="confirmarPago" data-id="${x.id}">${campo('importe', 'Importe', aTexto(Math.min(x.cuota, x.pendiente)), 'text', 'inputmode="decimal" required')}
    ${lista('subId', 'Tipo de deuda', catDe('9').subs.filter(s => !s.off).map(s => [s.id, s.nombre]), '9.2')}
    <p class="nota">Se registra como gasto del bloque 30 % y resta del saldo pendiente. Si la cuota incluye intereses, corrige después el saldo con «Editar».</p><button class="btn">Registrar</button></form>`);
};
ACCIONES.confirmarPago = async f => {
  const x = estado.deudas.find(y => y.id === f.dataset.id), d = datos(f), cents = aCent(d.importe);
  if (cents <= 0) return avisar('Importe no válido');
  await guardarTx({ id: uid(), tipo: 'gasto', cents, fecha: hoy(), block: 'B', catId: '9', subId: d.subId, producto: x.nombre, comercio: '', nota: '', metodo: 'Transferencia', deudaId: x.id });
  cerrarHoja(); pintar(); avisar('Pago registrado ✓');
};
