/* Pantalla Registrar: gasto, ingreso y ticket de súper. */
'use strict';
let R;
function nuevoBorrador(modo = 'gasto') {
  R = { modo, importe: '', block: 'A', catId: null, subId: null, producto: '', comercio: '', nota: '',
    fecha: hoy(), metodo: estado.ajustes.metodo || 'Tarjeta', recurrente: false, lineas: [] };
}
function frecuentes(tipo) {
  const n = {};
  estado.tx.filter(t => t.tipo === tipo && t.subId).slice(-200).forEach(t => { n[t.subId] = (n[t.subId] || 0) + 1; });
  return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id]) => subDe(id)).filter(s => s && !s.off).slice(0, 6);
}
const chip = (accion, id, texto, activo) => `<button type="button" class="chip ${activo ? 'on' : ''}" data-a="${accion}" data-id="${esc(id)}">${esc(texto)}</button>`;

VISTAS.registrar = v => {
  if (!R) nuevoBorrador();
  const seg = [['gasto', 'Gasto'], ['ingreso', 'Ingreso'], ['ticket', 'Ticket súper']]
    .map(([id, t]) => `<button class="${R.modo === id ? 'on' : ''}" data-a="modo" data-id="${id}">${t}</button>`).join('');
  v.innerHTML = `<header class="cab"><h1>Registrar</h1></header><div class="seg">${seg}</div>${R.modo === 'ticket' ? htmlTicket() : htmlSimple()}`;
};

const comunes = () => `<div class="dos">
    <label class="campo"><span>Fecha</span><input type="date" data-c="dato" data-k="fecha" value="${R.fecha}"></label>
    <label class="campo"><span>Pago</span><select data-c="dato" data-k="metodo">${METODOS.map(m => `<option ${m === R.metodo ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
  </div>`;

function htmlSimple() {
  const gasto = R.modo === 'gasto';
  const cats = arbol().filter(c => gasto ? c.bloque === R.block : c.id === 'I');
  const cat = gasto ? cats.find(c => c.id === R.catId) : cats[0];
  const frec = frecuentes(R.modo);
  return `
    <output id="pantalla">${R.importe || '0'} <small>${estado.ajustes.moneda === 'EUR' || !estado.ajustes.moneda ? '€' : estado.ajustes.moneda}</small></output>
    <div class="teclado">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map(k => `<button type="button" data-a="tecla" data-id="${k}">${k}</button>`).join('')}</div>
    <button class="btn grande" data-a="registrar">Guardar ${gasto ? 'gasto' : 'ingreso'}</button>
    <div class="card">
      ${frec.length ? `<small class="titulo">Frecuentes</small><div class="chips">${frec.map(s => chip('frecuente', s.id, s.nombre, R.subId === s.id)).join('')}</div>` : ''}
      ${gasto ? `<div class="campo buscador"><span>Producto (opcional)</span>
        <input data-i="buscar" value="${esc(R.producto)}" placeholder="Ej. pechuga, leche prot…" autocomplete="off">
        <div id="sugerencias"></div></div>
      <div class="seg">${Object.values(BLOQUES).map(b => `<button class="${R.block === b.id ? 'on' : ''}" data-a="bloque" data-id="${b.id}">${b.pct * 100}% ${b.corto}</button>`).join('')}</div>
      <div class="chips">${cats.map(c => chip('categoria', c.id, `${c.icono} ${c.nombre}`, R.catId === c.id)).join('')}</div>` : ''}
      ${cat ? `<small class="titulo">Subcategoría</small><div class="chips">${cat.subs.filter(s => !s.off).map(s => chip('subcategoria', s.id, s.nombre, R.subId === s.id)).join('')}</div>` : ''}
    </div>
    <div class="card">
      ${gasto ? `<label class="campo"><span>Comercio</span><input data-i="dato" data-k="comercio" value="${esc(R.comercio)}" list="comercios" autocomplete="off"></label>
      <datalist id="comercios">${[...new Set(['Mercadona', ...estado.tx.map(t => t.comercio).filter(Boolean)])].map(c => `<option value="${esc(c)}">`).join('')}</datalist>` : ''}
      <label class="campo"><span>Nota</span><input data-i="dato" data-k="nota" value="${esc(R.nota)}" autocomplete="off"></label>
      ${comunes()}
      <label class="check"><input type="checkbox" data-c="recurrente" ${R.recurrente ? 'checked' : ''}> Repetir cada mes (recurrente)</label>
    </div>`;
}

function htmlTicket() {
  return `
    <div class="card">
      <label class="campo"><span>Comercio</span><input data-i="dato" data-k="comercio" value="${esc(R.comercio || 'Mercadona')}" autocomplete="off"></label>
      <div class="campo buscador"><span>Añadir producto</span><input id="busca-ticket" data-i="buscarTicket" placeholder="Busca o escribe uno nuevo" autocomplete="off" enterkeyhint="done"><div id="sugerencias"></div></div>
      <div id="lineas">${htmlLineas()}</div>
    </div>
    <div class="card">${comunes()}</div>
    <button class="btn grande" data-a="guardarTicket">Guardar ticket · <span id="total">${fmt(totalTicket())}</span></button>`;
}
const totalLinea = l => Math.round(aCent(l.precio) * (aCent(l.cant) / 100));
const totalTicket = () => suma(R.lineas, totalLinea);
const htmlLineas = () => R.lineas.map((l, i) => `<div class="lineat">
    <span>${esc(l.nombre)}<small>${esc(subDe(l.subId)?.nombre || '')}</small></span>
    <input inputmode="decimal" aria-label="Cantidad" data-i="linea" data-n="${i}" data-k="cant" value="${esc(l.cant)}">
    <span>×</span>
    <input inputmode="decimal" aria-label="Precio" data-i="linea" data-n="${i}" data-k="precio" value="${esc(l.precio)}">
    <button type="button" class="icono" data-a="quitarLinea" data-id="${i}" aria-label="Quitar">✕</button></div>`).join('') || '<p class="vacio">Sin productos todavía.</p>';

ACCIONES.modo = el => { const f = R.fecha; nuevoBorrador(el.dataset.id); R.fecha = f; if (R.modo === 'ingreso') { R.catId = 'I'; R.subId = 'I.1'; R.metodo = 'Transferencia'; } pintar(); };
const repintar = () => { const y = $('#vista').scrollTop; pintar(); $('#vista').scrollTop = y; };
ACCIONES.tecla = el => {
  const k = el.dataset.id;
  if (k === '⌫') R.importe = R.importe.slice(0, -1);
  else if (k === ',') { if (!R.importe.includes(',')) R.importe = (R.importe || '0') + ','; }
  else if (!/,\d\d$/.test(R.importe) && R.importe.length < 9) R.importe = R.importe === '0' ? k : R.importe + k;
  $('#pantalla').firstChild.textContent = (R.importe || '0') + ' ';
};
ACCIONES.bloque = el => { R.block = el.dataset.id; R.catId = R.subId = null; repintar(); };
ACCIONES.categoria = el => { R.catId = el.dataset.id; R.subId = null; repintar(); };
ACCIONES.subcategoria = el => { R.subId = el.dataset.id; repintar(); };
ACCIONES.frecuente = el => {
  R.subId = el.dataset.id; R.catId = R.subId.split('.')[0];
  if (R.modo === 'gasto') R.block = catDe(R.catId).bloque;
  repintar();
};
ACCIONES.dato = el => { R[el.dataset.k] = el.value; };
ACCIONES.recurrente = el => { R.recurrente = el.checked; };

const sugerencia = (p, accion) => `<button type="button" class="sug" data-a="${accion}" data-id="${esc(p.k)}"><span>${esc(p.nombre)}<small>${esc(p.marca)} · ${esc(p.unidad)}</small></span><b>${fmt(p.cents)}</b></button>`;
ACCIONES.buscar = el => {
  R.producto = el.value;
  $('#sugerencias').innerHTML = buscarProductos(el.value).map(p => sugerencia(p, 'elegir')).join('');
};
ACCIONES.elegir = el => {
  const p = catalogo().find(x => x.k === el.dataset.id);
  R.producto = p.nombre; R.comercio = p.comercio || R.comercio; R.importe = aTexto(p.cents);
  if (p.subId) { R.subId = p.subId; R.catId = p.subId.split('.')[0]; R.block = catDe(R.catId).bloque || R.block; }
  repintar();
};
ACCIONES.buscarTicket = el => {
  const q = el.value.trim(), hay = buscarProductos(q);
  $('#sugerencias').innerHTML = hay.map(p => sugerencia(p, 'alTicket')).join('') +
    (q && !hay.some(p => p.k === norm(q)) ? `<button type="button" class="sug" data-a="nuevaLinea"><span>➕ Añadir «${esc(q)}» como nuevo</span></button>` : '');
};
function anadirLinea(l) {
  const ya = R.lineas.find(x => norm(x.nombre) === norm(l.nombre));
  if (ya) ya.cant = String(aCent(ya.cant) / 100 + 1).replace('.', ','); else R.lineas.push(l);
  $('#busca-ticket').value = ''; $('#sugerencias').innerHTML = '';
  $('#lineas').innerHTML = htmlLineas(); $('#total').textContent = fmt(totalTicket());
}
ACCIONES.alTicket = el => { const p = catalogo().find(x => x.k === el.dataset.id); anadirLinea({ nombre: p.nombre, subId: p.subId, precio: aTexto(p.cents), cant: '1' }); };
ACCIONES.nuevaLinea = () => {
  const nombre = $('#busca-ticket').value.trim();
  const opciones = arbol().filter(c => c.id !== 'I').flatMap(c => c.subs.filter(s => !s.off).map(s => [s.id, `${c.nombre} › ${s.nombre}`]));
  hoja('Producto nuevo', `<form data-s="crearLinea">${campo('nombre', 'Nombre', nombre, 'text', 'required')}
    ${lista('subId', 'Subcategoría', opciones, '2.12')}
    ${campo('precio', 'Precio', '', 'text', 'inputmode="decimal" required')}<button class="btn">Añadir al ticket</button></form>`);
};
ACCIONES.crearLinea = f => { const d = datos(f); cerrarHoja(); anadirLinea({ nombre: d.nombre.trim(), subId: d.subId, precio: d.precio, cant: '1' }); };
ACCIONES.linea = el => { R.lineas[el.dataset.n][el.dataset.k] = el.value; $('#total').textContent = fmt(totalTicket()); };
ACCIONES.quitarLinea = el => { R.lineas.splice(Number(el.dataset.id), 1); $('#lineas').innerHTML = htmlLineas(); $('#total').textContent = fmt(totalTicket()); };

let ocupado = false;
ACCIONES.registrar = async () => {
  if (ocupado) return;
  const cents = aCent(R.importe), gasto = R.modo === 'gasto';
  if (cents <= 0) return avisar('Escribe un importe');
  if (!R.fecha) return avisar('Elige una fecha');
  if (!R.subId && !(gasto && R.catId)) return avisar('Elige una categoría');
  ocupado = true;
  try {
    const t = { id: uid(), tipo: R.modo, cents, fecha: R.fecha, block: gasto ? R.block : null, catId: R.catId, subId: R.subId,
      producto: R.producto.trim(), comercio: R.comercio.trim(), nota: R.nota.trim(), metodo: R.metodo };
    if (R.recurrente) {
      const id = uid();
      const { id: _, fecha, ...plantilla } = t;
      t.recId = id;
      await guardar('recurrentes', { id, plantilla, dia: Number(fecha.slice(8)), ultimo: mesDe(fecha) });
    }
    await guardarTx(t);
    if (gasto && t.producto) await aprender(t.producto, t.subId, cents, t.comercio);
    await ajuste('metodo', R.metodo);
    await aplicarRecurrentes();
    estado.mes = mesDe(t.fecha); R = null; ir('inicio'); avisar('Guardado ✓');
  } finally { ocupado = false; }
};
ACCIONES.guardarTicket = async () => {
  if (ocupado) return;
  if (!R.lineas.length) return avisar('Añade al menos un producto');
  if (R.lineas.some(l => totalLinea(l) <= 0)) return avisar('Revisa cantidades y precios');
  if (!R.fecha) return avisar('Elige una fecha');
  ocupado = true;
  try {
    const ticketId = uid(), comercio = (R.comercio || 'Mercadona').trim();
    for (const l of R.lineas) {
      const catId = l.subId ? l.subId.split('.')[0] : '2';
      await guardarTx({ id: uid(), ticketId, tipo: 'gasto', cents: totalLinea(l), fecha: R.fecha, block: catDe(catId).bloque,
        catId, subId: l.subId || null, producto: l.nombre, comercio, nota: aCent(l.cant) !== 100 ? `Cantidad: ${l.cant}` : '', metodo: R.metodo });
      await aprender(l.nombre, l.subId, aCent(l.precio), comercio);
    }
    await ajuste('metodo', R.metodo);
    estado.mes = mesDe(R.fecha); R = null; ir('inicio'); avisar('Ticket guardado ✓');
  } finally { ocupado = false; }
};
