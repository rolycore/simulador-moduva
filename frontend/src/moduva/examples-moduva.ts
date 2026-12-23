/**
 * Proyectos de partida de las lecciones de MODUVA.
 *
 * Cada proyecto se abre en el simulador con /es/example/<id>. El id
 * (moduva-mco-02-l03) es el contrato con la plataforma: la lección MCO-02-L03
 * apunta a este ejemplo. Reglas de contenido:
 *   - La descripción plantea el reto ("Reto: ...") y dice qué se espera ver.
 *   - El sketch funciona tal como está y deja una zona "TU TURNO" para ampliarlo.
 *   - Solo piezas del kit (ver ./kit.ts y docs/moduva/PARTES.md).
 */
import type { ExampleProject } from '../data/examples';
import { moduvaLote1 } from './examples-moduva-lote1.ts';
import { moduvaLote2 } from './examples-moduva-lote2.ts';
import { moduvaLote3 } from './examples-moduva-lote3.ts';
import { moduvaEsp32 } from './examples-moduva-esp32.ts';

const SEMAFORO_CODIGO = `// Semáforo de tres LED (MCO-02, lección 3)
// Rojo en el pin 13, amarillo en el 12 y verde en el 11.

const int ROJO = 13;
const int AMARILLO = 12;
const int VERDE = 11;

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
}

// Enciende un LED durante un tiempo y luego lo apaga.
void encender(int pin, int milisegundos) {
  digitalWrite(pin, HIGH);
  delay(milisegundos);
  digitalWrite(pin, LOW);
}

void loop() {
  encender(VERDE, 3000);
  encender(AMARILLO, 1000);
  encender(ROJO, 3000);

  // TU TURNO: agrega un parpadeo del amarillo antes de pasar a rojo.
}
`;

const semaforo: ExampleProject[] = [
  {
    id: 'moduva-mco-02-l03',
    title: 'MCO-02 · Salidas digitales: semáforo',
    description:
      'Un semáforo con tres LED y tres resistencias de 220 Ω. Reto: cambia los tiempos y agrega un parpadeo del amarillo antes del rojo. Esperado: verde 3 s, amarillo 1 s y rojo 3 s, en ese orden y en bucle.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-02', 'arduino-uno', 'led'],
    code: SEMAFORO_CODIGO,
    components: [
      { type: 'wokwi-led', id: 'led-rojo', x: 500, y: 100, properties: { color: 'red', pin: 13 } },
      { type: 'wokwi-led', id: 'led-amarillo', x: 500, y: 200, properties: { color: 'yellow', pin: 12 } },
      { type: 'wokwi-led', id: 'led-verde', x: 500, y: 300, properties: { color: 'green', pin: 11 } },
      { type: 'wokwi-resistor', id: 'r-rojo', x: 360, y: 110, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-amarillo', x: 360, y: 210, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-verde', x: 360, y: 310, properties: { value: '220' } },
    ],
    wires: [
      { id: 'cable-rojo-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-rojo', pinName: '1' }, color: '#ff0000' },
      { id: 'cable-rojo', start: { componentId: 'r-rojo', pinName: '2' }, end: { componentId: 'led-rojo', pinName: 'A' }, color: '#ff0000' },
      { id: 'cable-amarillo-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-amarillo', pinName: '1' }, color: '#ffaa00' },
      { id: 'cable-amarillo', start: { componentId: 'r-amarillo', pinName: '2' }, end: { componentId: 'led-amarillo', pinName: 'A' }, color: '#ffaa00' },
      { id: 'cable-verde-pin', start: { componentId: 'arduino-uno', pinName: '11' }, end: { componentId: 'r-verde', pinName: '1' }, color: '#00ff00' },
      { id: 'cable-verde', start: { componentId: 'r-verde', pinName: '2' }, end: { componentId: 'led-verde', pinName: 'A' }, color: '#00ff00' },
      { id: 'cable-rojo-gnd', start: { componentId: 'led-rojo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'cable-amarillo-gnd', start: { componentId: 'led-amarillo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'cable-verde-gnd', start: { componentId: 'led-verde', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
];

/** Los 28 proyectos de partida, en el orden del currículo. Lotes por archivo para mantenerlos manejables. */
export const moduvaExamples: ExampleProject[] = [
  ...moduvaLote1,
  ...semaforo,
  ...moduvaLote2,
  ...moduvaLote3,
  ...moduvaEsp32,
];
