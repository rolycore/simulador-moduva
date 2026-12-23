/**
 * Proyectos de partida de la ruta Innova (ESP32). Reglas de contenido en
 * ./examples-moduva.ts.
 *
 * Particularidades del simulador:
 *   - Núcleo ESP32 3.x: PWM con ledcAttach / ledcWrite (nunca ledcSetup).
 *   - La WiFi emulada es una red abierta llamada "Velxio-GUEST".
 *   - Todos los ESP32 emulados comparten la misma dirección MAC. Por eso los
 *     proyectos MQTT arman su identificador mezclando esp_random() con el
 *     reloj: dos estudiantes en la misma clase no se expulsan entre sí del broker.
 *   - El broker es público (broker.hivemq.com): cualquiera puede leer los mensajes.
 *     No se usan datos personales ni credenciales reales.
 */
import type { ExampleProject } from '../data/examples';

const GPIO_ADC_PWM_CODIGO = `// ESP32: salidas, entradas analógicas y PWM (M05, lección 1)
// LED en el GPIO 2, potenciómetro en el GPIO 34 (ADC) y LED con PWM en el GPIO 4.
// El ADC del ESP32 lee de 0 a 4095 (12 bits).

const int LED = 2;
const int POTENCIOMETRO = 34;
const int LED_PWM = 4;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  ledcAttach(LED_PWM, 5000, 8);   // pin, frecuencia (Hz), resolución (bits)
}

void loop() {
  int lectura = analogRead(POTENCIOMETRO);   // 0 a 4095
  ledcWrite(LED_PWM, lectura / 16);          // 0 a 255

  digitalWrite(LED, !digitalRead(LED));      // parpadeo de vida

  Serial.print("ADC: ");
  Serial.println(lectura);

  // TU TURNO: muestra también el voltaje (lectura * 3.3 / 4095).
  delay(250);
}
`;

const SENSOR_SERIAL_CODIGO = `// ESP32: sensor con salida serial (MIN-01, lección 4)
// Módulo de temperatura (NTC) en el GPIO 34 y módulo de luz (LDR) en el GPIO 35.

const int TEMPERATURA = 34;
const int LUZ = 35;
const float BETA = 3950.0;

void setup() {
  Serial.begin(115200);
}

float leerCelsius() {
  int lectura = analogRead(TEMPERATURA);   // 0 a 4095
  return 1.0 / (log(1.0 / (4095.0 / lectura - 1.0)) / BETA + 1.0 / 298.15) - 273.15;
}

void loop() {
  float celsius = leerCelsius();
  int luz = analogRead(LUZ);

  Serial.print("temperatura=");
  Serial.print(celsius);
  Serial.print(",luz=");
  Serial.println(luz);

  // TU TURNO: imprime "ALERTA" cuando la temperatura pase de 30 C.
  delay(1000);
}
`;

const WIFI_CODIGO = `// ESP32: conexión WiFi (M05, lección 2)
// La red del simulador se llama "Velxio-GUEST" y es abierta (sin clave).
// No escribas aquí tu red ni tu clave reales.
#include <WiFi.h>

const char* RED = "Velxio-GUEST";

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);

  Serial.print("Conectando a ");
  Serial.println(RED);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("Conectado. Mi IP: ");
  Serial.println(WiFi.localIP());
  Serial.print("Intensidad de la señal (dBm): ");
  Serial.println(WiFi.RSSI());
}

void loop() {
  // TU TURNO: avisa por el Monitor Serial si la conexión se pierde y reconéctala.
  delay(1000);
}
`;

const LED_NAVEGADOR_CODIGO = `// ESP32: LED desde el navegador (M05, lección 4)
// El ESP32 es un servidor web: la ruta /encender enciende el LED del GPIO 2
// y /apagar lo apaga. Sin salida a internet no hay página, pero el programa
// imprime las órdenes que recibe por el Monitor Serial.
#include <WiFi.h>
#include <WebServer.h>

const int LED = 2;
const char* RED = "Velxio-GUEST";

WebServer servidor(80);

void paginaInicio() {
  String pagina = "<h1>LED del ESP32</h1>";
  pagina += "<p><a href='/encender'>Encender</a></p>";
  pagina += "<p><a href='/apagar'>Apagar</a></p>";
  servidor.send(200, "text/html", pagina);
}

void encender() {
  digitalWrite(LED, HIGH);
  Serial.println("Orden: encender");
  servidor.sendHeader("Location", "/");
  servidor.send(303);
}

void apagar() {
  digitalWrite(LED, LOW);
  Serial.println("Orden: apagar");
  servidor.sendHeader("Location", "/");
  servidor.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);

  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Servidor listo en http://");
  Serial.println(WiFi.localIP());

  servidor.on("/", paginaInicio);
  servidor.on("/encender", encender);
  servidor.on("/apagar", apagar);
  servidor.begin();
}

void loop() {
  servidor.handleClient();

  // TU TURNO: agrega la ruta /parpadear que haga parpadear el LED 3 veces.
}
`;

const PANEL_WEB_CODIGO = `// ESP32: panel web con la lectura de un sensor (M05, lección 3)
// Un potenciómetro en el GPIO 34 hace de sensor. La ruta /datos responde la
// lectura en formato JSON y la página principal la muestra.
#include <WiFi.h>
#include <WebServer.h>

const int SENSOR = 34;
const char* RED = "Velxio-GUEST";

WebServer servidor(80);

void paginaInicio() {
  String pagina = "<h1>Panel del sensor</h1>";
  pagina += "<p>Lectura actual: <b>" + String(analogRead(SENSOR)) + "</b> de 4095</p>";
  pagina += "<p><a href='/'>Actualizar</a> | <a href='/datos'>Ver JSON</a></p>";
  servidor.send(200, "text/html", pagina);
}

void datos() {
  int lectura = analogRead(SENSOR);
  String json = "{\\"lectura\\":" + String(lectura) + ",\\"porcentaje\\":" + String(lectura * 100 / 4095) + "}";
  servidor.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Panel listo en http://");
  Serial.println(WiFi.localIP());

  servidor.on("/", paginaInicio);
  servidor.on("/datos", datos);
  servidor.begin();
}

void loop() {
  servidor.handleClient();

  // TU TURNO: agrega a la página un segundo dato, por ejemplo el voltaje.
}
`;

const MQTT_CODIGO = `// ESP32: MQTT, publicar y suscribirse (M06, lección 3)
// Se conecta al broker público broker.hivemq.com. Cualquiera puede leer los
// mensajes: no uses datos personales ni credenciales reales.
// Cada arranque genera su propio identificador y su propio tema, para que dos
// estudiantes no se estorben aunque ejecuten el mismo programa.
#include <WiFi.h>
#include <PubSubClient.h>

const int LED = 2;
const char* RED = "Velxio-GUEST";

WiFiClient red;
PubSubClient mqtt(red);
String prefijo;
String temaOrden;
String temaEstado;

void alRecibir(char* tema, byte* datos, unsigned int largo) {
  String mensaje;
  for (unsigned int i = 0; i < largo; i++) mensaje += (char)datos[i];

  Serial.print("Recibido en ");
  Serial.print(tema);
  Serial.print(": ");
  Serial.println(mensaje);

  if (mensaje == "on") digitalWrite(LED, HIGH);
  if (mensaje == "off") digitalWrite(LED, LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);

  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);
  while (WiFi.status() != WL_CONNECTED) delay(300);

  // Todos los ESP32 del simulador comparten la MAC: se mezcla el RNG con el reloj.
  prefijo = "moduva/" + String((uint32_t)esp_random() ^ (micros() * 2654435761u), HEX);
  temaOrden = prefijo + "/orden";
  temaEstado = prefijo + "/estado";

  Serial.print("Mi tema: ");
  Serial.println(prefijo);

  mqtt.setServer("broker.hivemq.com", 1883);
  mqtt.setCallback(alRecibir);
}

void loop() {
  if (!mqtt.connected()) {
    if (mqtt.connect(prefijo.c_str())) {
      mqtt.subscribe(temaOrden.c_str());
      Serial.println("MQTT conectado");
    } else {
      delay(2000);
      return;
    }
  }
  mqtt.loop();

  static unsigned long ultimo = 0;
  if (millis() - ultimo >= 3000) {
    ultimo = millis();
    // Publica la orden que se enviará a sí mismo: alterna on / off.
    static bool encendido = false;
    encendido = !encendido;
    mqtt.publish(temaOrden.c_str(), encendido ? "on" : "off");
    mqtt.publish(temaEstado.c_str(), encendido ? "LED encendido" : "LED apagado");
  }

  // TU TURNO: publica también el tiempo de actividad (millis() / 1000) en un tema nuevo.
}
`;

const ESTACION_IOT_CODIGO = `// ESP32: estación IoT (MIN-03, lección 4)
// Un NTC (GPIO 34) y un LDR (GPIO 35) se publican por MQTT cada 5 segundos.
// El botón del GPIO 5 (INPUT_PULLUP) enciende o apaga el LED de alerta del GPIO 2
// y lo avisa por MQTT. Broker público: no uses datos personales ni credenciales reales.
#include <WiFi.h>
#include <PubSubClient.h>

const int LED = 2;
const int BOTON = 5;
const int TEMPERATURA = 34;
const int LUZ = 35;
const float BETA = 3950.0;
const char* RED = "Velxio-GUEST";

WiFiClient red;
PubSubClient mqtt(red);
String prefijo;

float leerCelsius() {
  int lectura = analogRead(TEMPERATURA);
  return 1.0 / (log(1.0 / (4095.0 / lectura - 1.0)) / BETA + 1.0 / 298.15) - 273.15;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);

  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);
  while (WiFi.status() != WL_CONNECTED) delay(300);

  // Todos los ESP32 del simulador comparten la MAC: se mezcla el RNG con el reloj.
  prefijo = "moduva/" + String((uint32_t)esp_random() ^ (micros() * 2654435761u), HEX);
  Serial.print("Mi tema: ");
  Serial.println(prefijo);

  mqtt.setServer("broker.hivemq.com", 1883);
}

void publicar(const String& sufijo, const String& valor) {
  mqtt.publish((prefijo + "/" + sufijo).c_str(), valor.c_str());
  Serial.print(sufijo);
  Serial.print(" = ");
  Serial.println(valor);
}

void loop() {
  if (!mqtt.connected()) {
    if (!mqtt.connect(prefijo.c_str())) {
      delay(2000);
      return;
    }
    Serial.println("MQTT conectado");
  }
  mqtt.loop();

  static unsigned long ultimoDato = 0;
  if (millis() - ultimoDato >= 5000) {
    ultimoDato = millis();
    publicar("temperatura", String(leerCelsius(), 1));
    publicar("luz", String(analogRead(LUZ)));
  }

  static bool botonAntes = true;
  bool botonAhora = digitalRead(BOTON);
  if (botonAntes && !botonAhora) {
    digitalWrite(LED, !digitalRead(LED));
    publicar("alerta", digitalRead(LED) ? "on" : "off");
  }
  botonAntes = botonAhora;

  // TU TURNO: enciende la alerta sola cuando la temperatura pase de 30 C.
  delay(20);
}
`;

const DHT_SERIAL_CODIGO = `// ESP32: leer el sensor DHT (M06, lección 2)
// El simulador solo trae el DHT22. En la placa real se usa el DHT11:
// cambia DHTTYPE a DHT11 y el resto del programa queda igual.
// Pin de datos: GPIO 4.
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22  // Placa real: DHT11 (cambia DHTTYPE a DHT11)

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  delay(2000);

  float temperatura = dht.readTemperature();
  float humedad = dht.readHumidity();

  if (isnan(temperatura) || isnan(humedad)) {
    Serial.println("No se pudo leer el sensor");
    return;
  }

  Serial.print("temperatura=");
  Serial.print(temperatura, 1);
  Serial.print(",humedad=");
  Serial.println(humedad, 1);

  // TU TURNO: avisa por el Monitor Serial cuando la temperatura pase de 30 C.
}
`;

const DHT_MQTT_CODIGO = `// ESP32: DHT y MQTT (M06, lección 1)
// El simulador solo trae el DHT22. En la placa real se usa el DHT11:
// cambia DHTTYPE a DHT11 y el resto del programa queda igual.
// Publica la temperatura y la humedad por MQTT cada 5 segundos. Broker público:
// no uses datos personales ni credenciales reales.
// Cada arranque genera su propio tema, para que dos estudiantes no se estorben.
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22  // Placa real: DHT11 (cambia DHTTYPE a DHT11)

const char* RED = "Velxio-GUEST";

DHT dht(DHTPIN, DHTTYPE);
WiFiClient red;
PubSubClient mqtt(red);
String prefijo;

void publicar(const String& sufijo, const String& valor) {
  mqtt.publish((prefijo + "/" + sufijo).c_str(), valor.c_str());
  Serial.print(sufijo);
  Serial.print(" = ");
  Serial.println(valor);
}

void setup() {
  Serial.begin(115200);
  dht.begin();

  WiFi.mode(WIFI_STA);
  WiFi.begin(RED);
  while (WiFi.status() != WL_CONNECTED) delay(300);

  // Todos los ESP32 del simulador comparten la MAC: se mezcla el RNG con el reloj.
  prefijo = "moduva/" + String((uint32_t)esp_random() ^ (micros() * 2654435761u), HEX);
  Serial.print("Mi tema: ");
  Serial.println(prefijo);

  mqtt.setServer("broker.hivemq.com", 1883);
}

void loop() {
  if (!mqtt.connected()) {
    if (!mqtt.connect(prefijo.c_str())) {
      delay(2000);
      return;
    }
    Serial.println("MQTT conectado");
  }
  mqtt.loop();

  static unsigned long ultimo = 0;
  if (millis() - ultimo >= 5000) {
    ultimo = millis();
    float temperatura = dht.readTemperature();
    float humedad = dht.readHumidity();
    if (isnan(temperatura) || isnan(humedad)) {
      Serial.println("No se pudo leer el sensor");
    } else {
      publicar("temperatura", String(temperatura, 1));
      publicar("humedad", String(humedad, 1));
    }
  }

  // TU TURNO: publica también un aviso en el tema "alerta" cuando la temperatura pase de 30 C.
}
`;

export const moduvaEsp32: ExampleProject[] = [
  {
    id: 'moduva-m05-l01',
    title: 'M05-L1 · ESP32: GPIO, ADC y PWM',
    description:
      'Un ESP32 con un LED en el GPIO 2, un potenciómetro en el GPIO 34 (entrada analógica de 0 a 4095) y un LED con PWM en el GPIO 4. Reto: gira el potenciómetro, mira la lectura en el Monitor Serial y agrega el voltaje. Esperado: el LED del GPIO 2 parpadea y el del GPIO 4 brilla más cuanto más gires el potenciómetro.',
    category: 'basics',
    difficulty: 'intermediate',
    boardType: 'esp32',
    tags: ['moduva', 'm05', 'esp32', 'gpio', 'adc', 'pwm'],
    code: GPIO_ADC_PWM_CODIGO,
    components: [
      { type: 'wokwi-led', id: 'led-gpio2', x: 460, y: 20, properties: { color: 'green', pin: 2 } },
      { type: 'wokwi-resistor', id: 'r-gpio2', x: 340, y: 30, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led-pwm', x: 460, y: 120, properties: { color: 'red', pin: 4 } },
      { type: 'wokwi-resistor', id: 'r-pwm', x: 340, y: 130, properties: { value: '220' } },
      { type: 'wokwi-potentiometer', id: 'pot', x: 340, y: 240, properties: { value: 2048 } },
    ],
    wires: [
      { id: 'c-gpio2', start: { componentId: 'esp32', pinName: '2' }, end: { componentId: 'r-gpio2', pinName: '1' }, color: '#00ff00' },
      { id: 'c-gpio2-led', start: { componentId: 'r-gpio2', pinName: '2' }, end: { componentId: 'led-gpio2', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-gpio2-gnd', start: { componentId: 'led-gpio2', pinName: 'C' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pwm', start: { componentId: 'esp32', pinName: '4' }, end: { componentId: 'r-pwm', pinName: '1' }, color: '#ff0000' },
      { id: 'c-pwm-led', start: { componentId: 'r-pwm', pinName: '2' }, end: { componentId: 'led-pwm', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-pwm-gnd', start: { componentId: 'led-pwm', pinName: 'C' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'esp32', pinName: '34' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-min-01-l04',
    title: 'MIN-01 · ESP32: sensor con salida serial',
    description:
      'Un módulo de temperatura (NTC) en el GPIO 34 y un módulo de luz (LDR) en el GPIO 35, con los datos impresos como "temperatura=...,luz=...". Reto: cambia la temperatura y la luz haciendo clic en cada sensor y agrega una alerta por calor. Esperado: una línea por segundo en el Monitor Serial con la temperatura en grados Celsius y la luz de 0 a 4095.',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'esp32',
    tags: ['moduva', 'min-01', 'esp32', 'ntc', 'ldr', 'serial'],
    code: SENSOR_SERIAL_CODIGO,
    components: [
      { type: 'wokwi-ntc-temperature-sensor', id: 'ntc', x: 340, y: 40, properties: { temperature: 25 } },
      { type: 'wokwi-photoresistor-sensor', id: 'ldr', x: 340, y: 220, properties: { lux: 400 } },
    ],
    wires: [
      { id: 'c-ntc-vcc', start: { componentId: 'ntc', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-ntc-gnd', start: { componentId: 'ntc', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ntc-out', start: { componentId: 'ntc', pinName: 'OUT' }, end: { componentId: 'esp32', pinName: '34' }, color: '#ffaa00' },
      { id: 'c-ldr-vcc', start: { componentId: 'ldr', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-ldr-gnd', start: { componentId: 'ldr', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ldr-ao', start: { componentId: 'ldr', pinName: 'AO' }, end: { componentId: 'esp32', pinName: '35' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-m05-l02',
    title: 'M05-L2 · ESP32: conexión WiFi',
    description:
      'Un ESP32 que se conecta a la red WiFi del simulador (abierta, llamada "Velxio-GUEST") e imprime su dirección IP. No escribas tu red ni tu clave reales. Reto: lee el Monitor Serial y agrega un aviso para cuando se pierda la conexión. Esperado: puntos mientras conecta y luego "Conectado. Mi IP: ...".',
    category: 'communication',
    difficulty: 'intermediate',
    boardType: 'esp32',
    tags: ['moduva', 'm05', 'esp32', 'wifi'],
    code: WIFI_CODIGO,
    components: [],
    wires: [],
  },
  {
    id: 'moduva-m05-l04',
    title: 'M05-L4 · ESP32: LED desde el navegador',
    description:
      'El ESP32 funciona como servidor web: las rutas /encender y /apagar controlan el LED del GPIO 2, y cada orden se imprime en el Monitor Serial. Reto: agrega la ruta /parpadear. Esperado: tras conectar, el Monitor Serial muestra "Servidor listo en http://..." con la IP del ESP32 dentro del simulador.',
    category: 'communication',
    difficulty: 'advanced',
    boardType: 'esp32',
    tags: ['moduva', 'm05', 'esp32', 'wifi', 'servidor-web', 'led'],
    code: LED_NAVEGADOR_CODIGO,
    components: [
      { type: 'wokwi-resistor', id: 'r-led', x: 340, y: 130, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 460, y: 120, properties: { color: 'blue', pin: 2 } },
    ],
    wires: [
      { id: 'c-led-pin', start: { componentId: 'esp32', pinName: '2' }, end: { componentId: 'r-led', pinName: '1' }, color: '#22aaff' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#22aaff' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-m05-l03',
    title: 'M05-L3 · ESP32: panel web',
    description:
      'Un panel web en el ESP32 que muestra la lectura de un potenciómetro (GPIO 34) y la entrega en formato JSON en la ruta /datos. Reto: agrega un segundo dato a la página, como el voltaje. Esperado: tras conectar, el Monitor Serial muestra "Panel listo en http://..."; la lectura va de 0 a 4095.',
    category: 'communication',
    difficulty: 'advanced',
    boardType: 'esp32',
    tags: ['moduva', 'm05', 'esp32', 'wifi', 'servidor-web', 'json'],
    code: PANEL_WEB_CODIGO,
    components: [
      { type: 'wokwi-potentiometer', id: 'pot', x: 340, y: 140, properties: { value: 2048 } },
    ],
    wires: [
      { id: 'c-pot-vcc', start: { componentId: 'pot', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-pot-gnd', start: { componentId: 'pot', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-pot-sig', start: { componentId: 'pot', pinName: 'SIG' }, end: { componentId: 'esp32', pinName: '34' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-m06-l01',
    title: 'M06-L1 · ESP32: DHT y MQTT',
    description:
      'El ESP32 lee un sensor DHT22 (GPIO 4) y publica la temperatura y la humedad por MQTT cada 5 s en el broker público broker.hivemq.com. Cada arranque usa su propio tema (aparece en el Monitor Serial), así que varios estudiantes pueden ejecutarlo a la vez. El broker es público: no uses datos personales ni credenciales reales. Nota: el simulador solo trae el DHT22; en la placa real se usa el DHT11 y hay que cambiar DHTTYPE a DHT11 en el código. Reto: publica un aviso en el tema "alerta" cuando la temperatura pase de 30 C. Esperado: en el Monitor Serial aparecen "temperatura = ..." y "humedad = ..." cada 5 s; cambia los valores haciendo clic en el sensor.',
    category: 'communication',
    difficulty: 'advanced',
    boardType: 'esp32',
    libraries: ['PubSubClient', 'DHT sensor library', 'Adafruit Unified Sensor'],
    tags: ['moduva', 'm06', 'esp32', 'wifi', 'mqtt', 'pubsubclient', 'iot', 'dht22', 'dht11'],
    code: DHT_MQTT_CODIGO,
    components: [
      { type: 'wokwi-dht22', id: 'dht', x: 340, y: 120, properties: { temperature: '28', humidity: '65' } },
    ],
    wires: [
      { id: 'c-dht-vcc', start: { componentId: 'dht', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-dht-gnd', start: { componentId: 'dht', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-dht-sda', start: { componentId: 'dht', pinName: 'SDA' }, end: { componentId: 'esp32', pinName: '4' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-m06-l02',
    title: 'M06-L2 · ESP32: leer el sensor DHT',
    description:
      'El ESP32 lee la temperatura y la humedad de un sensor DHT22 (GPIO 4) y las imprime en el Monitor Serial. Nota: el simulador solo trae el DHT22; en la placa real se usa el DHT11 y hay que cambiar DHTTYPE a DHT11 en el código. Reto: cambia los valores haciendo clic en el sensor y avisa cuando la temperatura pase de 30 C. Esperado: una línea cada 2 s con "temperatura=...,humedad=...".',
    category: 'sensors',
    difficulty: 'intermediate',
    boardType: 'esp32',
    libraries: ['DHT sensor library', 'Adafruit Unified Sensor'],
    tags: ['moduva', 'm06', 'esp32', 'dht22', 'dht11', 'serial'],
    code: DHT_SERIAL_CODIGO,
    components: [
      { type: 'wokwi-dht22', id: 'dht', x: 340, y: 120, properties: { temperature: '28', humidity: '65' } },
    ],
    wires: [
      { id: 'c-dht-vcc', start: { componentId: 'dht', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-dht-gnd', start: { componentId: 'dht', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-dht-sda', start: { componentId: 'dht', pinName: 'SDA' }, end: { componentId: 'esp32', pinName: '4' }, color: '#22aaff' },
    ],
  },
  {
    id: 'moduva-m06-l03',
    title: 'M06-L3 · ESP32: MQTT',
    description:
      'El ESP32 se conecta al broker público broker.hivemq.com, se envía a sí mismo órdenes "on" y "off" por MQTT y enciende o apaga el LED del GPIO 2. Cada arranque usa su propio tema (aparece en el Monitor Serial), así que varios estudiantes pueden ejecutarlo a la vez. El broker es público: no uses datos personales ni credenciales reales. Reto: publica también el tiempo de actividad en un tema nuevo. Esperado: cada 3 s el LED cambia y el Monitor Serial muestra el mensaje recibido.',
    category: 'communication',
    difficulty: 'advanced',
    boardType: 'esp32',
    libraries: ['PubSubClient'],
    tags: ['moduva', 'm06', 'esp32', 'wifi', 'mqtt', 'pubsubclient', 'iot'],
    code: MQTT_CODIGO,
    components: [
      { type: 'wokwi-resistor', id: 'r-led', x: 340, y: 130, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 460, y: 120, properties: { color: 'green', pin: 2 } },
    ],
    wires: [
      { id: 'c-led-pin', start: { componentId: 'esp32', pinName: '2' }, end: { componentId: 'r-led', pinName: '1' }, color: '#00ff00' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#00ff00' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
    ],
  },
  {
    id: 'moduva-min-03-l04',
    title: 'MIN-03 · ESP32: estación IoT',
    description:
      'Una estación IoT: el ESP32 publica por MQTT la temperatura (NTC) y la luz (LDR) cada 5 s, y un botón enciende o apaga un LED de alerta y lo avisa. Cada arranque usa su propio tema (aparece en el Monitor Serial). El broker es público: no uses datos personales ni credenciales reales. Reto: haz que la alerta se encienda sola cuando la temperatura pase de 30 C. Esperado: en el Monitor Serial aparecen "temperatura = ..." y "luz = ..." cada 5 s, y "alerta = on/off" al presionar el botón.',
    category: 'communication',
    difficulty: 'advanced',
    boardType: 'esp32',
    libraries: ['PubSubClient'],
    tags: ['moduva', 'min-03', 'esp32', 'wifi', 'mqtt', 'pubsubclient', 'iot', 'sensores'],
    code: ESTACION_IOT_CODIGO,
    components: [
      { type: 'wokwi-ntc-temperature-sensor', id: 'ntc', x: 340, y: 20, properties: { temperature: 25 } },
      { type: 'wokwi-photoresistor-sensor', id: 'ldr', x: 340, y: 190, properties: { lux: 400 } },
      { type: 'wokwi-pushbutton', id: 'boton', x: 340, y: 360, properties: { color: 'green' } },
      { type: 'wokwi-resistor', id: 'r-led', x: 520, y: 130, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led', x: 640, y: 120, properties: { color: 'red', pin: 2 } },
    ],
    wires: [
      { id: 'c-ntc-vcc', start: { componentId: 'ntc', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-ntc-gnd', start: { componentId: 'ntc', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ntc-out', start: { componentId: 'ntc', pinName: 'OUT' }, end: { componentId: 'esp32', pinName: '34' }, color: '#ffaa00' },
      { id: 'c-ldr-vcc', start: { componentId: 'ldr', pinName: 'VCC' }, end: { componentId: 'esp32', pinName: '3V3' }, color: '#ff0000' },
      { id: 'c-ldr-gnd', start: { componentId: 'ldr', pinName: 'GND' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-ldr-ao', start: { componentId: 'ldr', pinName: 'AO' }, end: { componentId: 'esp32', pinName: '35' }, color: '#22aaff' },
      { id: 'c-boton-pin', start: { componentId: 'esp32', pinName: '5' }, end: { componentId: 'boton', pinName: '1.l' }, color: '#00ff00' },
      { id: 'c-boton-gnd', start: { componentId: 'boton', pinName: '2.l' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
      { id: 'c-led-pin', start: { componentId: 'esp32', pinName: '2' }, end: { componentId: 'r-led', pinName: '1' }, color: '#ff0000' },
      { id: 'c-led', start: { componentId: 'r-led', pinName: '2' }, end: { componentId: 'led', pinName: 'A' }, color: '#ff0000' },
      { id: 'c-led-gnd', start: { componentId: 'led', pinName: 'C' }, end: { componentId: 'esp32', pinName: 'GND' }, color: '#000000' },
    ],
  },
];
