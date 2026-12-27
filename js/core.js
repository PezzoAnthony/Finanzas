/* Núcleo: utilidades, IndexedDB, estado en memoria y operaciones sobre datos. El dinero se guarda en céntimos. */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const mesDe = f => f.slice(0, 7);
const sumaMes = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const diasDelMes = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const nombreMes = (ym, corto) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('es-ES', corto ? { month: 'short' } : { month: 'long', year: 'numeric' }); };
const fechaCorta = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const aCent = v => { let s = String(v ?? '').replace(/[^\d,.-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return Math.round((parseFloat(s) || 0) * 100); };
const aTexto = c => (c / 100).toFixed(2).replace('.', ',');
const fmt = c => new Intl.NumberFormat('es-ES', { style: 'currency', currency: estado.ajustes.moneda || 'EUR' }).format((c || 0) / 100);
const suma = (arr, f = x => x.cents) => arr.reduce((a, x) => a + f(x), 0);
const METODOS = ['Tarjeta', 'Efectivo', 'Bizum', 'Transferencia'];

/* ---------- IndexedDB ---------- */
const STORES = ['tx', 'productos', 'recurrentes', 'cuentas', 'inversiones', 'deudas', 'metas', 'ajustes'];
const claveDe = s => (s === 'productos' || s === 'ajustes') ? 'k' : 'id';
let idb;
const abrirDB = () => new Promise((ok, ko) => {
  const r = indexedDB.open('finanzas-pwa', 1);
  r.onupgradeneeded = () => STORES.forEach(s => r.result.createObjectStore(s, { keyPath: claveDe(s) }));
  r.onsuccess = () => { idb = r.result; ok(); };
  r.onerror = () => ko(r.error);
});
function lote(stores, fn) {
  return new Promise((ok, ko) => {
    const t = idb.transaction(stores, 'readwrite');
    fn(s => t.objectStore(s));
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => { avisar('No se pudo guardar. Revisa el espacio libre.'); ko(t.error); };
  });
}
const leerTodo = s => new Promise((ok, ko) => { const r = idb.transaction(s).objectStore(s).getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });

/* ---------- Estado ---------- */
const estado = { tx: [], productos: [], recurrentes: [], cuentas: [], inversiones: [], deudas: [], metas: [], ajustes: {}, mes: mesDe(hoy()), vista: 'inicio' };
async function cargarEstado() {
  for (const s of STORES) {
    const filas = await leerTodo(s);
    if (s === 'ajustes') estado.ajustes = Object.fromEntries(filas.map(f => [f.k, f.v]));
    else estado[s] = filas;
  }
}
async function guardar(store, obj) {
  const k = claveDe(store), i = estado[store].findIndex(x => x[k] === obj[k]);
  await lote([store], s => s(store).put(obj));
  if (i >= 0) estado[store][i] = obj; else estado[store].push(obj);
}
async function borrar(store, id) {
  const k = claveDe(store);
  await lote([store], s => s(store).delete(id));
  estado[store] = estado[store].filter(x => x[k] !== id);
}
async function ajuste(k, v) { await lote(['ajustes'], s => s('ajustes').put({ k, v })); estado.ajustes[k] = v; }

/* ---------- Árbol de categorías (base + cambios del usuario) ---------- */
function arbol() {
  const cambios = estado.ajustes.arbol || { extra: [], nombres: {}, off: [] };
  return CATEGORIAS_BASE.map(([id, bloque, icono, nombre, subs]) => ({
    id, bloque, icono, nombre,
    subs: subs.map((n, i) => ({ id: `${id}.${i + 1}`, nombre: n }))
      .concat(cambios.extra.filter(e => e.cat === id).map(e => ({ id: e.id, nombre: e.nombre, propia: true })))
      .map(s => ({ ...s, nombre: cambios.nombres[s.id] || s.nombre, off: cambios.off.includes(s.id) }))
  }));
}
const catDe = id => arbol().find(c => c.id === id);
const subDe = id => id ? catDe(id.split('.')[0])?.subs.find(s => s.id === id) : null;
function etiqueta(t) {
  const cat = catDe(t.catId), sub = subDe(t.subId);
  return { icono: cat?.icono || (t.tipo === 'ingreso' ? '💶' : '📦'), cat: cat?.nombre || 'Otros', sub: sub?.nombre || 'Sin detallar' };
}

/* ---------- Movimientos ---------- */
const txDelMes = ym => estado.tx.filter(t => mesDe(t.fecha) === ym);
function resumen(ym) {
  const lista = txDelMes(ym);
  const ingresos = suma(lista.filter(t => t.tipo === 'ingreso'));
  const gastosL = lista.filter(t => t.tipo === 'gasto');
  const gastos = suma(gastosL);
  const bloques = { A: 0, B: 0, C: 0 };
  gastosL.forEach(t => { bloques[t.block] = (bloques[t.block] || 0) + t.cents; });
  const ahorrado = suma(gastosL.filter(t => t.block === 'B' && (t.catId === '7' || t.catId === '8')));
  /* Mes en curso: hasta cobrar todo, manda el ingreso previsto si es mayor. Meses cerrados: lo realmente ingresado. */
  const esperado = estado.ajustes.ingresoPrevisto || 0;
  const base = ym === mesDe(hoy()) ? Math.max(ingresos, esperado) : (ingresos || esperado);
  return { lista, ingresos, gastos, bloques, ahorrado, base, previsto: base > ingresos, balance: ingresos - gastos, tasa: ingresos ? ahorrado / ingresos : null };
}

/* Mantiene al día metas y deudas vinculadas cuando un movimiento se crea, edita o borra. */
async function ajustarVinculos(t, signo) {
  const meta = t.metaId && estado.metas.find(m => m.id === t.metaId);
  if (meta) await guardar('metas', { ...meta, ahorrado: Math.max(0, meta.ahorrado + signo * t.cents) });
  const deuda = t.deudaId && estado.deudas.find(d => d.id === t.deudaId);
  if (deuda) await guardar('deudas', { ...deuda, pendiente: Math.max(0, deuda.pendiente - signo * t.cents) });
}
async function guardarTx(t) {
  const previo = estado.tx.find(x => x.id === t.id);
  if (previo) await ajustarVinculos(previo, -1);
  await guardar('tx', t);
  await ajustarVinculos(t, 1);
}
async function borrarTx(id) {
  const t = estado.tx.find(x => x.id === id);
  if (!t) return;
  await borrar('tx', id);
  await ajustarVinculos(t, -1);
}

/* ---------- Catálogo y autoaprendizaje ---------- */
function catalogo() {
  const mapa = new Map(MERCADONA_DB.map(p => [norm(p.nombre), {
    k: norm(p.nombre), nombre: p.nombre, marca: p.marca, subId: p.subcategoria_id,
    cents: Math.round(p.precio_referencia * 100), unidad: p.unidad, comercio: 'Mercadona', usos: 0
  }]));
  estado.productos.forEach(p => mapa.set(p.k, { ...mapa.get(p.k), ...p }));
  return [...mapa.values()].filter(p => !p.off);
}
function buscarProductos(q, n = 8) {
  const palabras = norm(q).split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  return catalogo()
    .filter(p => { const t = norm(`${p.nombre} ${p.marca}`); return palabras.every(w => t.includes(w)); })
    .sort((a, b) => (b.usos || 0) - (a.usos || 0) || a.nombre.localeCompare(b.nombre))
    .slice(0, n);
}
async function aprender(nombre, subId, cents, comercio) {
  if (!nombre) return;
  const k = norm(nombre), previo = catalogo().find(p => p.k === k);
  await guardar('productos', {
    k, nombre: previo?.nombre || nombre.trim(), marca: previo?.marca || comercio || 'Propio',
    subId: subId || previo?.subId || null, cents, unidad: previo?.unidad || 'ud',
    comercio: comercio || previo?.comercio || '', usos: (previo?.usos || 0) + 1
  });
}

/* ---------- Recurrentes: genera los meses pendientes hasta hoy ---------- */
async function aplicarRecurrentes() {
  const actual = mesDe(hoy());
  for (const r of [...estado.recurrentes]) {
    let ym = sumaMes(r.ultimo, 1), ultimo = r.ultimo;
    while (ym <= actual) {
      const fecha = `${ym}-${String(Math.min(r.dia, diasDelMes(ym))).padStart(2, '0')}`;
      if (fecha > hoy()) break;
      await guardarTx({ ...r.plantilla, id: `${r.id}-${ym}`, fecha, recId: r.id });
      ultimo = ym; ym = sumaMes(ym, 1);
    }
    if (ultimo !== r.ultimo) await guardar('recurrentes', { ...r, ultimo });
  }
}
