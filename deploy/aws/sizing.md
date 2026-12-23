# Dimensionamiento del servidor del simulador

Mediciones del 2026-12-22 con `scripts/measure-capacity.mjs`, sobre la imagen oficial `ghcr.io/davidmonterocrespo24/velxio:master` (commit `105e718`), en un contenedor con `--cpus=4 --memory=3g --memory-swap=3g` dentro de Docker Desktop en Windows (VM de 8 CPU y 3,6 GB de RAM), con `VELXIO_NEWS=off`. Los números son un punto de partida: repetirlos en el servidor real antes de fijar el tamaño final.

## Compilación

| Caso | Tiempo |
|---|---|
| Arduino Uno, primera vez | 8,8 s |
| Arduino Uno, mismo sketch otra vez | 1,2 s |
| ESP32, **primera vez en un entorno nuevo** | unos 28 min en tres intentos (726 s y 565 s agotaron el límite de 600 s de ESP-IDF; el tercero tardó 374 s) |
| ESP32, mismo sketch otra vez | 1,5 s |
| ESP32 con WiFi y `HTTPClient`, sketch nuevo | 42 s |
| ESP32 con MQTT (`PubSubClient`), sketch nuevo, incluye instalar la librería | 152 s |
| ESP32, sketch ya compilado antes | 1,7 s |

Conclusiones:

- La primera compilación ESP32 de un servidor nuevo es la operación más cara y **no debe hacerla un estudiante**. Después del despliegue hay que precalentar la caché ejecutando `scripts/compile-moduva-examples.mjs` (Tarea 5) hasta que los 28 ejemplos compilen, repitiendo si algún intento agota los 600 s (la compilación parcial se conserva).
- Los volúmenes `/var/cache/ccache`, `/var/lib/velxio-build`, `/root/.arduino15` y `/root/Arduino` deben ser persistentes. Sin ellos, cada reinicio del contenedor repite la hora de descargas y compilación.
- Las librerías no vienen en la imagen. `PubSubClient` y otras se instalan con `POST /api/libraries/install` (`{"name": "..."}`) o desde el editor. Los ejemplos de MQTT declaran `libraries: ['PubSubClient']`.

## Simulación ESP32

| Simulaciones simultáneas | RAM del contenedor | CPU media | CPU por simulación | RAM por simulación |
|---|---|---|---|---|
| 0 (reposo) | 900 MiB | 0,3 % | | |
| 1 | 900 MiB | 23 % | 0,2 núcleos | ~0 (dentro del reposo) |
| 3 | 1394 MiB | 247 % | 0,8 núcleos | 165 MiB |
| 6 | 1583 MiB | 423 % (tope de 4 CPU) | 0,7 núcleos | 112 MiB |

- **El límite real es la CPU, no la memoria.** Cada ESP32 emulado usa de 0,7 a 0,8 núcleos de forma sostenida; con 6 simulaciones el contenedor llegó al tope de 4 CPU y siguió respondiendo sin errores, pero más lento.
- Al cerrar los WebSockets, CPU y RAM vuelven al reposo en 6 a 7 s. No hace falta un temporizador de inactividad para los cierres normales; el `proxy_read_timeout` de nginx solo cubre las conexiones que quedan abiertas sin cierre limpio (Tarea 10).
- El WiFi emulado funciona: HTTP respondió `200` a los 22 s de arrancar la simulación y MQTT conectó con `broker.hivemq.com` a los 16 s.
- Los Arduino Uno se simulan en el navegador del estudiante: no consumen CPU del servidor, solo compilan.

## Regla para fijar los límites

Con `cpus` y `memoria_GiB` del contenedor:

```
VELXIO_ESP32_QEMU_MAX_INSTANCES = min( floor(cpus / 0.8), floor((memoria_GiB − 1.2) / 0.2) )
```

Reserva al menos 1 CPU para el compilador. Valores resultantes:

| `cpus` | `memoria` | `VELXIO_ESP32_QEMU_MAX_INSTANCES` | Clase que soporta (todos simulando ESP32 a la vez) |
|---|---|---|---|
| 2 | 4 GiB | 2 | 2 estudiantes |
| 4 | 6 GiB | 5 | 5 estudiantes |
| 8 | 8 GiB | 10 | 10 estudiantes |
| 16 | 16 GiB | 20 | 20 estudiantes |

Los estudiantes que superen el tope reciben un mensaje de capacidad llena y reintentan; no se cae el servidor. Una clase de Innova de más de ese número de alumnos que simulen a la vez exige un servidor mayor, o repartir la práctica por turnos.

## Pendiente de confirmar

- Cuántos estudiantes de Innova simulan ESP32 al mismo tiempo en una clase típica (dato del usuario).
- CPU, RAM y disco libres del servidor AWS.
- El `docker stats` de una clase real durante el piloto (Tarea 17), para ajustar `cpus` y el tope.
