// Medición: GPIO, ADC y PWM en ESP32 (núcleo 3.x: ledcAttach, nunca ledcSetup).
const int LED = 2;
const int ADC_PIN = 34;
const int PWM_PIN = 4;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  ledcAttach(PWM_PIN, 5000, 8);
}

void loop() {
  int v = analogRead(ADC_PIN);
  ledcWrite(PWM_PIN, v >> 4);
  digitalWrite(LED, !digitalRead(LED));
  Serial.printf("adc=%d\n", v);
  delay(250);
}
