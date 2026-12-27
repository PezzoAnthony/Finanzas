/* Arranque. */
'use strict';
(async () => {
  try {
    await abrirDB();
    await cargarEstado();
    aplicarTema();
    await aplicarRecurrentes();
    pintar();
    navigator.storage?.persist?.();
  } catch (e) {
    console.error(e);
    $('#vista').innerHTML = '<p class="vacio">No se pudo abrir la base de datos. Cierra la navegación privada y vuelve a abrir la app.</p>';
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
})();
/* Al volver a la app: aplica recurrentes pendientes */
document.addEventListener('visibilitychange', async () => {
  if (!document.hidden && idb) { await aplicarRecurrentes(); if (estado.vista === 'inicio') pintar(); }
});
