// Medición: semáforo de tres LED en un Arduino Uno R3 (pines 11, 12 y 13).
const int ROJO = 13, AMARILLO = 12, VERDE = 11;

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  Serial.begin(9600);
}

void fase(int pin, const char* nombre, int ms) {
  digitalWrite(pin, HIGH);
  Serial.println(nombre);
  delay(ms);
  digitalWrite(pin, LOW);
}

void loop() {
  fase(VERDE, "verde", 2000);
  fase(AMARILLO, "amarillo", 800);
  fase(ROJO, "rojo", 2000);
}
