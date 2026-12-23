// Medición: WiFi emulada y petición HTTP desde el ESP32.
#include <WiFi.h>
#include <HTTPClient.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("Velxio-GUEST");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.printf("\nWiFi conectada, IP %s\n", WiFi.localIP().toString().c_str());
}

void loop() {
  HTTPClient http;
  http.begin("http://example.com/");
  int codigo = http.GET();
  Serial.printf("HTTP status %d\n", codigo);
  http.end();
  delay(5000);
}
