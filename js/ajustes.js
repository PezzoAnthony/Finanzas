/* Ajustes, copia en iCloud Drive, restauración, CSV y edición del árbol y catálogo. */
'use strict';
function avisoRespaldo() {
  if (!estado.tx.length) return '';
  const u = estado.ajustes.ultimoRespaldo;
  if (!u) return 'Todavía no has hecho una copia en iCloud Drive.';
  const dias = Math.floor((Date.now() - new Date(u)) / 864e5);
  return dias > 7 ? `Hace ${dias} días de tu último respaldo en iCloud.` : '';
}
VISTAS.ajustes = v => {
  const u = estado.ajustes.ultimoRespaldo, aviso = avisoRespaldo();
  v.innerHTML = `<header class="cab"><h1>Ajustes</h1><button class="chip" data-a="ir" data-v="inicio">Hecho</button></header>
    <div class="card"><h2>Copia en iCloud Drive</h2>
      <p class="nota">Último respaldo en iCloud: <b>${u ? new Date(u).toLocaleString('es-ES') : 'nunca'}</b></p>
      ${aviso ? `<p class="banner ambar">${aviso}</p>` : ''}
      <button class="btn" data-a="exportarJSON">☁️ Guardar copia (.json)</button>
      <p class="nota">En la hoja de compartir elige «Guardar en Archivos» → iCloud Drive.</p>
      <label class="btn sec">Importar o restaurar .json<input type="file" accept=".json,application/json" data-c="importar" hidden></label>
      <button class="btn sec" data-a="exportarCSV">Exportar a Excel (.csv)</button></div>
    <div class="card"><h2>General</h2>
      <label class="campo"><span>Ingreso mensual previsto (base del 50/30/20 mientras no registres una cifra mayor)</span><input inputmode="decimal" data-c="previsto" value="${estado.ajustes.ingresoPrevisto ? aTexto(estado.ajustes.ingresoPrevisto) : ''}"></label>
      <label class="campo"><span>Moneda</span><select data-c="preferencia" data-k="moneda">${['EUR', 'USD', 'GBP', 'CHF', 'MXN', 'COP', 'ARS'].map(m => `<option ${m === (estado.ajustes.moneda || 'EUR') ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="campo"><span>Apariencia</span><select data-c="preferencia" data-k="tema">${[['', 'Automática'], ['light', 'Clara'], ['dark', 'Oscura']].map(([k, t]) => `<option value="${k}" ${k === (estado.ajustes.tema || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="card"><h2>Recurrentes mensuales</h2>
      ${estado.recurrentes.map(r => `<div class="rank"><span>${esc(r.plantilla.producto || etiqueta(r.plantilla).sub)} · día ${r.dia}</span><b>${fmt(r.plantilla.cents)}</b><button class="icono" data-a="borrarItem" data-store="recurrentes" data-id="${r.id}" aria-label="Quitar">✕</button></div>`).join('') || '<p class="vacio">Ninguno.</p>'}</div>
    <div class="card"><h2>Subcategorías</h2><div class="arbol">${arbol().map(c => `<details data-cat="${c.id}"><summary>${c.icono} ${esc(c.nombre)}</summary>
      ${c.subs.map(s => `<div class="rank ${s.off ? 'off' : ''}"><span>${esc(s.nombre)}</span><button class="chip" data-a="renombrar" data-id="${s.id}">Editar</button><button class="chip" data-a="activar" data-id="${s.id}">${s.off ? 'Activar' : 'Desactivar'}</button></div>`).join('')}
      <button class="btn sec" data-a="nuevaSub" data-id="${c.id}">Añadir subcategoría</button></details>`).join('')}</div></div>
    <div class="card"><h2>Productos</h2><input class="suelto" data-i="buscarAjuste" placeholder="Buscar producto para editar" autocomplete="off"><div id="prod-ajuste"></div>
      <button class="btn sec" data-a="editarProducto">Añadir producto</button></div>`;
};
ACCIONES.previsto = async el => { await ajuste('ingresoPrevisto', Math.max(0, aCent(el.value))); avisar('Guardado'); };
function aplicarTema() {
  const t = estado.ajustes.tema;
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
}
ACCIONES.preferencia = async el => { await ajuste(el.dataset.k, el.value); aplicarTema(); avisar('Guardado'); };

const cambiosArbol = () => structuredClone(estado.ajustes.arbol || { extra: [], nombres: {}, off: [] });
async function guardarArbol(c, catId) {
  await ajuste('arbol', c); repintar();
  const d = $(`details[data-cat="${catId}"]`); if (d) d.open = true;
}
ACCIONES.activar = el => { const c = cambiosArbol(), id = el.dataset.id; c.off = c.off.includes(id) ? c.off.filter(x => x !== id) : [...c.off, id]; return guardarArbol(c, id.split('.')[0]); };
ACCIONES.renombrar = el => {
  const id = el.dataset.id, n = prompt('Nombre de la subcategoría', subDe(id).nombre)?.trim();
  if (!n) return;
  const c = cambiosArbol(); c.nombres[id] = n; return guardarArbol(c, id.split('.')[0]);
};
ACCIONES.nuevaSub = el => {
  const cat = el.dataset.id, n = prompt('Nueva subcategoría')?.trim();
  if (!n) return;
  const c = cambiosArbol(); c.extra.push({ cat, id: `${cat}.x${uid()}`, nombre: n }); return guardarArbol(c, cat);
};
ACCIONES.buscarAjuste = el => { $('#prod-ajuste').innerHTML = buscarProductos(el.value, 12).map(p => sugerencia(p, 'editarProducto')).join(''); };
ACCIONES.editarProducto = el => {
  const p = catalogo().find(x => x.k === el.dataset.id);
  const opciones = arbol().filter(c => c.id !== 'I').flatMap(c => c.subs.filter(s => !s.off || s.id === p?.subId).map(s => [s.id, `${c.nombre} › ${s.nombre}`]));
  hoja(p ? p.nombre : 'Nuevo producto', `<form data-s="guardarProducto" data-id="${esc(p?.k || '')}">
    ${p ? '' : campo('nombre', 'Nombre', '', 'text', 'required')}
    ${campo('marca', 'Marca / comercio', p?.marca)}${lista('subId', 'Subcategoría', opciones, p?.subId || '2.12')}
    ${campo('precio', 'Precio de referencia', p ? aTexto(p.cents) : '', 'text', 'inputmode="decimal" required')}
    ${campo('unidad', 'Unidad', p?.unidad || 'ud')}<button class="btn">Guardar</button>
    ${p ? `<button type="button" class="btn peligro" data-a="ocultarProducto" data-id="${esc(p.k)}">Desactivar producto</button>` : ''}</form>`);
};
ACCIONES.guardarProducto = async f => {
  const d = datos(f), p = catalogo().find(x => x.k === f.dataset.id), nombre = p?.nombre || d.nombre.trim();
  await guardar('productos', { ...p, k: p?.k || norm(nombre), nombre, marca: d.marca.trim() || 'Propio', subId: d.subId, cents: aCent(d.precio), unidad: d.unidad.trim() || 'ud', off: false, usos: p?.usos || 0 });
  cerrarHoja(); pintar(); avisar('Producto guardado');
};
ACCIONES.ocultarProducto = async el => { const p = catalogo().find(x => x.k === el.dataset.id); await guardar('productos', { ...p, off: true }); cerrarHoja(); pintar(); avisar('Producto desactivado'); };

/* ---------- Exportación ---------- */
async function entregar(nombre, contenido, tipo) {
  const archivo = new File([contenido], nombre, { type: tipo });
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(archivo); a.download = nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}
function copiaCompleta() {
  const datosCopia = Object.fromEntries(STORES.map(s => [s, s === 'ajustes' ? Object.entries(estado.ajustes).map(([k, v]) => ({ k, v })) : estado[s]]));
  return JSON.stringify({ app: 'finanzas-pwa', version: 1, fecha: new Date().toISOString(), datos: datosCopia });
}
ACCIONES.exportarJSON = async () => {
  if (await entregar(`finanzas-copia-${hoy()}.json`, copiaCompleta(), 'application/json')) {
    await ajuste('ultimoRespaldo', new Date().toISOString()); pintar(); avisar('Copia generada');
  }
};
ACCIONES.exportarCSV = async () => {
  /* Separador ; y coma decimal para Excel en español. Se neutralizan textos que Excel tomaría como fórmula. */
  const celda = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const filas = [['Fecha', 'Tipo', 'Bloque', 'Categoría', 'Subcategoría', 'Producto', 'Comercio', 'Nota', 'Método', 'Importe'].map(celda).join(';')]
    .concat([...estado.tx].sort((a, b) => a.fecha.localeCompare(b.fecha)).map(t => {
      const e = etiqueta(t);
      return [t.fecha, t.tipo, BLOQUES[t.block]?.nombre || '', e.cat, e.sub, t.producto, t.comercio, t.nota, t.metodo].map(celda).join(';') + ';' + aTexto(t.cents);
    }));
  await entregar(`finanzas-${hoy()}.csv`, '\uFEFF' + filas.join('\r\n'), 'text/csv');
};

/* ---------- Importación ---------- */
function validarCopia(c) {
  if (c?.app !== 'finanzas-pwa' || !c.datos) throw new Error('No es una copia de esta app');
  for (const s of STORES) {
    if (!Array.isArray(c.datos[s] || [])) throw new Error('Copia dañada');
    for (const x of c.datos[s] || []) {
      if (typeof x?.[claveDe(s)] !== 'string') throw new Error('Copia dañada');
      /* Los id acaban en atributos HTML: solo caracteres seguros */
      if (claveDe(s) === 'id' && !/^[\w.-]+$/.test(x.id)) throw new Error('Identificador no válido');
      if (s === 'tx' && (!Number.isInteger(x.cents) || !/^\d{4}-\d\d-\d\d$/.test(x.fecha) || !['gasto', 'ingreso'].includes(x.tipo))) throw new Error('Movimiento no válido');
    }
  }
  return c;
}
async function restaurar(copia, reemplazar) {
  await lote(STORES, s => STORES.forEach(n => {
    if (reemplazar) s(n).clear();
    (copia.datos[n] || []).forEach(x => s(n).put(x));
  }));
  await cargarEstado(); aplicarTema(); await aplicarRecurrentes();
}
ACCIONES.importar = async el => {
  const archivo = el.files[0];
  if (!archivo) return;
  try {
    const copia = validarCopia(JSON.parse(await archivo.text())), n = (copia.datos.tx || []).length;
    el.value = '';
    window.copiaPendiente = copia;
    hoja('Importar copia', `<p>El archivo contiene <b>${n}</b> movimientos.</p>
      <button class="btn" data-a="aplicarCopia" data-id="fusionar">Añadir a lo que ya tengo</button>
      <button class="btn peligro" data-a="aplicarCopia" data-id="reemplazar">Borrar todo y restaurar esta copia</button>`);
  } catch (e) { avisar('No se pudo importar: ' + e.message); }
};
ACCIONES.aplicarCopia = async el => {
  const reemplazar = el.dataset.id === 'reemplazar';
  if (reemplazar && !confirm('Se borrarán los datos actuales de este dispositivo. ¿Continuar?')) return;
  await restaurar(window.copiaPendiente, reemplazar);
  window.copiaPendiente = null; estado.mes = mesDe(hoy()); ir('inicio'); avisar('Datos importados ✓');
};
