# Difunde CDLM 💜

Aplicación web progresiva de una sola página (SPA) construida con **EmberJS (Octane)** para las integrantes del **Colectivo Casa de la Mujer**. Permite crear banners y flyers a partir de un asistente guiado de 4 pasos y compartirlos directamente desde el celular sin requerir servidor ni base de datos externa.

## Arquitectura por capas

1. **Presentación (`app/templates/`, `app/components/`, `app/styles/app.css`)**:
   - Componentes Glimmer (`.gjs`) y estilos con paleta de colores a partir del morado (`--morado-950` a `--morado-50`, amatista, ciruela y lavanda).
2. **Navegación y control (`app/router.js`, `app/routes/`)**:
   - Rutas anidadas del asistente (`/nuevo/tipo`, `/nuevo/datos`, `/nuevo/plantilla`, `/nuevo/vista-previa`), inicio con historial (`/`) y vista de recompartir (`/compartir/:id`) con guardas de ruta (`beforeModel()`).
   - Se usa enrutamiento por _hash_ (`/#/nuevo/tipo`) porque GitHub Pages no tiene "fallback" de SPA: así recargar o abrir un enlace directo nunca da 404.
3. **Servicios de dominio (`app/services/`)**:
   - `wizard.js`: Estado `@tracked` del borrador, validación por campo y por paso (`esValidoPaso(n)`), `reiniciar()` y `cargar(diseno)`.
   - `renderer.js`: Dibujo declarativo en `Canvas API` (`1080 × 1350`), ajuste automático de renglones y tamaño de fuente con `ctx.measureText()`, exportación a `Blob` PNG y generación de miniaturas JPEG de `240 px`.
   - `share.js`: Integración con `Web Share API` (`navigator.canShare` / `navigator.share`), manejo de `AbortError` como cancelación normal y respaldo de descarga directa (`<a download>`).
   - `storage.js`: Persistencia en `localStorage` bajo la clave `difunde:historial` (máximo 50 diseños), manejo de JSON corrupto y recuperación ante `QuotaExceededError`. `guardar()` devuelve `null` si el navegador no permite escribir.
   - `historial.js`: Guarda cada flyer en el historial (datos + miniatura JPEG). Se ejecuta automáticamente al llegar a la vista previa y también al compartir o descargar; reeditar un flyer actualiza la misma entrada en lugar de duplicarla.
4. **Datos declarativos (`app/data/plantillas.js`)**:
   - Seis plantillas en tres disposiciones (`conferencia`, `megafono`, `celebracion`), dibujadas por los módulos de `app/disenos/`.

## Comandos principales

```bash
# Iniciar servidor de desarrollo
npm start

# Compilar versión estática de producción en dist/
npm run build

# Ejecutar pruebas automatizadas
npm test
```

## Historial de flyers

Cada flyer queda guardado automáticamente al llegar a la **vista previa** y se puede abrir desde la página de inicio para volver a compartirlo, descargarlo en PNG o editarlo.

El historial se guarda en el **navegador de cada persona** (`localStorage`), porque GitHub Pages solo sirve archivos estáticos y no tiene base de datos. Por eso:

- Sigue disponible mientras el sitio esté publicado y se use el mismo navegador y dispositivo.
- No se comparte entre dispositivos ni entre personas.
- Se pierde si la persona borra los datos del sitio o usa navegación privada.

## Despliegue en GitHub Pages

1. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Cada `push` a `main` ejecuta `.github/workflows/deploy.yml`, que corre las pruebas, compila con `npm run build` y publica `dist/`.
3. El sitio queda en `https://<usuario-u-organización>.github.io/<repositorio>/`.

La app usa rutas relativas (`base: './'` en `vite.config.mjs`), así que funciona igual en cualquier subruta o dominio propio. Si usas un dominio propio, configúralo en _Settings → Pages_ (no hace falta un archivo `CNAME`).
