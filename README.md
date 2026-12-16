# RouletteConverter by InstantKarma

Conversor de documentos e imágenes que funciona por completo en el navegador: los archivos nunca se suben a un servidor. Está publicado en Vercel como sitio estático, sin proceso de compilación.

## Estructura

```
index.html               Página, textos de ayuda y textos legales
css/styles.css           Estilos
js/app.js                Estado, rueda de formatos, carga de archivos y botones
js/converters.js         Lógica de conversión
sw.js                    Service worker (uso sin conexión)
manifest.webmanifest     Datos para instalar la app (PWA)
icons/                   Iconos de la PWA e imagen para redes sociales
vercel.json              Cabeceras de seguridad y de caché
vendor/                  Librerías de terceros (no editar)
docs/                    Material que no se publica en el sitio
```

## PWA y uso sin conexión

`sw.js` guarda la app y sus librerías en caché la primera vez que se abre. Las librerías de `vendor/` e `icons/` salen de la caché primero; el resto (HTML, CSS, JS) intenta la red primero y usa la caché si no hay conexión. **Si cambias algo en `vendor/` o `icons/`, o añades un archivo que deba funcionar sin conexión, sube el número de `CACHE` en `sw.js` y añade el archivo a `SHELL`.**

## Seguridad

`vercel.json` define una política de seguridad de contenido (CSP) estricta: solo se ejecutan scripts de este mismo sitio y no se permiten conexiones ni imágenes externas. `'wasm-unsafe-eval'` está permitido únicamente para que el motor de OCR (WebAssembly) pueda iniciarse. Eso respalda la promesa de que los archivos nunca salen del navegador. Si añades una librería o un recurso externo, la CSP lo bloqueará hasta que la actualices.

`converters.js` debe cargarse antes que `app.js`. Comparten variables globales, por eso `index.html` los incluye como scripts normales y no como módulos.

## Probar en local

Sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
npx serve .
```

## Librerías incluidas

| Librería | Versión | Licencia | Uso |
|---|---|---|---|
| mammoth | 1.6.0 | BSD-2-Clause | Leer DOCX |
| docx-preview | 0.3.3 | Apache-2.0 | Renderizar DOCX para pasarlo a PDF |
| pdf.js | 3.11.174 | Apache-2.0 | Leer PDF |
| jsPDF | 2.5.1 | MIT | Generar PDF |
| html2canvas | 1.4.1 | MIT | Capturar páginas para el PDF |
| JSZip | 3.10.1 | MIT o GPL-3.0 | Generar DOCX y ZIP |
| pdf-lib | 1.17.1 | MIT | Unir, dividir y extraer páginas de PDF |
| tesseract.js | 7.0.0 | Apache-2.0 | OCR (`vendor/tesseract/`) |
| tesseract.js-core | 7.0.0 | Apache-2.0 | Motor de OCR en WASM. Tres variantes (`lstm`, `simd-lstm`, `relaxedsimd-lstm`); el worker elige según el navegador |
| @tesseract.js-data/spa, eng | 1.0.0 | MIT | Idiomas del OCR, modelo `4.0.0_best_int` (`vendor/tesseract/lang/`) |

### OCR

El OCR carga todo desde `vendor/tesseract/` (`workerPath`, `corePath` y `langPath` apuntan ahí en `ocrWorker()`), así que no se descarga nada de un CDN. **`tesseract.js` y `tesseract.js-core` deben ir en la misma versión mayor**: la 7.x del worker pide variantes del motor que no existen en la 6.x. Pesa unos 17 MB y no se precarga en el service worker; se guarda en caché la primera vez que se usa. Para añadir otro idioma, copia su `.traineddata.gz` a `vendor/tesseract/lang/` y agrégalo en `createWorker`.
