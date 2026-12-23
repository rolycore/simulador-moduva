import { MODUVA_MODE } from './config';

/** Placas que ofrece el simulador MODUVA: Arduino Uno R3 y ESP32. */
export const KIT_BOARD_KINDS: ReadonlySet<string> = new Set(['arduino-uno', 'esp32']);

/**
 * Piezas del kit MODUVA, con el id que usa el selector de piezas de Velxio
 * (sin el prefijo `wokwi-` que llevan los ejemplos). La tabla pieza del kit →
 * pieza de Velxio está en docs/moduva/PARTES.md.
 */
export const KIT_COMPONENT_IDS: ReadonlySet<string> = new Set([
  // Placas (aparecen como componente en los ejemplos)
  'arduino-uno', 'esp32-devkit-v1',
  // Montaje
  'breadboard', 'breadboard-mini',
  // Pasivos
  'resistor', 'resistor-220', 'resistor-330', 'resistor-470', 'resistor-1k',
  'resistor-2k2', 'resistor-4k7', 'resistor-10k', 'resistor-22k', 'resistor-47k',
  'resistor-100k', 'resistor-1m',
  // Entradas y salidas
  'led', 'pushbutton', 'buzzer', 'potentiometer',
  // Sensores
  'photoresistor-sensor', 'ntc-temperature-sensor', 'hc-sr04', 'dht22',
  // Movimiento
  'servo', 'motor-driver-l293d',
]);

export function isKitComponent(type: string): boolean {
  return KIT_COMPONENT_IDS.has(type.replace(/^wokwi-/, ''));
}

export function isKitBoard(kind: string): boolean {
  return KIT_BOARD_KINDS.has(kind);
}

/** Deja solo las piezas del kit cuando el modo MODUVA está activo. */
export function limitToKit<T extends { id: string }>(items: readonly T[], active: boolean = MODUVA_MODE): T[] {
  return active ? items.filter(item => isKitComponent(item.id)) : [...items];
}
