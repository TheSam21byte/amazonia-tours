# Amazonía Tours React 2.0
Proyecto académico ficticio. React 19 + Vite 6 + Node.js, SSR (HTML inicial generado por React) y persistencia JSON local. No requiere base de datos externa.

## Ejecutar en Windows / VS Code
1. Instala Node.js 22 LTS o superior compatible. Descomprime y abre la carpeta que contiene package.json.
2. En terminal: `npm install`.
3. Opcional, recomendado: `npm run photos` descarga las fotografías reales de Wikimedia Commons a public/photos. Si falla, el navegador usa sus URLs remotas; si estas también fallan, utiliza ilustraciones locales de respaldo. Puedes descargar las imágenes manualmente desde los enlaces en src/photos.js y guardarlas con los nombres indicados. Si solo necesitas cambiar las fotos, edita ese archivo.
4. Ejecuta `npm run dev` y abre http://localhost:5173. Ctrl+C para detener.
5. Para compilación: `npm run build` y `npm start`. Si descargaste fotos después de compilar, recompila.
6. `npm test` ejecuta pruebas unitarias de lógica SEO.

## Demostración
- /admin/seo: elegir /paquetes/lago-sandoval, cargar versión deficiente, guardar.
- /admin/auditoria: ejecutar auditoría de la misma ruta y registrar 63/100 esperado.
- Regresar al editor, restaurar optimizada, guardar y volver a auditar: 100/100 esperado.
- Ver código fuente de la página pública (Ctrl+U), title, description y robots. El HTML inicial se renderiza con React en servidor; no depende de ejecutar JavaScript para mostrar contenido.
- /sitemap.xml excluye páginas no indexables. /robots.txt y canonical usan localhost por defecto; SITE_URL permite fijar el origen.
- /admin/palabras-clave, /admin/metricas, /admin/reservas complementan la presentación. Métricas de búsqueda simuladas. No garantizan ranking.

## Estructura
- src/App.jsx: enrutado de páginas.
- src/pages.jsx y src/ui.jsx: sitio público.
- src/admin.jsx: laboratorio SEO.
- src/catalog.js: catálogo, precios e itinerarios.
- src/photos.js: fotografías, créditos y licencias.
- src/seo.js: rutas, metadatos y datos estructurados.
- src/head.js: etiquetas del HTML inicial.
- src/entry-client.jsx y entry-server.jsx: hidratación y SSR.
- public/style.css: estilos responsive y animaciones.
- server.mjs: servidor Vite SSR y API.
- server/store.mjs: persistencia data/state.json, con escrituras en cola.
- server/audit.mjs: 8 comprobaciones de la nota y recomendaciones avanzadas.

La nota de la demostración sigue siendo 63/100 (versión deficiente) y 100/100 (optimizada). El panel de auditoría muestra además título, descripción, H1 único, Open Graph, JSON-LD y palabra clave en el título. Esas recomendaciones no modifican la nota.

## Limitaciones
Las fotografías vienen de Wikimedia Commons. `npm run photos` las guarda en public/photos; si falta alguna, la página usa la URL remota y, si también falla, una ilustración local. Los créditos y licencias están en el pie. El proyecto se escucha solo en localhost; no tiene autenticación, pagos, CRUD de catálogo ni integración real con Search Console. No publicarlo sin proteger la administración y las APIs. Usar datos ficticios en reservas. Para restaurar datos, detener el servidor y borrar data/state.json.
