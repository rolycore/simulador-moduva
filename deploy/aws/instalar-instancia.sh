#!/usr/bin/env bash
# Instala el simulador MODUVA en una instancia Ubuntu 24.04 dedicada.
# Se ejecuta como root, por SSM (AWS-RunShellScript) o desde una sesión del Session Manager.
#
#   DOMINIO=sim.ejemplo.com CORREO_CERTBOT=alguien@ejemplo.com bash instalar-instancia.sh
#
# Antes: el registro DNS A de DOMINIO debe apuntar a la IP elástica de la
# instancia y los puertos 80 y 443 deben estar abiertos (Certbot valida por HTTP).
# No usa ni guarda contraseñas ni tokens. La imagen es privada: el inicio de
# sesión en GHCR se hace aparte (README, paso 1) y este script se detiene si falta.
set -euo pipefail

: "${DOMINIO:?Falta DOMINIO (por ejemplo sim.ejemplo.com)}"
: "${CORREO_CERTBOT:?Falta CORREO_CERTBOT (avisos de vencimiento del certificado)}"
RAMA="${RAMA:-moduva}"
RAW="https://raw.githubusercontent.com/rolycore/simulador-moduva/${RAMA}/deploy/aws"
DESTINO=/opt/moduva

[ "$(id -u)" -eq 0 ] || { echo "Ejecútalo como root." >&2; exit 1; }
. /etc/os-release
[ "$VERSION_ID" = "24.04" ] || echo "Aviso: probado en Ubuntu 24.04, esta es $VERSION_ID."

echo "== 1/6 Paquetes"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y docker.io docker-compose-v2 nginx certbot python3-certbot-nginx curl
systemctl enable --now docker

echo "== 2/6 Archivos de despliegue en $DESTINO"
mkdir -p "$DESTINO"
for archivo in docker-compose.yml apagado-automatico.sh; do
  curl -fsSL "$RAW/$archivo" -o "$DESTINO/$archivo"
done
curl -fsSL "$RAW/c7i-2xlarge.env" -o "$DESTINO/.env.nuevo"
# No se pisa un .env que ya se ajustó a mano.
[ -f "$DESTINO/.env" ] || mv "$DESTINO/.env.nuevo" "$DESTINO/.env"
rm -f "$DESTINO/.env.nuevo"
chmod +x "$DESTINO/apagado-automatico.sh"

echo "== 3/6 Imagen privada en GHCR"
if ! docker pull "$(grep -E '^MODUVA_IMAGE=' "$DESTINO/.env" | cut -d= -f2-)"; then
  echo "No se pudo descargar la imagen. Inicia sesión en GHCR sin dejar el token en el historial:" >&2
  echo "  sesión de Session Manager:  docker login ghcr.io -u <usuario> --password-stdin   (pega el token y Ctrl+D)" >&2
  exit 1
fi

echo "== 4/6 Contenedor del simulador"
(cd "$DESTINO" && docker compose up -d)

echo "== 5/6 Proxy con TLS para $DOMINIO"
curl -fsSL "$RAW/nginx-sim.conf" | sed "s/__DOMINIO__/${DOMINIO}/g" > /etc/nginx/sites-available/sim.conf
ln -sf /etc/nginx/sites-available/sim.conf /etc/nginx/sites-enabled/sim.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
certbot --nginx -d "$DOMINIO" -m "$CORREO_CERTBOT" --agree-tos --no-eff-email --redirect --non-interactive

echo "== 6/6 Apagado automático"
for unidad in moduva-apagado.service moduva-apagado.timer; do
  curl -fsSL "$RAW/$unidad" -o "/etc/systemd/system/$unidad"
done
systemctl daemon-reload
systemctl enable --now moduva-apagado.timer

echo "Listo. Comprobaciones:"
echo "  curl -fsS https://${DOMINIO}/health"
echo "  systemctl list-timers moduva-apagado.timer"
echo "Siguiente: calentar la caché de ESP32 (README, paso 3) antes de la primera clase."
