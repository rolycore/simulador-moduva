/**
 * Proyectos de partida, lote 2: MCO-04 y MCO-05 (Arduino Uno, entradas
 * analógicas y Monitor Serial). Reglas de contenido en ./examples-moduva.ts.
 *
 * Los módulos de LDR y de temperatura (NTC) del simulador ya traen su divisor
 * de voltaje en la placa: se leen por el pin AO / OUT.
 */
import type { ExampleProject } from '../data/examples';

const POTENCIOMETRO_CODIGO = `// Leer un potenciómetro (MCO-04, lección 1)
// El cursor del potenciómetro (SIG) va al pin A0.

const int POTENCIOMETRO = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(POTENCIOMETRO);        // 0 a 1023
  float voltaje = lectura * 5.0 / 1023.0;         // 0 a 5 V

  Serial.print("Lectura: ");
  Serial.print(lectura);
  Serial.print("  Voltaje: ");
  Serial.print(voltaje);
  Serial.println(" V");

  // TU TURNO: muestra también el porcentaje de giro (0 a 100 %).
  delay(300);
}
`;

const PWM_BRILLO_CODIGO = `// PWM y brillo de un LED (MCO-04, lección 2)
// El potenciómetro en A0 controla el brillo del LED del pin 9 (pin con PWM).

const int POTENCIOMETRO = A0;
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(POTENCIOMETRO);          // 0 a 1023
  int brillo = map(lectura, 0, 1023, 0, 255);       // 0 a 255
  analogWrite(LED, brillo);

  Serial.print("Brillo: ");
  Serial.println(brillo);

  // TU TURNO: invierte el control para que girar a la derecha apague el LED.
  delay(50);
}
`;

const LDR_TEMPERATURA_CODIGO = `// Luz y temperatura (MCO-04, lección 3)
// Módulo de luz (LDR): salida AO en A0. Más oscuro = valor más alto.
// Módulo de temperatura (NTC): salida OUT en A1.

const int LUZ = A0;
const int TEMPERATURA = A1;
const float BETA = 3950.0;  // constante del termistor

void setup() {
  Serial.begin(9600);
}

float leerCelsius() {
  int lectura = analogRead(TEMPERATURA);
  return 1.0 / (log(1.0 / (1023.0 / lectura - 1.0)) / BETA + 1.0 / 298.15) - 273.15;
}

void loop() {
  int luz = analogRead(LUZ);
  float celsius = leerCelsius();

  Serial.print("Luz: ");
  Serial.print(luz);
  Serial.print("  Temperatura: ");
  Serial.print(celsius);
  Serial.println(" C");

  // TU TURNO: agrega un mensaje "Hace calor" cuando la temperatura pase de 30 C.
  delay(500);
}
`;

const LAMPARA_AUTOMATICA_CODIGO = `// Lámpara automática (MCO-04, lección 4)
// El módulo de luz (LDR) va a A0: más oscuro = valor más alto.
// La lámpara (LED) del pin 9 se enciende cuando oscurece.

const int LUZ = A0;
const int LAMPARA = 9;
const int UMBRAL = 512;  // por encima de este valor se considera "oscuro"

void setup() {
  pinMode(LAMPARA, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int luz = analogRead(LUZ);

  if (luz > UMBRAL) {
    digitalWrite(LAMPARA, HIGH);
  } else {
    digitalWrite(LAMPARA, LOW);
  }

  Serial.println(luz);

  // TU TURNO: haz que la lámpara brille más cuanto más oscuro esté (usa analogWrite).
  delay(200);
}
`;

const SERIAL_CODIGO = `// Monitor Serial: hablar con el Arduino (MCO-05, lección 1)
// Escribe 1 en el Monitor Serial para encender el LED y 0 para apagarlo.

const int LED = 12;
int segundos = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  Serial.println("Listo. Escribe 1 para encender y 0 para apagar.");
}

void loop() {
  if (Serial.available() > 0) {
    char orden = Serial.read();
    if (orden == '1') {
      digitalWrite(LED, HIGH);
      Serial.println("LED encendido");
    } else if (orden == '0') {
      digitalWrite(LED, LOW);
      Serial.println("LED apagado");
    }
  }

  // Un mensaje de vida cada segundo.
  static unsigned long ultimo = 0;
  if (millis() - ultimo >= 1000) {
    ultimo = millis();
    segundos++;
    Serial.print("Han pasado ");
    Serial.print(segundos);
    Serial.println(" s");
  }

  // TU TURNO: agrega la orden 'p' para que el LED parpadee 3 veces.
}
`;

const REGISTRO_DATOS_CODIGO = `// Registro de datos (MCO-05, lección 4)
// Toma 10 muestras del potenciómetro (una por segundo), las imprime como
// tabla CSV y al final calcula mínimo, máximo y promedio.

const int SENSOR = A0;
const int MUESTRAS = 10;

int datos[MUESTRAS];

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("segundo,valor");
  for (int i = 0; i < MUESTRAS; i++) {
    datos[i] = analogRead(SENSOR);
    Serial.print(i + 1);
    Serial.print(",");
    Serial.println(datos[i]);
    delay(1000);
  }

  int minimo = datos[0];
  int maximo = datos[0];
  long suma = 0;
  for (int i = 0; i < MUESTRAS; i++) {
    if (datos[i] < minimo) minimo = datos[i];
    if (datos[i] > maximo) maximo = datos[i];
    suma += datos[i];
  }

  Serial.print("Minimo: ");
  Serial.println(minimo);
  Serial.print("Maximo: ");
  Serial.println(maximo);
  Serial.print("Promedio: ");
  Serial.println(suma / (float)MUESTRAS);
  Serial.println("---");

  // TU TURNO: guarda también la hora de cada muestra con millis() y agrégala a la tabla.
}
`;

export const moduvaLote2: ExampleProject[] = [
  {
    id: 'moduva-mco-04-l01',
    title: 'MCO-04 · Entradas analógicas: potenciómetro',
    description:
      'Un potenciómetro conectado a la entrada analógica A0 y los valores impresos en el Monitor Serial. Reto: gira el potenciómetro, observa cómo cambia la lectura y agrega el porcentaje de giro. Esperado: la lectura va de 0 a 1023 y el voltaje de 0 a 5 V.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-04', 'arduino-uno', 'potenciometro', 'analogico', 'serial'],
    code: POTENCIOMETRO_CODIGO,
    components: [
      { type: 'wokwi-potentiometer', id: 'pot', x: 420, y: 120, properties: { value: 512 } },
    ],
    wires: [
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-mco-04-l02',
    title: 'MCO-04 · PWM y brillo de un LED',
    description:
      'Un potenciómetro en A0 controla el brillo de un LED con PWM en el pin 9. Reto: entiende cómo `map` convierte 0–1023 en 0–255 e invierte el control. Esperado: el LED se apaga con el potenciómetro al mínimo y brilla al máximo con el potenciómetro al tope.',
    category: 'basics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-04', 'arduino-uno', 'pwm', 'led', 'potenciometro'],
    code: PWM_BRILLO_CODIGO,
    components: [
      { type: 'wokwi-potentiometer', id: 'pot', x: 420, y: 60, properties: { value: 512 } },
      { type: 'wokwi-resistor', id: 'r-led', x: 420, y: 250, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 560, y: 240, properties: { color: 'red', pin: 9 } },
    ],
    wires: [
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
      { id: 'c-led-pin', start: { componentId: 'arduino-uno', pinName: '9' }, end: { componentId: 'r-led', pinName: '1' }, color: '#ff0000' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-04-l03',
    title: 'MCO-04 · Luz y temperatura',
    description:
      'Un módulo de luz (LDR) en A0 y un módulo de temperatura (NTC) en A1, con los valores en el Monitor Serial. Los módulos ya traen su divisor de voltaje. Reto: cambia la luz y la temperatura haciendo clic en cada sensor y observa cómo cambian las lecturas. Esperado: más oscuridad da un valor de luz más alto; la temperatura sale en grados Celsius.',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-04', 'arduino-uno', 'ldr', 'ntc', 'temperatura', 'analogico', 'serial'],
    code: LDR_TEMPERATURA_CODIGO,
    components: [
      { type: 'wokwi-photoresistor-sensor', id: 'ldr', x: 420, y: 60, properties: { lux: 400 } },
      { type: 'wokwi-ntc-temperature-sensor', id: 'ntc', x: 420, y: 240, properties: { temperature: 25 } },
    ],
    wires: [
      { id: 'c-ldr-vcc', start: { componentId: 'ldr', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-ldr-gnd', start: { componentId: 'ldr', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ldr-ao', start: { componentId: 'ldr', pinName: 'AO' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
      { id: 'c-ntc-vcc', start: { componentId: 'ntc', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-ntc-gnd', start: { componentId: 'ntc', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ntc-out', start: { componentId: 'ntc', pinName: 'OUT' }, end: { componentId: 'arduino-uno', pinName: 'A1' }, color: '#ffaa00' },
    ],
  },
  {
    id: 'moduva-mco-04-l04',
    title: 'MCO-04 · Lámpara automática',
    description:
      'Una lámpara (LED) que se enciende sola cuando el módulo de luz detecta oscuridad. Reto: cambia la luz del sensor haciendo clic en él y ajusta el umbral. Esperado: con luz alta la lámpara está apagada; al bajar la luz por debajo de unos 100 lux se enciende.',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-04', 'arduino-uno', 'ldr', 'led', 'analogico'],
    code: LAMPARA_AUTOMATICA_CODIGO,
    components: [
      { type: 'wokwi-photoresistor-sensor', id: 'ldr', x: 420, y: 60, properties: { lux: 400 } },
      { type: 'wokwi-resistor', id: 'r-led', x: 420, y: 260, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'lampara', x: 560, y: 250, properties: { color: 'yellow', pin: 9 } },
    ],
    wires: [
      { id: 'c-ldr-vcc', start: { componentId: 'ldr', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-ldr-gnd', start: { componentId: 'ldr', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ldr-ao', start: { componentId: 'ldr', pinName: 'AO' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
      { id: 'c-lampara-pin', start: { componentId: 'arduino-uno', pinName: '9' }, end: { componentId: 'r-led', pinName: '1' }, color: '#ffaa00' },
      { id: 'c-lampara', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'lampara', pinName: 'A' }, color: '#ffaa00' },
      { id: 'c-lampara-gnd', start: { componentId: 'lampara', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-05-l01',
    title: 'MCO-05 · Monitor Serial: hablar con el Arduino',
    description:
      'Un LED que se controla escribiendo en el Monitor Serial, y un mensaje de vida cada segundo. Reto: escribe 1 y 0 en el Monitor Serial y agrega una orden nueva. Esperado: con 1 el LED enciende y el monitor responde "LED encendido"; con 0 se apaga.',
    category: 'communication',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-05', 'arduino-uno', 'serial', 'led'],
    code: SERIAL_CODIGO,
    components: [
      { type: 'wokwi-resistor', id: 'r-led', x: 420, y: 130, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 560, y: 120, properties: { color: 'green', pin: 12 } },
    ],
    wires: [
      { id: 'c-led-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-led', pinName: '1' }, color: '#00ff00' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-05-l04',
    title: 'MCO-05 · Registro de datos',
    description:
      'Un potenciómetro que simula un sensor: el programa toma 10 muestras, una por segundo, las imprime como tabla y calcula mínimo, máximo y promedio. Reto: mueve el potenciómetro mientras se toman las muestras y revisa el resumen. Esperado: una tabla "segundo,valor" de 10 filas y, al final, las líneas Minimo, Maximo y Promedio.',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-05', 'arduino-uno', 'serial', 'datos', 'potenciometro'],
    code: REGISTRO_DATOS_CODIGO,
    components: [
      { type: 'wokwi-potentiometer', id: 'pot', x: 420, y: 120, properties: { value: 512 } },
    ],
    wires: [
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
    ],
  },
];
