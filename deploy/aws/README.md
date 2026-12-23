# Despliegue del simulador MODUVA en un servidor propio

Guía para publicar el simulador en un servidor propio (por ejemplo, una instancia de AWS) con consumo acotado. Es el procedimiento de la Tarea 17 del plan; los números salen de [sizing.md](sizing.md).

## Requisitos del servidor

- Linux x86_64 con Docker Engine y el plugin Compose v2.
- **25 GB libres como mínimo**: la imagen ocupa unos 7 GB y los volúmenes de ESP-IDF, la caché de compilación y los núcleos de Arduino ocupan el resto. Si falta espacio, amplía el volumen EBS antes de empezar.
- CPU y RAM según la clase (ver la tabla de `sizing.md`). El límite real es la CPU: cada ESP32 simulado usa de 0,7 a 0,8 núcleos. Los Arduino Uno se simulan en el navegador del estudiante y no gastan CPU del servidor.
- Un nombre de dominio o subdominio con certificado TLS (ver "Proxy inverso").
- Salida a internet: la primera arrancada descarga los núcleos de Arduino y ESP32, y los ESP32 simulados alcanzan `broker.hivemq.com` (MQTT).

## 1. Obtener la imagen

**Opción A, desde GitHub (recomendada).** El flujo `.github/workflows/imagen.yml` construye la imagen al subir cambios a la rama `moduva` y la publica en `ghcr.io/rolycore/simulador-moduva:moduva`. Si el paquete es privado, entra primero con un token de lectura de paquetes:

```bash
echo "$TOKEN" | docker login ghcr.io -u rolycore --password-stdin
docker pull ghcr.io/rolycore/simulador-moduva:moduva
```

**Opción B, sin registro.** En una máquina con Docker y buena conexión, construye y copia la imagen:

```bash
docker build -f Dockerfile.standalone --build-arg VITE_MODUVA_MODE=true -t simulador-moduva:moduva .
docker save simulador-moduva:moduva | gzip > simulador-moduva.tar.gz
# en el servidor:
gunzip -c simulador-moduva.tar.gz | docker load
```

Con la opción B usa `MODUVA_IMAGE=simulador-moduva:moduva` en el paso 2. La construcción es larga (ESP-IDF): de 30 a 60 minutos.

## 2. Arrancar

Copia la carpeta `deploy/aws/` al servidor y, dentro de ella, fija los valores (todos tienen un valor por defecto en el compose):

```bash
export MODUVA_CPUS=4              # núcleos que puede usar el contenedor
export MODUVA_MEM=6g              # memoria; sin intercambio a disco
export MODUVA_ESP32_MAX=5         # simulaciones ESP32 a la vez (regla de sizing.md)
export MODUVA_FRAME_ANCESTORS="https://makerbulls-5s9l-omega.vercel.app"   # orígenes que incrustan el simulador
docker compose up -d
```

Los valores de ejemplo salen de la tabla de `sizing.md` (4 CPU y 6 GiB soportan 5 estudiantes simulando ESP32 a la vez). `MODUVA_FRAME_ANCESTORS` es una lista de orígenes separada por espacios; solo admite letras, números y `:/.-_*'`.

Espera a que esté sano (la primera vez tarda varios minutos):

```bash
docker compose ps
curl -fsS http://127.0.0.1:3080/health
```

## 3. Calentar la caché de compilación (obligatorio)

La primera compilación ESP32 de un servidor nuevo tarda unos 28 minutos y puede agotar el límite de 600 s de ESP-IDF. **No la debe hacer un estudiante.** Desde el repositorio, con la URL local:

```bash
node scripts/compile-moduva-examples.mjs http://127.0.0.1:3080
```

El script reintenta cuando ESP-IDF agota el tiempo (la caché parcial se conserva) y termina con código 0 cuando los 28 proyectos compilan. Hazlo después de cada actualización de la imagen y antes de la primera clase.

## 4. Proxy inverso con TLS

El contenedor solo escucha en `127.0.0.1:3080`. Publica el simulador con un proxy que termine TLS y reenvíe a ese puerto. Lo imprescindible:

- **WebSocket** en `/api/simulation/ws/` (cabeceras `Upgrade` y `Connection`) con lectura larga: el contenedor ya cierra las sesiones abandonadas a los 30 minutos.
- Pasar `Host`, `X-Forwarded-For` y `X-Forwarded-Proto`.
- **No añadir `X-Frame-Options`** ni sobrescribir `Content-Security-Policy`: la incrustación la decide `MODUVA_FRAME_ANCESTORS`.
- Los límites por IP del contenedor (compilar y conexiones) miran la IP que reciben. Si el proxy no pasa la IP real del cliente en `X-Forwarded-For`, todos los estudiantes cuentan como una sola.

Ejemplo con Caddy (obtiene y renueva el certificado solo):

```
sim.cambridge.edu.pa {
    reverse_proxy 127.0.0.1:3080
}
```

Si ya hay un nginx en el servidor:

```nginx
server {
    listen 443 ssl http2;
    server_name sim.cambridge.edu.pa;
    # ssl_certificate ...; ssl_certificate_key ...;

    location / {
        proxy_pass http://127.0.0.1:3080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;   # map $http_upgrade $connection_upgrade { default upgrade; '' close; }
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 1800s;
        client_max_body_size 2m;
    }
}
```

## 5. Comprobar

Desde cualquier equipo con el repositorio:

```bash
node scripts/check-headers.mjs https://sim.cambridge.edu.pa --origins "https://makerbulls-5s9l-omega.vercel.app"
node scripts/compile-moduva-examples.mjs https://sim.cambridge.edu.pa
```

La primera comprueba la incrustación y los límites; la segunda compila los 28 proyectos.

## Mantenimiento

| Tarea | Cómo |
|---|---|
| Ver consumo | `docker stats --no-stream simulador-moduva` |
| Ver registros | `docker compose logs --tail 200 simulador` |
| Actualizar | `docker compose pull && docker compose up -d`, luego repetir el paso 3 |
| Copia de seguridad | Los datos están en los volúmenes; el estado de los estudiantes no se guarda aquí (se entrega por ZIP en la plataforma) |
| Limpiar espacio | `docker image prune` tras actualizar; **no** borres los volúmenes `ccache`, `build`, `arduino-cores` ni `arduino-libs`: repiten la hora de descargas |

## Si el consumo sube

Bajar los topes no requiere reconstruir la imagen:

1. Reduce las simulaciones ESP32 simultáneas: `MODUVA_ESP32_MAX=3 docker compose up -d`. Los estudiantes que sobran ven "capacidad llena" y reintentan; el servidor no se cae.
2. Reduce el tope de CPU: `MODUVA_CPUS=2 docker compose up -d` (y recalcula `MODUVA_ESP32_MAX` con la regla de `sizing.md`).
3. Si hay clases grandes de Innova, el remedio es un servidor mayor o repartir la clase en dos horarios, no subir el tope en el mismo servidor.

## Control de costo

- En AWS Budgets crea una alerta de gasto mensual y otra de transferencia de datos de salida.
- La transferencia es baja: el Uno corre en el navegador; el ESP32 transmite solo texto del Monitor Serial.
- Durante la primera clase real, registra `docker stats` y contrasta con `sizing.md`.

## Instancia dedicada, encendida solo en clase (c7i.2xlarge)

Plan acordado: una instancia aparte de producción, con 8 vCPU y 16 GiB, para 3 a 5 simulaciones ESP32 a la vez. Se enciende para la clase y se apaga sola. **Nada de esto se ha ejecutado**: crear la instancia, la IP elástica y el rol de IAM necesita aprobación explícita.

### Qué se crea (pendiente de aprobación)

| Recurso | Valor |
|---|---|
| Región | us-east-2 |
| AMI | Ubuntu 24.04 (parámetro público `/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id`) |
| Tipo | c7i.2xlarge |
| Disco | gp3 de 40 GB, cifrado |
| Metadatos | IMDSv2 obligatorio, sin par de llaves |
| Acceso | Solo Session Manager (SSM). Rol con `AmazonSSMManagedInstanceCore`. Sin puerto 22. |
| Security Group | Entrada 80 y 443 desde cualquier IP. Nada más. |
| IP | Una IP elástica nueva (no la de producción) |
| Apagado desde el sistema | `stop` (valor por omisión con EBS): apagar detiene, no elimina |

```sh
# Ejemplo (no ejecutar sin aprobación). Los IDs son marcadores.
aws ec2 run-instances --region us-east-2 --profile claude-deploy \
  --image-id resolve:ssm:/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id \
  --instance-type c7i.2xlarge \
  --block-device-mappings 'DeviceName=/dev/sda1,Ebs={VolumeSize=40,VolumeType=gp3,Encrypted=true,DeleteOnTermination=true}' \
  --metadata-options HttpTokens=required \
  --iam-instance-profile Name=<perfil-ssm> --security-group-ids <sg-simulador> \
  --instance-initiated-shutdown-behavior stop \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=simulador-moduva}]'
```

### Instalación

1. **Imagen privada.** El paquete de GHCR se mantiene privado (los binarios de QEMU llevan licencia y no se redistribuyen). En una sesión interactiva de Session Manager, nunca en `send-command` (SSM guarda el historial de comandos), ejecuta `docker login ghcr.io -u <usuario> --password-stdin`, pega un token con permiso `read:packages` y cierra con Ctrl+D. Después de instalar, revoca ese token o déjalo con vencimiento corto.
2. **DNS.** Crea el registro **A** `sim` en la zona `cambridge.edu.pa` → `13.185.237.91` (IP elástica de la instancia `simulador-moduva`, `i-0649f6c5e35e039ba`). Verifica con `nslookup sim.cambridge.edu.pa`.
3. **Instalar** (como root, por Session Manager):
   ```sh
   curl -fsSL https://raw.githubusercontent.com/rolycore/simulador-moduva/moduva/deploy/aws/instalar-instancia.sh -o instalar.sh
   DOMINIO=sim.cambridge.edu.pa CORREO_CERTBOT=<correo> bash instalar.sh
   ```
   El script instala Docker, Nginx y Certbot, deja los archivos en `/opt/moduva`, levanta el contenedor con `c7i-2xlarge.env` (`MODUVA_ESP32_MAX=5`, 7 vCPU, 12 GiB), pide el certificado y activa el apagado automático.
4. **Calentar la caché** de ESP32 (paso 3 de arriba) antes de la primera clase. Es la parte más lenta: se paga cómputo mientras dura, una sola vez.
5. **Ajustar** `MODUVA_FRAME_ANCESTORS` en `/opt/moduva/.env` al origen definitivo de MODUVA y repetir `docker compose up -d`.

### Encender y apagar

```sh
aws ec2 start-instances --instance-ids <id> --region us-east-2 --profile claude-deploy   # antes de la clase (~2 min)
aws ec2 stop-instances  --instance-ids <id> --region us-east-2 --profile claude-deploy   # al terminar, si no quieres esperar
```

El estado `stopped` conserva el disco y la IP, así que `sim.` sigue apuntando al mismo sitio.

### Apagado automático

`apagado-automatico.sh` corre cada 5 minutos (`moduva-apagado.timer`) y apaga la instancia con `shutdown -h +1` cuando:

- pasan **30 minutos sin conexiones** al 443 después de haber habido clase (`MODUVA_IDLE_MIN`);
- **nadie entra en 45 minutos** tras encender (`MODUVA_GRACE_MIN`), por si se encendió sin necesidad;
- cumple **6 horas encendida** aunque haya conexiones (`MODUVA_MAX_HOURS`), por si se olvidó una pestaña abierta.

Para cambiar los umbrales crea `/etc/moduva-apagado.env` con esas variables. Para probar sin apagar: `MODUVA_DRY_RUN=1 /opt/moduva/apagado-automatico.sh` y mira `journalctl -t moduva-apagado`. La lógica de decisión tiene prueba en `scripts/test-apagado.sh`.

### Costo aproximado

Precios **no verificados** (la cuenta no puede consultar la API de precios): comprueba en la calculadora de AWS antes de aprobar.

| Concepto | USD al mes |
|---|---|
| Disco gp3 de 40 GB (encendida o apagada) | ~3,20 |
| IP elástica (encendida o apagada) | ~3,65 |
| Cómputo c7i.2xlarge (~0,36 USD/h) × horas de clase | 16 h → ~5,70 |
| **Total nuevo** | **~12,60 con 16 h** |

El servidor de producción actual ya usa ~28 de los 30 USD del presupuesto, así que este plan **supera el presupuesto actual** y requiere subirlo (~45 USD) o reducir horas.
