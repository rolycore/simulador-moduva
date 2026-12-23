/**
 * Proyectos de partida, lote 3: MCO-06, MCO-08 y MCO-09 (Arduino Uno:
 * servomotor, driver de motor, juegos y sensor ultrasónico).
 * Reglas de contenido en ./examples-moduva.ts.
 *
 * El simulador no trae motor DC ni chasis de dos motores. En los proyectos con
 * driver L293D cada salida del driver alimenta un LED con su resistencia: el
 * LED encendido equivale a "ese lado del motor recibe corriente". Ver
 * docs/moduva/PARTES.md.
 */
import type { ExampleProject } from '../data/examples';

const SERVO_CODIGO = `// Servomotor: barrido (MCO-06, lección 1)
// Señal del servo en el pin 9. Alimentación de 5 V y GND.
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);
}

void loop() {
  for (int angulo = 0; angulo <= 180; angulo += 2) {
    servo.write(angulo);
    delay(15);
  }
  for (int angulo = 180; angulo >= 0; angulo -= 2) {
    servo.write(angulo);
    delay(15);
  }

  // TU TURNO: haz que el servo se detenga 1 segundo en 90 grados en cada barrido.
}
`;

const SERVO_POT_CODIGO = `// Servo controlado con un potenciómetro (MCO-06, lección 2)
// El potenciómetro en A0 fija el ángulo del servo del pin 9.
#include <Servo.h>

Servo servo;
const int POTENCIOMETRO = A0;

void setup() {
  servo.attach(9);
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(POTENCIOMETRO);        // 0 a 1023
  int angulo = map(lectura, 0, 1023, 0, 180);     // 0 a 180 grados
  servo.write(angulo);

  Serial.print("Angulo: ");
  Serial.println(angulo);

  // TU TURNO: limita el servo a un rango de 30 a 150 grados.
  delay(20);
}
`;

const MOTOR_DRIVER_CODIGO = `// Motor con driver L293D (M03, lección 1)
// OJO: el robot real usa el driver DRV8833, no el L293D. El cableado cambia (el DRV8833
// no tiene pin de habilitación: la velocidad se da con PWM en los pines de entrada).
// Aquí se practica la idea con el L293D, que es el que ofrece el simulador.
// Motor A del driver: EN1 en el pin 5 (velocidad con PWM), IN1 en el 7 e IN2 en el 8.
// IN1 alto e IN2 bajo = adelante; al revés = atrás. Los LED de las salidas
// OUT1 (adelante) y OUT2 (atrás) hacen de motor en el simulador.

const int EN1 = 5;
const int IN1 = 7;
const int IN2 = 8;

void setup() {
  pinMode(EN1, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
}

void adelante(int velocidad) {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  analogWrite(EN1, velocidad);
}

void atras(int velocidad) {
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  analogWrite(EN1, velocidad);
}

void parar() {
  analogWrite(EN1, 0);
}

void loop() {
  adelante(200);
  delay(2000);
  parar();
  delay(1000);
  atras(200);
  delay(2000);
  parar();
  delay(1000);

  // TU TURNO: acelera poco a poco de 0 a 255 usando un ciclo for.
}
`;

const GARRA_CODIGO = `// Garra con servo y dos pulsadores (MCO-06, lección 4)
// Pulsador ABRIR en el pin 2 y CERRAR en el pin 3, ambos con INPUT_PULLUP.
// El servo del pin 9 mueve la garra: 0 grados = cerrada, 90 grados = abierta.
#include <Servo.h>

Servo servo;
const int ABRIR = 2;
const int CERRAR = 3;
int angulo = 0;

void setup() {
  servo.attach(9);
  pinMode(ABRIR, INPUT_PULLUP);
  pinMode(CERRAR, INPUT_PULLUP);
  servo.write(angulo);
}

void loop() {
  if (digitalRead(ABRIR) == LOW && angulo < 90) {
    angulo += 2;
  }
  if (digitalRead(CERRAR) == LOW && angulo > 0) {
    angulo -= 2;
  }
  servo.write(angulo);

  // TU TURNO: agrega un tercer pulsador que lleve la garra a media apertura (45 grados).
  delay(20);
}
`;

const EFECTOS_CODIGO = `// Efectos de luces (MCO-08, lección 3)
// Cuatro LED en los pines 8, 9, 10 y 11.

const int LEDS[] = {8, 9, 10, 11};
const int CANTIDAD = 4;

void setup() {
  for (int i = 0; i < CANTIDAD; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
}

// Enciende los LED uno a uno, de izquierda a derecha.
void secuencia() {
  for (int i = 0; i < CANTIDAD; i++) {
    digitalWrite(LEDS[i], HIGH);
    delay(150);
    digitalWrite(LEDS[i], LOW);
  }
}

// Enciende y apaga todos a la vez, tres veces.
void destello() {
  for (int vez = 0; vez < 3; vez++) {
    for (int i = 0; i < CANTIDAD; i++) digitalWrite(LEDS[i], HIGH);
    delay(200);
    for (int i = 0; i < CANTIDAD; i++) digitalWrite(LEDS[i], LOW);
    delay(200);
  }
}

void loop() {
  secuencia();
  destello();

  // TU TURNO: crea un efecto "vaivén" que vaya y vuelva por los cuatro LED.
}
`;

const MEMORIA_CODIGO = `// Juego de memoria (MCO-08, lección 4)
// Tres LED (rojo 13, amarillo 12, verde 11), tres pulsadores (pines 2, 3 y 4,
// con INPUT_PULLUP) y un zumbador en el pin 8.
// El Arduino muestra una secuencia; el jugador la repite. Cada ronda suma un paso.

const int LEDS[] = {13, 12, 11};
const int BOTONES[] = {2, 3, 4};
const int TONOS[] = {262, 330, 392};
const int ZUMBADOR = 8;
const int MAXIMO = 8;

int secuencia[MAXIMO];
int ronda = 1;

void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(LEDS[i], OUTPUT);
    pinMode(BOTONES[i], INPUT_PULLUP);
  }
  randomSeed(analogRead(A0));
  for (int i = 0; i < MAXIMO; i++) {
    secuencia[i] = random(3);
  }
  delay(1000);
}

void mostrar(int i, int milisegundos) {
  digitalWrite(LEDS[i], HIGH);
  tone(ZUMBADOR, TONOS[i]);
  delay(milisegundos);
  digitalWrite(LEDS[i], LOW);
  noTone(ZUMBADOR);
  delay(150);
}

// Espera a que el jugador presione un botón y devuelve cuál fue.
int leerBoton() {
  while (true) {
    for (int i = 0; i < 3; i++) {
      if (digitalRead(BOTONES[i]) == LOW) {
        mostrar(i, 250);
        while (digitalRead(BOTONES[i]) == LOW) {}
        return i;
      }
    }
  }
}

void perder() {
  tone(ZUMBADOR, 100, 800);
  delay(1200);
  ronda = 1;
}

void loop() {
  for (int paso = 0; paso < ronda; paso++) {
    mostrar(secuencia[paso], 400);
  }

  for (int paso = 0; paso < ronda; paso++) {
    if (leerBoton() != secuencia[paso]) {
      perder();
      return;
    }
  }

  delay(600);
  ronda++;
  if (ronda > MAXIMO) {
    ronda = 1;
  }

  // TU TURNO: haz que el juego acelere un poco en cada ronda.
}
`;

const ULTRASONICO_CODIGO = `// Sensor ultrasónico HC-SR04 (M02, lección 2)
// TRIG en el pin 9 y ECHO en el pin 10.

const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

// Envía un pulso y devuelve la distancia en centímetros.
float medirCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long duracion = pulseIn(ECHO, HIGH, 30000);  // microsegundos
  return duracion * 0.0343 / 2;
}

void loop() {
  float distancia = medirCm();
  Serial.print("Distancia: ");
  Serial.print(distancia);
  Serial.println(" cm");

  // TU TURNO: muestra también la distancia en pulgadas (1 pulgada = 2,54 cm).
  delay(300);
}
`;

const DECISIONES_CODIGO = `// Distancia y decisiones (M02, lección 3)
// HC-SR04: TRIG en el pin 9, ECHO en el 10.
// LED verde (11): lejos, más de 30 cm. Amarillo (12): cerca, de 10 a 30 cm.
// Rojo (13): muy cerca, menos de 10 cm.

const int TRIG = 9;
const int ECHO = 10;
const int VERDE = 11;
const int AMARILLO = 12;
const int ROJO = 13;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(ROJO, OUTPUT);
}

float medirCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duracion = pulseIn(ECHO, HIGH, 30000);
  return duracion * 0.0343 / 2;
}

void loop() {
  float distancia = medirCm();

  digitalWrite(VERDE, distancia > 30);
  digitalWrite(AMARILLO, distancia >= 10 && distancia <= 30);
  digitalWrite(ROJO, distancia < 10);

  Serial.print(distancia);
  Serial.println(" cm");

  // TU TURNO: cambia los límites de 10 y 30 cm por valores tuyos.
  delay(200);
}
`;

const EVASOR_CODIGO = `// Robot evasor (M04, lección 3)
// HC-SR04: TRIG en el pin 12, ECHO en el 11.
// Driver L293D: motor A = EN1 (5), IN1 (2), IN2 (3); motor B = EN2 (6), IN3 (4), IN4 (7).
// En el simulador, un LED en cada salida OUT1..OUT4 hace de motor:
// OUT1 y OUT3 = ruedas hacia adelante, OUT2 y OUT4 = ruedas hacia atrás.

const int TRIG = 12;
const int ECHO = 11;
const int EN1 = 5, IN1 = 2, IN2 = 3;
const int EN2 = 6, IN3 = 4, IN4 = 7;
const int DISTANCIA_MINIMA = 20;  // centímetros

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(EN1, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(EN2, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  Serial.begin(9600);
}

float medirCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duracion = pulseIn(ECHO, HIGH, 30000);
  return duracion * 0.0343 / 2;
}

// Cada rueda: 1 = adelante, -1 = atrás, 0 = parada.
void mover(int izquierda, int derecha) {
  digitalWrite(IN1, izquierda > 0);
  digitalWrite(IN2, izquierda < 0);
  analogWrite(EN1, izquierda != 0 ? 200 : 0);
  digitalWrite(IN3, derecha > 0);
  digitalWrite(IN4, derecha < 0);
  analogWrite(EN2, derecha != 0 ? 200 : 0);
}

void loop() {
  float distancia = medirCm();
  Serial.println(distancia);

  if (distancia > DISTANCIA_MINIMA || distancia == 0) {
    mover(1, 1);        // camino libre: adelante
  } else {
    mover(0, 0);        // obstáculo: parar
    delay(300);
    mover(-1, -1);      // retroceder
    delay(600);
    mover(1, -1);       // girar en el sitio
    delay(500);
  }

  // TU TURNO: haz que el robot gire a la izquierda o a la derecha al azar (random).
  delay(50);
}
`;

const GND_DRIVER = [
  { componentId: 'driver', pinName: 'GND.1' },
  { componentId: 'driver', pinName: 'GND.2' },
  { componentId: 'driver', pinName: 'GND.3' },
  { componentId: 'driver', pinName: 'GND.4' },
];

/** Cables comunes del driver: alimentación lógica, de motor y tierras. */
const cablesDriver = (): ExampleProject['wires'] => [
  { id: 'c-vcc1', start: { componentId: 'driver', pinName: 'VCC1' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
  { id: 'c-vcc2', start: { componentId: 'driver', pinName: 'VCC2' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
  ...GND_DRIVER.map((pin, i) => ({
    id: `c-driver-gnd-${i + 1}`,
    start: pin,
    end: { componentId: 'arduino-uno', pinName: 'GND' },
    color: '#000000',
  })),
];

/** Resistencia + LED que hacen de motor en una salida del driver. */
const cargaSalida = (
  salida: string,
  etiqueta: string,
  color: string,
  x: number,
  y: number,
): { componentes: ExampleProject['components']; cables: ExampleProject['wires'] } => ({
  componentes: [
    { type: 'wokwi-resistor', id: `r-${etiqueta}`, x, y, properties: { value: '220' } },
    { type: 'wokwi-led', id: `led-${etiqueta}`, x: x + 120, y: y - 10, properties: { color } },
  ],
  cables: [
    { id: `c-${etiqueta}-salida`, start: { componentId: 'driver', pinName: salida }, end: { componentId: `r-${etiqueta}`, pinName: '1' }, color: '#ffaa00' },
    { id: `c-${etiqueta}`, start: { componentId: `r-${etiqueta}`, pinName: '2' }, end: { componentId: `led-${etiqueta}`, pinName: 'A' }, color: '#ffaa00' },
    { id: `c-${etiqueta}-gnd`, start: { componentId: `led-${etiqueta}`, pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
  ],
});

const motorAdelante = cargaSalida('OUT1', 'adelante', 'green', 640, 40);
const motorAtras = cargaSalida('OUT2', 'atras', 'red', 640, 120);

const evasorIA = cargaSalida('OUT1', 'izq-adelante', 'green', 700, 30);
const evasorIAtras = cargaSalida('OUT2', 'izq-atras', 'red', 700, 100);
const evasorDA = cargaSalida('OUT3', 'der-adelante', 'green', 700, 170);
const evasorDAtras = cargaSalida('OUT4', 'der-atras', 'red', 700, 240);

export const moduvaLote3: ExampleProject[] = [
  {
    id: 'moduva-mco-06-l01',
    title: 'MCO-06 · Servomotor: barrido',
    description:
      'Un servomotor conectado al pin 9 que barre de 0 a 180 grados y regresa. Reto: observa cómo cambia el ángulo con `servo.write` y agrega una pausa en 90 grados. Esperado: el brazo del servo va de un extremo al otro y regresa, en bucle.',
    category: 'robotics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    libraries: ['Servo'],
    tags: ['moduva', 'mco-06', 'arduino-uno', 'servo'],
    code: SERVO_CODIGO,
    components: [
      { type: 'wokwi-servo', id: 'servo', x: 440, y: 120, properties: { angle: 0 } },
    ],
    wires: [
      { id: 'c-servo-vcc', start: { componentId: 'servo', pinName: 'V+' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-servo-gnd', start: { componentId: 'servo', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-servo-pwm', start: { componentId: 'servo', pinName: 'PWM' }, end: { componentId: 'arduino-uno', pinName: '9' }, color: '#ffaa00' },
    ],
  },
  {
    id: 'moduva-mco-06-l02',
    title: 'MCO-06 · Servo con potenciómetro',
    description:
      'Un potenciómetro en A0 que fija el ángulo del servo del pin 9. Reto: gira el potenciómetro, mira el ángulo en el Monitor Serial y limita el servo a un rango de 30 a 150 grados. Esperado: el servo sigue al potenciómetro de 0 a 180 grados.',
    category: 'robotics',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    libraries: ['Servo'],
    tags: ['moduva', 'mco-06', 'arduino-uno', 'servo', 'potenciometro'],
    code: SERVO_POT_CODIGO,
    components: [
      { type: 'wokwi-servo', id: 'servo', x: 440, y: 40, properties: { angle: 0 } },
      { type: 'wokwi-potentiometer', id: 'pot', x: 440, y: 250, properties: { value: 512 } },
    ],
    wires: [
      { id: 'c-servo-vcc', start: { componentId: 'servo', pinName: 'V+' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-servo-gnd', start: { componentId: 'servo', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-servo-pwm', start: { componentId: 'servo', pinName: 'PWM' }, end: { componentId: 'arduino-uno', pinName: '9' }, color: '#ffaa00' },
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'arduino-uno', pinName: 'A0' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-m03-l01',
    title: 'M03-L1 · Motor con driver y PWM',
    description:
      'Nota: el robot real usa el driver DRV8833 y su cableado cambia; aquí se practica la idea con el L293D, el que ofrece el simulador. El driver L293D controla un motor: el pin 5 fija la velocidad (PWM) y los pines 7 y 8 fijan el sentido. El simulador no trae motor DC, así que un LED verde en la salida OUT1 representa "adelante" y uno rojo en OUT2 "atrás". Reto: cambia la velocidad y agrega una aceleración gradual. Esperado: 2 s con el LED verde, pausa de 1 s, 2 s con el LED rojo y otra pausa, en bucle.',
    category: 'robotics',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm03', 'arduino-uno', 'motor', 'l293d', 'drv8833', 'pwm'],
    code: MOTOR_DRIVER_CODIGO,
    components: [
      { type: 'wokwi-motor-driver-l293d', id: 'driver', x: 440, y: 80, properties: {} },
      ...motorAdelante.componentes,
      ...motorAtras.componentes,
    ],
    wires: [
      { id: 'c-en1', start: { componentId: 'arduino-uno', pinName: '5' }, end: { componentId: 'driver', pinName: 'EN1' }, color: '#22aaff' },
      { id: 'c-in1', start: { componentId: 'arduino-uno', pinName: '7' }, end: { componentId: 'driver', pinName: 'IN1' }, color: '#00ff00' },
      { id: 'c-in2', start: { componentId: 'arduino-uno', pinName: '8' }, end: { componentId: 'driver', pinName: 'IN2' }, color: '#ff0000' },
      ...cablesDriver(),
      ...motorAdelante.cables,
      ...motorAtras.cables,
    ],
  },
  {
    id: 'moduva-mco-06-l04',
    title: 'MCO-06 · Garra con servo',
    description:
      'Una garra movida por un servo y dos pulsadores: ABRIR en el pin 2 y CERRAR en el pin 3. Reto: agrega un tercer pulsador que lleve la garra a media apertura. Esperado: mientras mantienes ABRIR el servo avanza hasta 90 grados; con CERRAR regresa hasta 0.',
    category: 'robotics',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    libraries: ['Servo'],
    tags: ['moduva', 'mco-06', 'arduino-uno', 'servo', 'pulsador', 'garra'],
    code: GARRA_CODIGO,
    components: [
      { type: 'wokwi-servo', id: 'servo', x: 440, y: 40, properties: { angle: 0 } },
      { type: 'wokwi-pushbutton', id: 'boton-abrir', x: 440, y: 240, properties: { color: 'green' } },
      { type: 'wokwi-pushbutton', id: 'boton-cerrar', x: 440, y: 340, properties: { color: 'red' } },
    ],
    wires: [
      { id: 'c-servo-vcc', start: { componentId: 'servo', pinName: 'V+' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-servo-gnd', start: { componentId: 'servo', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-servo-pwm', start: { componentId: 'servo', pinName: 'PWM' }, end: { componentId: 'arduino-uno', pinName: '9' }, color: '#ffaa00' },
      { id: 'c-abrir-pin', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'boton-abrir', pinName: '1.l' }, color: '#00ff00' },
      { id: 'c-abrir-gnd', start: { componentId: 'boton-abrir', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-cerrar-pin', start: { componentId: 'arduino-uno', pinName: '3' }, end: { componentId: 'boton-cerrar', pinName: '1.l' }, color: '#ff0000' },
      { id: 'c-cerrar-gnd', start: { componentId: 'boton-cerrar', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-mco-08-l03',
    title: 'MCO-08 · Efectos de luces',
    description:
      'Cuatro LED en los pines 8 a 11 con una secuencia de izquierda a derecha y un destello de todos juntos. Reto: usa un arreglo y ciclos `for` para crear un efecto "vaivén". Esperado: los LED encienden de uno en uno de izquierda a derecha y luego destellan tres veces, en bucle.',
    category: 'basics',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-08', 'arduino-uno', 'led', 'arreglos'],
    code: EFECTOS_CODIGO,
    components: [
      { type: 'wokwi-led', id: 'led-1', x: 560, y: 20, properties: { color: 'red', pin: 8 } },
      { type: 'wokwi-led', id: 'led-2', x: 560, y: 100, properties: { color: 'yellow', pin: 9 } },
      { type: 'wokwi-led', id: 'led-3', x: 560, y: 180, properties: { color: 'green', pin: 10 } },
      { type: 'wokwi-led', id: 'led-4', x: 560, y: 260, properties: { color: 'blue', pin: 11 } },
      { type: 'wokwi-resistor', id: 'r-1', x: 420, y: 30, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-2', x: 420, y: 110, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-3', x: 420, y: 190, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-4', x: 420, y: 270, properties: { value: '220' } },
    ],
    wires: [
      ...[8, 9, 10, 11].flatMap((pin, i) => [
        { id: `c-pin-${i + 1}`, start: { componentId: 'arduino-uno', pinName: String(pin) }, end: { componentId: `r-${i + 1}`, pinName: '1' }, color: '#ffaa00' },
        { id: `c-r-${i + 1}`, start: { componentId: `r-${i + 1}`, pinName: '2' }, end: { componentId: `led-${i + 1}`, pinName: 'A' }, color: '#ffaa00' },
        { id: `c-gnd-${i + 1}`, start: { componentId: `led-${i + 1}`, pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      ]),
    ],
  },
  {
    id: 'moduva-mco-08-l04',
    title: 'MCO-08 · Juego de memoria',
    description:
      'Un juego de memoria con tres LED, tres pulsadores y un zumbador: el Arduino muestra una secuencia y tú la repites. Reto: sigue el flujo del programa (mostrar, leer, comparar) y haz que cada ronda sea un poco más rápida. Esperado: cada color enciende con su tono; si aciertas la secuencia crece un paso, y si fallas suena un tono grave y el juego vuelve a la primera ronda.',
    category: 'games',
    difficulty: 'advanced',
    boardType: 'arduino-uno',
    tags: ['moduva', 'mco-08', 'arduino-uno', 'juego', 'led', 'pulsador', 'zumbador'],
    code: MEMORIA_CODIGO,
    components: [
      { type: 'wokwi-led', id: 'led-rojo', x: 600, y: 20, properties: { color: 'red', pin: 13 } },
      { type: 'wokwi-led', id: 'led-amarillo', x: 600, y: 100, properties: { color: 'yellow', pin: 12 } },
      { type: 'wokwi-led', id: 'led-verde', x: 600, y: 180, properties: { color: 'green', pin: 11 } },
      { type: 'wokwi-resistor', id: 'r-rojo', x: 460, y: 30, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-amarillo', x: 460, y: 110, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-verde', x: 460, y: 190, properties: { value: '220' } },
      { type: 'wokwi-pushbutton', id: 'boton-rojo', x: 440, y: 280, properties: { color: 'red' } },
      { type: 'wokwi-pushbutton', id: 'boton-amarillo', x: 540, y: 280, properties: { color: 'yellow' } },
      { type: 'wokwi-pushbutton', id: 'boton-verde', x: 640, y: 280, properties: { color: 'green' } },
      { type: 'wokwi-buzzer', id: 'zumbador', x: 460, y: 380, properties: {} },
    ],
    wires: [
      { id: 'c-rojo-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-rojo', pinName: '1' }, color: '#ff0000' },
      { id: 'c-rojo', start: { componentId: 'r-rojo', pinName: '2' }, end: { componentId: 'led-rojo', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-amarillo-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-amarillo', pinName: '1' }, color: '#ffaa00' },
      { id: 'c-amarillo', start: { componentId: 'r-amarillo', pinName: '2' }, end: { componentId: 'led-amarillo', pinName: 'A' }, color: '#ffaa00' },
      { id: 'c-verde-pin', start: { componentId: 'arduino-uno', pinName: '11' }, end: { componentId: 'r-verde', pinName: '1' }, color: '#00ff00' },
      { id: 'c-verde', start: { componentId: 'r-verde', pinName: '2' }, end: { componentId: 'led-verde', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-gnd-rojo', start: { componentId: 'led-rojo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-amarillo', start: { componentId: 'led-amarillo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-verde', start: { componentId: 'led-verde', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-boton-rojo', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'boton-rojo', pinName: '1.l' }, color: '#ff0000' },
      { id: 'c-boton-rojo-gnd', start: { componentId: 'boton-rojo', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-boton-amarillo', start: { componentId: 'arduino-uno', pinName: '3' }, end: { componentId: 'boton-amarillo', pinName: '1.l' }, color: '#ffaa00' },
      { id: 'c-boton-amarillo-gnd', start: { componentId: 'boton-amarillo', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-boton-verde', start: { componentId: 'arduino-uno', pinName: '4' }, end: { componentId: 'boton-verde', pinName: '1.l' }, color: '#00ff00' },
      { id: 'c-boton-verde-gnd', start: { componentId: 'boton-verde', pinName: '2.l' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-zumbador-gnd', start: { componentId: 'zumbador', pinName: '1' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-zumbador-pin', start: { componentId: 'arduino-uno', pinName: '8' }, end: { componentId: 'zumbador', pinName: '2' }, color: '#ffaa00' },
    ],
  },
  {
    id: 'moduva-m02-l02',
    title: 'M02-L2 · Sensor ultrasónico HC-SR04',
    description:
      'Un sensor HC-SR04 mide la distancia a un objeto y la muestra en el Monitor Serial. Reto: cambia la distancia del sensor haciendo clic en él, observa cómo cambia la lectura y agrega la distancia en pulgadas. Esperado: la lectura en centímetros coincide con la distancia configurada en el sensor.',
    category: 'sensors',
    difficulty: 'beginner',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm02', 'arduino-uno', 'hc-sr04', 'ultrasonico', 'serial'],
    code: ULTRASONICO_CODIGO,
    components: [
      { type: 'wokwi-hc-sr04', id: 'sensor', x: 440, y: 120, properties: { distance: '40' } },
    ],
    wires: [
      { id: 'c-vcc', start: { componentId: 'sensor', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-gnd', start: { componentId: 'sensor', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-trig', start: { componentId: 'sensor', pinName: 'TRIG' }, end: { componentId: 'arduino-uno', pinName: '9' }, color: '#22aaff' },
      { id: 'c-echo', start: { componentId: 'sensor', pinName: 'ECHO' }, end: { componentId: 'arduino-uno', pinName: '10' }, color: '#ffaa00' },
    ],
  },
  {
    id: 'moduva-m02-l03',
    title: 'M02-L3 · Distancia y decisiones',
    description:
      'El HC-SR04 mide la distancia y tres LED indican la zona: verde (lejos, más de 30 cm), amarillo (cerca, de 10 a 30 cm) y rojo (muy cerca, menos de 10 cm). Reto: cambia la distancia del sensor y ajusta los límites con tus propios valores. Esperado: siempre hay un solo LED encendido, según la distancia configurada.',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm02', 'arduino-uno', 'hc-sr04', 'led', 'condicionales'],
    code: DECISIONES_CODIGO,
    components: [
      { type: 'wokwi-hc-sr04', id: 'sensor', x: 440, y: 20, properties: { distance: '40' } },
      { type: 'wokwi-led', id: 'led-verde', x: 640, y: 200, properties: { color: 'green', pin: 11 } },
      { type: 'wokwi-led', id: 'led-amarillo', x: 640, y: 280, properties: { color: 'yellow', pin: 12 } },
      { type: 'wokwi-led', id: 'led-rojo', x: 640, y: 360, properties: { color: 'red', pin: 13 } },
      { type: 'wokwi-resistor', id: 'r-verde', x: 500, y: 210, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-amarillo', x: 500, y: 290, properties: { value: '220' } },
      { type: 'wokwi-resistor', id: 'r-rojo', x: 500, y: 370, properties: { value: '220' } },
    ],
    wires: [
      { id: 'c-vcc', start: { componentId: 'sensor', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-gnd', start: { componentId: 'sensor', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-trig', start: { componentId: 'sensor', pinName: 'TRIG' }, end: { componentId: 'arduino-uno', pinName: '9' }, color: '#22aaff' },
      { id: 'c-echo', start: { componentId: 'sensor', pinName: 'ECHO' }, end: { componentId: 'arduino-uno', pinName: '10' }, color: '#ffaa00' },
      { id: 'c-verde-pin', start: { componentId: 'arduino-uno', pinName: '11' }, end: { componentId: 'r-verde', pinName: '1' }, color: '#00ff00' },
      { id: 'c-verde', start: { componentId: 'r-verde', pinName: '2' }, end: { componentId: 'led-verde', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-amarillo-pin', start: { componentId: 'arduino-uno', pinName: '12' }, end: { componentId: 'r-amarillo', pinName: '1' }, color: '#ffaa00' },
      { id: 'c-amarillo', start: { componentId: 'r-amarillo', pinName: '2' }, end: { componentId: 'led-amarillo', pinName: 'A' }, color: '#ffaa00' },
      { id: 'c-rojo-pin', start: { componentId: 'arduino-uno', pinName: '13' }, end: { componentId: 'r-rojo', pinName: '1' }, color: '#ff0000' },
      { id: 'c-rojo', start: { componentId: 'r-rojo', pinName: '2' }, end: { componentId: 'led-rojo', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-gnd-verde', start: { componentId: 'led-verde', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-amarillo', start: { componentId: 'led-amarillo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-gnd-rojo', start: { componentId: 'led-rojo', pinName: 'C' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-m04-l03',
    title: 'M04-L3 · Robot evasor',
    description:
      'Un robot que avanza y esquiva obstáculos con un HC-SR04 y un driver L293D para dos motores. El simulador no trae motores ni chasis: cuatro LED en las salidas del driver los representan (verde = rueda adelante, rojo = rueda atrás; izquierda en OUT1 y OUT2, derecha en OUT3 y OUT4). Reto: acerca un obstáculo con el sensor y haz que el giro sea al azar. Esperado: con el camino libre los dos LED verdes están encendidos; con un obstáculo a menos de 20 cm el robot se detiene, retrocede 0,6 s y gira 0,5 s.',
    category: 'robotics',
    difficulty: 'advanced',
    boardType: 'arduino-uno',
    tags: ['moduva', 'm04', 'arduino-uno', 'robot', 'hc-sr04', 'l293d'],
    code: EVASOR_CODIGO,
    components: [
      { type: 'wokwi-hc-sr04', id: 'sensor', x: 440, y: 330, properties: { distance: '100' } },
      { type: 'wokwi-motor-driver-l293d', id: 'driver', x: 440, y: 100, properties: {} },
      ...evasorIA.componentes,
      ...evasorIAtras.componentes,
      ...evasorDA.componentes,
      ...evasorDAtras.componentes,
    ],
    wires: [
      { id: 'c-trig', start: { componentId: 'sensor', pinName: 'TRIG' }, end: { componentId: 'arduino-uno', pinName: '12' }, color: '#22aaff' },
      { id: 'c-echo', start: { componentId: 'sensor', pinName: 'ECHO' }, end: { componentId: 'arduino-uno', pinName: '11' }, color: '#ffaa00' },
      { id: 'c-sensor-vcc', start: { componentId: 'sensor', pinName: 'VCC' }, end: { componentId: 'arduino-uno', pinName: '5V' }, color: '#ff0000' },
      { id: 'c-sensor-gnd', start: { componentId: 'sensor', pinName: 'GND' }, end: { componentId: 'arduino-uno', pinName: 'GND' }, color: '#000000' },
      { id: 'c-en1', start: { componentId: 'arduino-uno', pinName: '5' }, end: { componentId: 'driver', pinName: 'EN1' }, color: '#22aaff' },
      { id: 'c-in1', start: { componentId: 'arduino-uno', pinName: '2' }, end: { componentId: 'driver', pinName: 'IN1' }, color: '#00ff00' },
      { id: 'c-in2', start: { componentId: 'arduino-uno', pinName: '3' }, end: { componentId: 'driver', pinName: 'IN2' }, color: '#ff0000' },
      { id: 'c-en2', start: { componentId: 'arduino-uno', pinName: '6' }, end: { componentId: 'driver', pinName: 'EN2' }, color: '#22aaff' },
      { id: 'c-in3', start: { componentId: 'arduino-uno', pinName: '4' }, end: { componentId: 'driver', pinName: 'IN3' }, color: '#00ff00' },
      { id: 'c-in4', start: { componentId: 'arduino-uno', pinName: '7' }, end: { componentId: 'driver', pinName: 'IN4' }, color: '#ff0000' },
      ...cablesDriver(),
      ...evasorIA.cables,
      ...evasorIAtras.cables,
      ...evasorDA.cables,
      ...evasorDAtras.cables,
    ],
  },
];
