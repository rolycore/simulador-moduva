// Medición: MQTT contra un broker público desde el ESP32 (PubSubClient).
#include <WiFi.h>
#include <PubSubClient.h>

WiFiClient red;
PubSubClient mqtt(red);
String id;

void alRecibir(char* t, byte* p, unsigned int n) {
  Serial.printf("MQTT recibido en %s (%u bytes)\n", t, n);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("Velxio-GUEST");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  // Todos los ESP32 emulados comparten la misma MAC: se mezcla el reloj y el RNG.
  id = String((uint32_t)esp_random() ^ (micros() * 2654435761u), HEX);
  mqtt.setServer("broker.hivemq.com", 1883);
  mqtt.setCallback(alRecibir);
}

void loop() {
  if (!mqtt.connected()) {
    if (mqtt.connect(("medida-" + id).c_str())) {
      mqtt.subscribe(("moduva/medida/" + id).c_str());
      Serial.println("MQTT connected");
    } else {
      delay(2000);
      return;
    }
  }
  mqtt.publish(("moduva/medida/" + id).c_str(), "hola");
  mqtt.loop();
  delay(3000);
}
