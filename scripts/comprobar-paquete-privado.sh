#!/usr/bin/env bash
# Comprueba que un paquete de GHCR NO se puede leer sin credenciales.
# Solo pasa con un rechazo explícito; cualquier otra cosa falla porque no se pudo comprobar.
#
# Uso: bash scripts/comprobar-paquete-privado.sh <propietario/paquete> <etiqueta>
#   GHCR_URL  base del registro (por defecto https://ghcr.io); solo cambia en las pruebas.
#
# Petición 1, token anónimo:
#   401 o 403 → privado (pasa).   200 → sigue con el manifiesto.   Otro código → falla.
# Petición 2, manifiesto con ese token:
#   401, 403 o 404 → privado (pasa).   200 → público (falla).   Otro código → falla.
set -u

nombre="${1:?falta el nombre del paquete, por ejemplo rolycore/simulador-moduva}"
etiqueta="${2:?falta la etiqueta}"
base="${GHCR_URL:-https://ghcr.io}"

cuerpo="$(mktemp)"
trap 'rm -f "$cuerpo"' EXIT

# Sin -f: se necesita el código HTTP. Si curl no puede conectar, el código es 000.
codigo_token="$(curl -s -o "$cuerpo" -w '%{http_code}' --max-time 30 \
  "${base}/token?service=ghcr.io&scope=repository:${nombre}:pull")" || true

case "$codigo_token" in
  401|403)
    echo "Token anónimo rechazado (HTTP ${codigo_token}): el paquete es privado."
    exit 0 ;;
  200) ;;
  *)
    echo "::error::Respuesta inesperada al pedir el token anónimo (HTTP ${codigo_token}). No se pudo comprobar la privacidad."
    exit 1 ;;
esac

token="$(python3 -c 'import sys, json; print(json.load(open(sys.argv[1])).get("token", ""))' "$cuerpo" 2>/dev/null || true)"
if [ -z "$token" ]; then
  echo "::error::El token anónimo llegó vacío o ilegible. No se pudo comprobar la privacidad."
  exit 1
fi

codigo_manifiesto="$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 \
  -H "Authorization: Bearer ${token}" \
  -H 'Accept: application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json, application/vnd.oci.image.index.v1+json' \
  "${base}/v2/${nombre}/manifests/${etiqueta}")" || true

echo "Lectura anónima del manifiesto ${nombre}:${etiqueta}: HTTP ${codigo_manifiesto}"
case "$codigo_manifiesto" in
  401|403|404)
    echo "Rechazada: el paquete es privado."
    exit 0 ;;
  200)
    echo "::error::El paquete es PÚBLICO (el manifiesto se leyó sin credenciales). Cámbialo a privado en la página del paquete o revisa que no esté vinculado al repositorio."
    exit 1 ;;
  *)
    echo "::error::Respuesta inesperada al leer el manifiesto (HTTP ${codigo_manifiesto}). No se pudo comprobar la privacidad."
    exit 1 ;;
esac
