# Simulador MODUVA (fork de Velxio)

Este repositorio es un fork de [Velxio](https://github.com/davidmonterocrespo24/velxio) (licencia AGPLv3) adaptado a la plataforma educativa MODUVA. Toda modificación se publica bajo la misma licencia. El código fuente de este fork debe ser accesible desde la interfaz del simulador (enlace "Código fuente").

## Qué cambia respecto al original

El "modo MODUVA" se activa al compilar con `VITE_MODUVA_MODE=true`. En ese modo:

- La paleta se limita a las piezas del kit de MODUVA y a las placas Arduino Uno R3 y ESP32.
- La interfaz arranca en español, sin noticias, sin analítica y sin enlaces comerciales.
- Se incluyen los proyectos de partida de las lecciones (`moduva-mNN-lNN`: módulo y lección, iguales en las rutas MCO y MIN; los proyectos sin lección conservan `moduva-mco-NN-lNN` o `moduva-min-NN-lNN`).
- El simulador puede incrustarse en MODUVA mediante `Content-Security-Policy: frame-ancestors`.

## Dónde viven los cambios propios

Para que las actualizaciones del original no generen conflictos, los cambios se concentran en:

- `frontend/src/moduva/`: configuración del modo MODUVA, lista de piezas del kit, ejemplos de las lecciones y marca.
- `frontend/src/__tests__/moduva-*.test.ts*`: pruebas de lo anterior.
- `docker/` (nginx, entrypoint) y `deploy/`: incrustación, límites de consumo y despliegue en AWS.
- `scripts/` con prefijo o carpeta propia: medición de capacidad, validación de cabeceras y compilación de ejemplos.
- `docs/moduva/`: tabla de piezas del kit y claves para docentes.

Regla: en archivos del original solo se hacen ediciones mínimas de una línea (por ejemplo registrar `moduvaExamples` en `frontend/src/data/examples.ts` o filtrar la paleta en `ComponentPickerModal.tsx`). Cada una de esas ediciones se anota aquí:

| Archivo del original | Edición |
|---|---|
| `frontend/src/components/ComponentPickerModal.tsx` | Cinco líneas: importar `MODUVA_MODE`, `limitToKit` e `isKitBoard`; filtrar piezas y placas, y ocultar los anuncios de pago cuando el modo MODUVA está activo. |
| `frontend/src/components/layout/AppHeader.tsx` | Con modo MODUVA: muestra `Branding` en lugar de "Velxio" y oculta GitHub, Discord, selector de idioma y el botón Compartir. |
| `frontend/src/i18n/LocaleSync.tsx` | Con modo MODUVA: lleva las rutas sin prefijo de idioma a `/es/...` (no se cambió `DEFAULT_LOCALE`, que Velxio usa como inglés sin prefijo). |
| `frontend/src/components/editor/EditorMenuBar.tsx` | Con modo MODUVA: el menú Ayuda solo trae Ejemplos y Código fuente. |
| `frontend/src/utils/wokwiZip.ts` | El texto de `wokwi-project.txt` del ZIP exportado sale de `exportReadme()` (sin mención a velxio.dev en modo MODUVA). |
| `frontend/src/data/examples.ts` | Dos líneas: importar `moduvaExamples` y esparcirlo en `exampleProjects`, para que los proyectos MODUVA salgan en `/example/:id`. |
| `Dockerfile.standalone` | Copia `docker/nginx.conf` como plantilla (`/etc/nginx/moduva-default.conf.template`) y compila el frontend con `VITE_MODUVA_MODE=true` por defecto. |
| `docker/nginx.conf` | Limita compilaciones (60/min por IP, ráfaga 30, solo `/api/compile/start`) y conexiones WebSocket, topa el cuerpo a 2 MB y cambia `X-Frame-Options` por `frame-ancestors` con el marcador `__MODUVA_FRAME_ANCESTORS__`. |
| `docker/entrypoint.sh` | Antes de arrancar nginx valida `MODUVA_FRAME_ANCESTORS` (lista de caracteres permitidos), genera `default.conf` desde la plantilla con `sed` y ejecuta `nginx -t`. |
| `.github/workflows/docker-publish.yml` (original) | No se usa en este fork: la imagen la publica `.github/workflows/imagen.yml` en `ghcr.io/<propietario>/simulador-moduva`. |

## Remotos y ramas

- `upstream`: repositorio original de Velxio.
- `origin`: este fork público (se añade cuando se publica).
- Rama de trabajo: `moduva`.

## Cómo actualizar con el original

```bash
git fetch upstream
git switch moduva
git merge upstream/master
cd frontend && npx vitest run     # compara con la línea base de abajo
node ../scripts/compile-moduva-examples.mjs http://127.0.0.1:<puerto>   # los 28 ejemplos deben compilar
```

Si el merge genera conflictos, casi siempre estarán en las ediciones de una línea de la tabla anterior: resolverlos conservando ambos lados.

## Línea base de pruebas

Medida en Windows antes de cualquier cambio MODUVA (commit `105e718` del original, 2026-12-22), con `cd frontend && npx vitest run`:

- 679 archivos: 626 pasan, 27 fallan y 12 se omiten.
- 8776 pruebas: 8572 pasan, 86 fallan y 62 se omiten.
- Los archivos que ya fallaban (27 según vitest; la lista incluye uno más con error de carga) están en [docs/moduva/baseline-fallos.txt](docs/moduva/baseline-fallos.txt) (pruebas de ngspice/WASM, binarios nativos y `spawn` en Windows). Un cambio MODUVA no debe añadir archivos a esa lista.
- El número de archivos que fallan depende de la carga de la máquina: una segunda corrida completa dio 15 archivos fallidos (las pruebas lentas de ngspice agotan el tiempo cuando hay otra carga). Antes de dar por rota una prueba, ejecutarla sola con `npx vitest run <archivo>`.
- Aviso: vitest reescribe `frontend/src/__tests__/__snapshots__/examples-netlist-snapshot.test.ts.snap` al ejecutarse. Hacer `git checkout` de ese archivo después de cada corrida completa.

## Instalación local

El original no versiona `package-lock.json` a propósito (fija binarios nativos por plataforma). Instalar con npm 11 desde Windows, no desde WSL ni contenedor:

```bash
cd frontend
npx --yes npm@11.21.1 install
```

(`npm 10.9.9` falla con `Cannot read properties of null (reading 'edgesOut')` al resolver los peers de `vitest`.)

## Llamadas a velxio.dev revisadas (Tarea 4)

- **Analítica (Google Analytics):** `frontend/index.html` solo carga el script si el dominio es `velxio.dev`, `www.velxio.dev` o `tauri.localhost`. En cualquier otro dominio no envía nada. No requiere cambios.
- **Noticias del servidor:** se apagan con `VELXIO_NEWS=off` (variable de entorno del contenedor).
- **Anuncios del selector de piezas** que mandan a velxio.dev: ocultos en modo MODUVA (Tarea 3).
- **Aplicación de escritorio** (`frontend/src/desktop/`): no entra en la compilación web.
- **Metadatos SEO** (`DOMAIN = 'https://velxio.dev'` en `useSEO.ts`, `ExampleEditorPage.tsx`, etc.): son texto del `<head>` (canónicos), no hacen peticiones. Se dejan igual.
