# Finanzas 50/30/20 (PWA)

## Estructura
    index.html
    manifest.json
    sw.js
    README.md
    css/styles.css
    js/categorias.js      árbol 50/30/20 (100 subcategorías + ingresos)
    js/mercadona_db.js    catálogo inicial (precios orientativos)
    js/core.js            utilidades, IndexedDB, lógica de datos
    js/ui.js              componentes comunes
    js/inicio.js  js/registrar.js  js/analitica.js  js/patrimonio.js  js/metas.js  js/ajustes.js
    js/app.js             arranque
    icons/icon-180.png  icon-192.png  icon-512.png

## Publicar y probar (5 pasos)
1. En github.com crea un repositorio nuevo, por ejemplo `finanzas` (público si tu cuenta es gratuita).
2. Descomprime el zip en el ordenador y, en el repositorio, usa "Add file > Upload files": arrastra el CONTENIDO de la carpeta `finanzas` (index.html debe quedar en la raíz). Pulsa "Commit changes".
3. Ve a Settings > Pages. En Source elige "Deploy from a branch", rama `main`, carpeta `/ (root)` y guarda. Espera un par de minutos.
4. En el iPhone abre `https://TU_USUARIO.github.io/finanzas/` en Safari, con conexión. Toca Compartir > "Añadir a pantalla de inicio".
5. Abre la app desde el icono (no desde Safari: guardan datos por separado). Importa ahí tu historial desde Ajustes, comprueba los gráficos y prueba en modo avión.

NO subas `historial_excel.json` ni tus copias .json o .csv al repositorio: son datos personales y el repositorio es público.

## Actualizar la app
Si cambias un archivo, sube también `sw.js` con la VERSION aumentada (finanzas-v2, v3…) y abre la app dos veces.
