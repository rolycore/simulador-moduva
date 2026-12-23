#!/usr/bin/env bash
# Prueba la decisión de apagado automático sin apagar nada.
# Uso: bash scripts/test-apagado.sh
set -u
cd "$(dirname "$0")/.."
source deploy/aws/apagado-automatico.sh

fallos=0
# comprobar <esperado> <ahora> <arranque> <ultima|-> <conexiones> [idle gracia tope_h]
comprobar() {
  local esperado="$1"; shift
  local ahora="$1" arranque="$2" ultima="$3" conexiones="$4" idle="${5:-30}" gracia="${6:-45}" tope="${7:-6}"
  [ "$ultima" = "-" ] && ultima=""
  local obtenido
  obtenido="$(decidir "$ahora" "$arranque" "$ultima" "$conexiones" "$idle" "$gracia" "$tope")"
  if [ "$obtenido" != "$esperado" ]; then
    echo "FALLA: esperaba '$esperado' y salió '$obtenido' (ahora=$ahora arranque=$arranque ultima=$ultima conexiones=$conexiones)"
    fallos=$((fallos + 1))
  fi
}

M=60; H=3600
# Recién encendida y nadie ha entrado: se espera dentro del margen y se apaga al pasarlo.
comprobar "esperar"          $((10*M)) 0 - 0
comprobar "esperar"          $((44*M)) 0 - 0
comprobar "apagar:nadie-entro" $((45*M)) 0 - 0
# Con clase en curso nunca se apaga por inactividad.
comprobar "esperar"          $((2*H)) 0 $((2*H)) 5
# Clase terminada: se apaga a los 30 minutos sin conexiones, no antes.
comprobar "esperar"          $((2*H + 29*M)) 0 $((2*H)) 0
comprobar "apagar:inactivo"  $((2*H + 30*M)) 0 $((2*H)) 0
# El tope de horas manda aunque haya conexiones (máquina olvidada encendida).
comprobar "esperar"          $((5*H + 59*M)) 0 $((5*H + 59*M)) 3
comprobar "apagar:tope"      $((6*H)) 0 $((6*H)) 3
# Los umbrales se pueden cambiar.
comprobar "apagar:inactivo"  $((1*H + 10*M)) 0 $((1*H)) 0 10 45 6

if [ "$fallos" -eq 0 ]; then echo "OK: 9 casos de apagado."; exit 0; fi
echo "$fallos caso(s) con falla."; exit 1
