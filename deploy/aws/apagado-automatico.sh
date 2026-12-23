#!/usr/bin/env bash
# Apaga la instancia cuando no hay clase, para no pagar cómputo de más.
#
# Lo ejecuta moduva-apagado.timer cada 5 minutos. Una "conexión" es un cliente
# externo establecido contra el puerto 443 del proxy (navegadores con el
# simulador abierto o WebSockets de simulación). Reglas, en este orden:
#
#   1. Tope de horas encendida (MODUVA_MAX_HOURS, 6 por omisión): apaga siempre.
#      Protege de una máquina olvidada encendida con una pestaña abierta.
#   2. Hay conexiones: no apaga y anota la hora.
#   3. Nadie ha entrado desde que arrancó: apaga a los MODUVA_GRACE_MIN (45).
#   4. Hubo clase: apaga a los MODUVA_IDLE_MIN (30) de la última conexión.
#
# La instancia debe tener instance-initiated-shutdown-behavior = stop (el valor
# por omisión de las instancias con disco EBS): `shutdown` la deja detenida, no
# la elimina. El disco y la IP elástica se siguen cobrando detenida.
set -u

# decidir <ahora> <arranque> <ultima_actividad|vacío> <conexiones> <idle_min> <gracia_min> <tope_h>
# Imprime "esperar" o "apagar:<motivo>". Todas las horas son segundos desde 1970.
decidir() {
  local ahora="$1" arranque="$2" ultima="$3" conexiones="$4" idle="$5" gracia="$6" tope="$7"
  if [ $(( ahora - arranque )) -ge $(( tope * 3600 )) ]; then echo "apagar:tope"; return; fi
  if [ "$conexiones" -gt 0 ]; then echo "esperar"; return; fi
  if [ -z "$ultima" ]; then
    if [ $(( ahora - arranque )) -ge $(( gracia * 60 )) ]; then echo "apagar:nadie-entro"; else echo "esperar"; fi
    return
  fi
  if [ $(( ahora - ultima )) -ge $(( idle * 60 )) ]; then echo "apagar:inactivo"; else echo "esperar"; fi
}

principal() {
  local estado=/run/moduva-apagado ahora arranque ultima conexiones decision
  mkdir -p "$estado"
  ahora=$(date +%s)
  arranque=$(( ahora - $(cut -d. -f1 /proc/uptime) ))
  # Clientes externos establecidos hacia el 443 (se ignoran los de la propia máquina).
  conexiones=$(ss -Htn state established '( sport = :443 )' 2>/dev/null | awk '$4 !~ /^(127\.|\[::1\])/ {n++} END {print n+0}')
  [ "$conexiones" -gt 0 ] && echo "$ahora" > "$estado/ultima"
  ultima=$(cat "$estado/ultima" 2>/dev/null || true)
  decision=$(decidir "$ahora" "$arranque" "$ultima" "$conexiones" \
    "${MODUVA_IDLE_MIN:-30}" "${MODUVA_GRACE_MIN:-45}" "${MODUVA_MAX_HOURS:-6}")
  logger -t moduva-apagado "conexiones=$conexiones decision=$decision"
  case "$decision" in
    apagar:*)
      if [ "${MODUVA_DRY_RUN:-0}" = "1" ]; then echo "DRY_RUN: apagaría ($decision)"; else shutdown -h +1 "MODUVA: apagado automático ($decision)"; fi ;;
  esac
}

# Al ejecutarlo corre; al hacer `source` (pruebas) solo define las funciones.
if [ "${BASH_SOURCE[0]}" = "$0" ]; then principal; fi
