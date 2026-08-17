# Verificación de Rendición SEP 2026 · SLEP Petorca

Panel web para verificar expedientes de gasto con cargo a la Subvención Escolar
Preferencial, construido sobre el **Manual de Cuentas para la Rendición de
Recursos Destinados a Educación 2026** de la Superintendencia de Educación y la
programación 2026 del SLEP Petorca ($858.145.674 en 14 glosas sobre 68
establecimientos).

Sitio estático (HTML/CSS/JS sin dependencias de build), pensado para publicarse
con GitHub Pages.

## Qué incluye

- **Panel general**: totales de la programación, tabla resumen de imputación
  por glosa y puntos críticos de control.
- **Fichas por glosa**: alcance de cada cuenta, condición de pertinencia SEP,
  respaldo documental específico y alertas/restricciones, para las 14 fichas.
- **Mis expedientes**: herramienta para crear una ficha de expediente por cada
  gasto, generar automáticamente su checklist (cadena del gasto + pertinencia
  SEP + respaldo específico de la cuenta elegida) y marcar el avance. Se
  guarda en el navegador (`localStorage`); incluye exportar/importar copia en
  JSON e impresión del expediente.
- **Normativa**: nomenclatura de documentos tributarios habilitados,
  dictámenes de la Superintendencia aplicables y marco normativo.

## Estructura

```
index.html            estructura y las cuatro vistas del panel
assets/data.js         contenido transcrito del Manual de Cuentas 2026
assets/app.js           lógica de la aplicación (sin dependencias externas)
assets/styles.css       sistema de diseño (tema claro/oscuro)
.github/workflows/deploy-pages.yml   publica el sitio en GitHub Pages
```

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` publica el sitio en cada
push a `main` usando GitHub Actions. Para activarlo la primera vez:

1. Fusionar esta rama en `main`.
2. En el repositorio, ir a **Settings → Pages** y elegir **Source: GitHub
   Actions** (solo se hace una vez).
3. El workflow "Deploy GitHub Pages" se ejecutará automáticamente y publicará
   el sitio en `https://<organización>.github.io/ChecklistgastosSEP/`.

También puede ejecutarse manualmente desde la pestaña **Actions** con
"Run workflow".

## Notas

- Este panel es una herramienta interna de apoyo; no reemplaza el Manual de
  Cuentas ni los dictámenes de la Superintendencia de Educación, que son la
  fuente normativa aplicable.
- Los expedientes se guardan solo en el navegador de cada usuario. Use
  "Exportar copia (JSON)" para respaldar o trasladar la información a otro
  equipo.
