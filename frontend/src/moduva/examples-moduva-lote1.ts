/**
 * Proyectos de partida, lote 1: M01 (Arduino Uno).
 * Reglas de contenido en ./examples-moduva.ts.
 */
import type { ExampleProject } from '../data/examples';

const PRIMER_LED_CODIGO = `// Primer LED en la protoboard (M01, lección 3)
// El pin 13 entrega 5 V; la resistencia de 220 Ω protege al LED.

const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);

  // TU TURNO: cambia los tiempos para que el LED parpadee el doble de rápido.
}
`;

const CIRCUITO_FALLA_CODIGO = `// Circuito con una falla (M01, lección 2)
// El programa está bien: el LED debería parpadear una vez por segundo.

const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);

  // TU TURNO: cuando el LED funcione, haz que parpadee 3 veces y espere 2 segundos.
}
`;

const SEMAFORO_PEATONAL_CODIGO = `// Semáforo peatonal con pulsador (MCO-02, lección 4)
// Autos: rojo 13, amarillo 12, verde 11. Peatón: rojo 10, verde 9.
// Pulsador en el pin 2 con resistencia interna (INPUT_PULLUP): presionado = LOW.

const int ROJO_AUTO = 13;
const int AMARILLO_AUTO = 12;
const int VERDE_AUTO = 11;
const int ROJO_PEATON = 10;
const int VERDE_PEATON = 9;
const int BOTON = 2;

void setup() {
  pinMode(ROJO_AUTO, OUTPUT);
  pinMode(AMARILLO_AUTO, OUTPUT);
  pinMode(VERDE_AUTO, OUTPUT);
  pinMode(ROJO_PEATON, OUTPUT);
  pinMode(VERDE_PEATON, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
}

// Deja pasar al peatón y vuelve al estado de reposo.
void cruzar() {
  digitalWrite(VERDE_AUTO, LOW);
  digitalWrite(AMARILLO_AUTO, HIGH);
  delay(2000);
  digitalWrite(AMARILLO_AUTO, LOW);

  digitalWrite(ROJO_AUTO, HIGH);
  digitalWrite(ROJO_PEATON, LOW);
  digitalWrite(VERDE_PEATON, HIGH);
  delay(5000);

  digitalWrite(VERDE_PEATON, LOW);
  digitalWrite(ROJO_AUTO, LOW);
}

void loop() {
  // Reposo: los autos pasan y el peatón espera.
  digitalWrite(VERDE_AUTO, HIGH);
  digitalWrite(ROJO_PEATON, HIGH);

  if (digitalRead(BOTON) == LOW) {
    cruzar();
  }

  // TU TURNO: haz que el verde del peatón parpadee en los últimos 2 segundos.
  delay(20);
}
`;

const PULL_UP_DOWN_CODIGO = `// Pulsadores y potenciómetro (M01, lección 4)
// Pulsador A: pin 2 con resistencia interna (pull-up). Presionado = LOW.
// Pulsador B: pin 3 con resistencia externa de 10 kΩ a GND (pull-down). Presionado = HIGH.
// Potenciómetro en A0: controla el brillo del LED amarillo (pin 9, PWM).

const int BOTON_A = 2;
const int BOTON_B = 3;
const int LED_A = 13;
const int LED_B = 12;
const int LED_BRILLO = 9;

void setup() {
  Serial.begin(9600);
  pinMode(BOTON_A, INPUT_PULLUP);
  pinMode(BOTON_B, INPUT);
  pinMode(LED_A, OUTPUT);
  pinMode(LED_B, OUTPUT);
  pinMode(LED_BRILLO, OUTPUT);
}

void loop() {
  bool aPresionado = (digitalRead(BOTON_A) == LOW);
  bool bPresionado = (digitalRead(BOTON_B) == HIGH);
  int lectura = analogRead(A0);

  digitalWrite(LED_A, aPresionado ? HIGH : LOW);
  digitalWrite(LED_B, bPresionado ? HIGH : LOW);
  analogWrite(LED_BRILLO, map(lectura, 0, 1023, 0, 255));

  Serial.print("A: ");
  Serial.print(aPresionado ? "presionado" : "suelto");
  Serial.print("  B: ");
  Serial.print(bPresionado ? "presionado" : "suelto");
  Serial.print("  Potenciometro: ");
  Serial.println(lectura);

  // TU TURNO: enciende un tercer LED solo cuando A y B estén presionados a la vez.
  delay(200);
}
`;

const ALARMA_CODIGO = `// Alarma con sensor, LED y zumbador (MCO-03, lección 4)
// El pulsador del pin 2 hace de sensor de puerta: presionado = LOW.
// LED rojo en el pin 13 y zumbador en el pin 8.

const int SENSOR = 2;
const int LED = 13;
const int ZUMBADOR = 8;

void setup() {
  pinMode(SENSOR, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

// Seis ciclos de sirena con el LED parpadeando al ritmo.
void sonar() {
  for (int i = 0; i < 6; i++) {
    digitalWrite(LED, HIGH);
    tone(ZUMBADOR, 880);
    delay(250);
    digitalWrite(LED, LOW);
    tone(ZUMBADOR, 440);
    delay(250);
  }
  noTone(ZUMBADOR);
}

void loop() {
  if (digitalRead(SENSOR) == LOW) {
    sonar();
  }

  // TU TURNO: haz que la alarma siga sonando hasta que se presione un segundo pulsador.
  delay(20);
}
`;

export const moduvaLote1: ExampleProject[] = [
  {
    id: 'moduva-m01-l03',
    title: 'M01-L3 · Protoboard y primer LED',
    description:
      'Un LED con su resistencia de 220 Ω armado sobre la protoboard y conectado al pin 13. Reto: sigue el recorrido de la corriente desde el pin 13 hasta GND y cambia el tiempo de parpadeo. Esperado: el LED enciende 1 s y se apaga 1 s, en bucle.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm01', 'arduino-uno', 'led', 'protoboard'],
    code: PRIMER_LED_CODIGO,
    components: [
      { type: 'wokwi-breadboard', id: 'protoboard', x: 420, y: 60, properties: {} },
      { type: 'wokwi-resistor', id: 'r-led', x: 440, y: 40, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 560, y: 30, properties: { color: 'red', pin: 13 } },
    ],
    wires: [
      { id: 'cable-pin13', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'protoboard', pinName: '5t.a' }, color: '#ff0000' },
      { id: 'cable-resistencia-entrada', start: { componentId: 'r-led', pinName: '1' }, end: { componentId: 'protoboard', pinName: '5t.b' }, color: '#ff0000' },
      { id: 'cable-resistencia-salida', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'protoboard', pinName: '9t.b' }, color: '#ff0000' },
      { id: 'cable-led-anodo', start: { componentId: 'led', pinName: 'A' }, end: { componentId: 'protoboard', pinName: '9t.c' }, color: '#ff0000' },
      { id: 'cable-led-catodo', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'protoboard', pinName: '12t.c' }, color: '#000000' },
      { id: 'cable-a-gnd', start: { componentId: 'protoboard', pinName: '12t.a' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-m01-l02',
    title: 'M01-L2 · Circuito con falla',
    description:
      'Este circuito debería hacer parpadear el LED del pin 13 una vez por segundo, pero el LED no enciende nunca. El programa no tiene errores. Reto: revisa el cableado pieza por pieza, encuentra qué está mal y corrígelo. Esperado: cuando lo arregles, el LED parpadea 0,5 s encendido y 0,5 s apagado.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm01', 'arduino-uno', 'led', 'diagnostico'],
    code: CIRCUITO_FALLA_CODIGO,
    components: [
      { type: 'wokwi-resistor', id: 'r-led', x: 360, y: 110, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 500, y: 100, properties: { color: 'red', pin: 13 } },
    ],
    wires: [
      { id: 'cable-pin13', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-led', pinName: '1' }, color: '#ff0000' },
      { id: 'cable-resistencia', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'C' }, color: '#ff0000' },
      { id: 'cable-gnd', start: { componentId: 'led', pinName: 'A' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-02-l04',
    title: 'MCO-02 · Semáforo peatonal con pulsador',
    description:
      'Un semáforo de autos (rojo, amarillo, verde) y uno de peatón (rojo, verde) con un pulsador en el pin 2. Reto: entiende cómo el programa pasa del reposo a cruzar y agrega el parpadeo final del verde del peatón. Esperado: en reposo verde para autos y rojo para el peatón; al presionar el pulsador, amarillo 2 s, luego rojo para autos y verde para el peatón 5 s, y vuelve al reposo.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-02', 'arduino-uno', 'led', 'pulsador'],
    code: SEMAFORO_PEATONAL_CODIGO,
    components: [
      { type: 'wokwi-led', id: 'led-rojo-auto', x: 520, y: 20, properties: { color: 'red', pin: 13 } },
      { type: 'wokwi-led', id: 'led-amarillo-auto', x: 520, y: 100, properties: { color: 'yellow', pin: 12 } },
      { type: 'wokwi-led', id: 'led-verde-auto', x: 520, y: 180, properties: { color: 'green', pin: 11 } },
      { type: 'wokwi-led', id: 'led-rojo-peaton', x: 520, y: 280, properties: { color: 'red', pin: 10 } },
      { type: 'wokwi-led', id: 'led-verde-peaton', x: 520, y: 360, properties: { color: 'green', pin: 9 } },
      { type: 'wokwi-resistor', id: 'r-rojo-auto', x: 380, y: 30, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-amarillo-auto', x: 380, y: 110, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-verde-auto', x: 380, y: 190, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-rojo-peaton', x: 380, y: 290, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-verde-peaton', x: 380, y: 370, properties: { value: '220' } },
      { type: 'wokwi-pushbutton', id: 'boton', x: 380, y: 450, properties: { color: 'green' } },
    ],
    wires: [
      { id: 'c-rojo-auto-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-rojo-auto', pinName: '1' }, color: '#ff0000' },
      { id: 'c-rojo-auto', start: { componentId: 'r-rojo-auto', pinName: '2' }, end: { componentId: 'led-rojo-auto', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-amarillo-auto-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-amarillo-auto', pinName: '1' }, color: '#ffaa00' },
      { id: 'c-amarillo-auto', start: { componentId: 'r-amarillo-auto', pinName: '2' }, end: { componentId: 'led-amarillo-auto', pinName: 'A' }, color: '#ffaa00' },
      { id: 'c-verde-auto-pin', start: { componentId: 'arduino-uno', pinName: '11' }, end: { componentId: 'r-verde-auto', pinName: '1' }, color: '#00ff00' },
      { id: 'c-verde-auto', start: { componentId: 'r-verde-auto', pinName: '2' }, end: { componentId: 'led-verde-auto', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-rojo-peaton-pin', start: { componentId: 'arduino-uno', pinName: '10' }, end: { componentId: 'r-rojo-peaton', pinName: '1' }, color: '#ff0000' },
      { id: 'c-rojo-peaton', start: { componentId: 'r-rojo-peaton', pinName: '2' }, end: { componentId: 'led-rojo-peaton', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-verde-peaton-pin', start: { componentId: 'arduino-uno', pinName: '9' }, end: { componentId: 'r-verde-peaton', pinName: '1' }, color: '#00ff00' },
      { id: 'c-verde-peaton', start: { componentId: 'r-verde-peaton', pinName: '2' }, end: { componentId: 'led-verde-peaton', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-gnd-rojo-auto', start: { componentId: 'led-rojo-auto', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-amarillo-auto', start: { componentId: 'led-amarillo-auto', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-verde-auto', start: { componentId: 'led-verde-auto', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-rojo-peaton', start: { componentId: 'led-rojo-peaton', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-verde-peaton', start: { componentId: 'led-verde-peaton', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-boton-pin', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'boton', pinName: '1.l' }, color: '#22aaff' },
      { id: 'c-boton-gnd', start: { componentId: 'boton', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-m01-l04',
    title: 'M01-L4 · Pulsadores y potenciómetro',
    description:
      'Dos pulsadores leídos de dos maneras: el A con la resistencia interna del Arduino (pull-up, pin 2) y el B con una resistencia externa de 10 kΩ a GND (pull-down, pin 3). Además, un potenciómetro en A0 controla el brillo de un LED amarillo con PWM (pin 9). Reto: abre el Monitor Serial, presiona cada pulsador y explica por qué uno lee LOW y el otro HIGH al presionarse; luego gira el potenciómetro y observa la lectura. Esperado: el LED de cada pulsador enciende solo mientras se mantiene presionado, el LED amarillo brilla más al girar el potenciómetro y el monitor muestra "presionado" o "suelto" y la lectura de 0 a 1023.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm01', 'arduino-uno', 'pulsador', 'pull-up', 'pull-down', 'potenciometro', 'serial'],
    code: PULL_UP_DOWN_CODIGO,
    components: [
      { type: 'wokwi-pushbutton', id: 'boton-a', x: 420, y: 60, properties: { color: 'green' } },
      { type: 'wokwi-pushbutton', id: 'boton-b', x: 420, y: 220, properties: { color: 'blue' } },
      { type: 'wokwi-resistor', id: 'r-pulldown', x: 520, y: 260, properties: { value: '10000' } },
      { type: 'wokwi-resistor', id: 'r-led-a', x: 560, y: 70, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-led-b', x: 560, y: 160, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led-a', x: 700, y: 60, properties: { color: 'green', pin: 13 } },
      { type: 'wokwi-led', id: 'led-b', x: 700, y: 150, properties: { color: 'blue', pin: 12 } },
      { type: 'wokwi-potentiometer', id: 'pot', x: 420, y: 380, properties: { value: 512 } },
      { type: 'wokwi-resistor', id: 'r-led-brillo', x: 560, y: 390, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led-brillo', x: 700, y: 380, properties: { color: 'yellow', pin: 9 } },
    ],
    wires: [
      { id: 'c-a-pin', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'boton-a', pinName: '1.l' }, color: '#22aaff' },
      { id: 'c-a-gnd', start: { componentId: 'boton-a', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-b-5v', start: { componentId: 'arduino-uno', pinName: '5V' }, end: { componentId: 'boton-b', pinName: '1.l' }, color: '#ff0000' },
      { id: 'c-b-pin', start: { componentId: 'boton-b', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: '3' }, color: '#22aaff' },
      { id: 'c-b-pulldown', start: { componentId: 'boton-b', pinName: '2.l' }, end: { componentId: 'r-pulldown', pinName: '1' }, color: '#22aaff' },
      { id: 'c-pulldown-gnd', start: { componentId: 'r-pulldown', pinName: '2' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-led-a-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-led-a', pinName: '1' }, color: '#00ff00' },
      { id: 'c-led-a', start: { componentId: 'r-led-a', pinName: '2' }, end: { componentId: 'led-a', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-led-b-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-led-b', pinName: '1' }, color: '#22aaff' },
      { id: 'c-led-b', start: { componentId: 'r-led-b', pinName: '2' }, end: { componentId: 'led-b', pinName: 'A' }, color: '#22aaff' },
      { id: 'c-led-a-gnd', start: { componentId: 'led-a', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-led-b-gnd', start: { componentId: 'led-b', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
      { id: 'c-led-brillo-pin', start: { componentId: 'arduino-uno', pinName: '9' }, end: { componentId: 'r-led-brillo', pinName: '1' }, color: '#ffaa00' },
      { id: 'c-led-brillo', start: { componentId: 'r-led-brillo', pinName: '2' }, end: { componentId: 'led-brillo', pinName: 'A' }, color: '#ffaa00' },
      { id: 'c-led-brillo-gnd', start: { componentId: 'led-brillo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-03-l04',
    title: 'MCO-03 · Alarma con sensor, LED y zumbador',
    description:
      'Una alarma sencilla: un pulsador hace de sensor de puerta, un LED rojo parpadea y un zumbador suena como sirena. Reto: haz que la alarma siga sonando hasta presionar un segundo pulsador de apagado. Esperado: al presionar el sensor, el LED parpadea y el zumbador alterna dos tonos durante 3 s; luego todo se apaga.',
    category: 'basics',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-03', 'arduino-uno', 'alarma', 'zumbador', 'pulsador'],
    code: ALARMA_CODIGO,
    components: [
      { type: 'wokwi-pushbutton', id: 'sensor', x: 420, y: 60, properties: { color: 'green' } },
      { type: 'wokwi-resistor', id: 'r-led', x: 540, y: 150, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 680, y: 140, properties: { color: 'red', pin: 13 } },
      { type: 'wokwi-buzzer', id: 'zumbador', x: 420, y: 240, properties: {} },
    ],
    wires: [
      { id: 'c-sensor-pin', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'sensor', pinName: '1.l' }, color: '#22aaff' },
      { id: 'c-sensor-gnd', start: { componentId: 'sensor', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-led-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-led', pinName: '1' }, color: '#ff0000' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-zumbador-gnd', start: { componentId: 'zumbador', pinName: '1' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-zumbador-pin', start: { componentId: 'arduino-uno', pinName: '8' }, end: { componentId: 'zumbador', pinName: '2' }, color: '#ffaa00' },
    ],
  },
];
