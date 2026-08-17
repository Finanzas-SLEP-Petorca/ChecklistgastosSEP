# Verificación de Rendición SEP 2026 · SLEP Petorca

Formulario de verificación de expedientes de gasto con cargo a la Subvención
Escolar Preferencial, construido sobre el **Manual de Cuentas para la
Rendición de Recursos Destinados a Educación 2026** de la Superintendencia de
Educación y la programación 2026 del SLEP Petorca ($858.145.674 en 14 glosas
sobre 68 establecimientos).

Página única (`index.html`, sin dependencias externas), pensada para
publicarse con GitHub Pages.

## Qué incluye

Un expediente a la vez:

- **Identificación del expediente**: establecimiento (RBD), N.º de Orden de
  Compra, acción PME 2026, documento tributario, proveedor y monto.
- **Glosa de gasto e imputación**: al elegir la glosa de la programación 2026
  se cargan automáticamente la cuenta de rendición, cuentas complementarias,
  libro de rendición, monto programado, documentos tributarios habilitados,
  condición de pertinencia SEP y ejemplos de imputación, cuando corresponde.
- **Checklist en tres bloques**: cadena del gasto (común a toda glosa),
  requisitos de pertinencia SEP (apartado 5.1 del Manual) y respaldo
  específico de la cuenta elegida, cada ítem marcable como Verificado / No
  aplica, con observación libre y barra de avance.
- **Alertas y restricciones** propias de la glosa seleccionada.
- **Identificación de quien verifica** y generación de un certificado de una
  página lista para imprimir o guardar como PDF, además de descarga del
  registro completo en CSV.

El avance se guarda automáticamente en el navegador de quien lo usa.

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

- Esta herramienta es de apoyo interno; no reemplaza el Manual de Cuentas ni
  los dictámenes de la Superintendencia de Educación, que son la fuente
  normativa aplicable.
- Los datos del expediente en curso se guardan solo en el navegador de quien
  lo usa. Use "Descargar registro (CSV)" o "Generar PDF" para conservar cada
  expediente verificado.
