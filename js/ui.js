/* Componentes comunes: avisos, hoja modal, filas y delegación de eventos. */
'use strict';
const VISTAS = {};
const ACCIONES = {};
let temporizador;
function avisar(msg) {
  const el = $('#aviso');
  el.textContent = msg; el.classList.add('visible');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => el.classList.remove('visible'), 2600);
}
function hoja(titulo, html) {
  $('#hoja-titulo').textContent = titulo;
  $('#hoja-cuerpo').innerHTML = html;
  $('#hoja').hidden = false;
}
const cerrarHoja = () => { $('#hoja').hidden = true; $('#hoja-cuerpo').innerHTML = ''; };
function pintar() {
  VISTAS[estado.vista]($('#vista'));
  $$('.tab').forEach(b => b.classList.toggle('activa', b.dataset.v === estado.vista));
}
function ir(vista) { estado.vista = vista; cerrarHoja(); pintar(); $('#vista').scrollTop = 0; }
ACCIONES.ir = el => ir(el.dataset.v);
ACCIONES.cerrar = () => cerrarHoja();

function filaTx(t) {
  const e = etiqueta(t), titulo = t.producto || (t.subId ? e.sub : e.cat);
  return `<button class="fila" data-a="editarTx" data-id="${esc(t.id)}">
    <span class="ico">${e.icono}</span>
    <span class="txt"><b>${esc(titulo)}</b><small>${fechaCorta(t.fecha)} · ${esc(t.comercio || (t.subId ? e.sub : e.cat))}${t.recId ? ' · ↻' : ''}</small></span>
    <span class="imp ${t.tipo}">${t.tipo === 'ingreso' ? '+' : '−'}${fmt(t.cents)}</span></button>`;
}
const barra = (ratio, color) => `<div class="barra"><i style="width:${Math.min(100, ratio * 100)}%;background:${color}"></i></div>`;
const selectorMes = () => `<div class="mes">
  <button data-a="mes" data-d="-1" aria-label="Mes anterior">‹</button>
  <strong>${nombreMes(estado.mes)}</strong>
  <button data-a="mes" data-d="1" aria-label="Mes siguiente" ${estado.mes >= mesDe(hoy()) ? 'disabled' : ''}>›</button></div>`;
ACCIONES.mes = el => { estado.mes = sumaMes(estado.mes, Number(el.dataset.d)); pintar(); };

const campo = (nombre, label, valor = '', tipo = 'text', extra = '') =>
  `<label class="campo"><span>${label}</span><input name="${nombre}" type="${tipo}" value="${esc(valor)}" ${tipo === 'text' ? 'autocomplete="off"' : ''} ${extra}></label>`;
const lista = (nombre, label, opciones, valor) =>
  `<label class="campo"><span>${label}</span><select name="${nombre}">${opciones.map(o => {
    const [v, t] = Array.isArray(o) ? o : [o, o];
    return `<option value="${esc(v)}" ${v === valor ? 'selected' : ''}>${esc(t)}</option>`;
  }).join('')}</select></label>`;
const datos = form => Object.fromEntries(new FormData(form));

/* data-a = acción al tocar; data-s = acción al enviar un formulario; data-i = al escribir; data-c = al cambiar */
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el) ACCIONES[el.dataset.a](el, e); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.dataset.s) ACCIONES[f.dataset.s](f, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el) ACCIONES[el.dataset.i](el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el) ACCIONES[el.dataset.c](el, e); });
