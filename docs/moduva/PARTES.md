# Piezas del kit MODUVA y su equivalente en el simulador

Tabla de correspondencia entre el kit físico y las piezas del selector de Velxio (`frontend/public/components-metadata.json`). La lista aceptada está en `frontend/src/moduva/kit.ts`.

| Pieza del kit | Id en el selector | Observación |
|---|---|---|
| Protoboard | `breadboard`, `breadboard-mini` | |
| LED | `led` | |
| Resistencias | `resistor` y variantes (`resistor-220`, `resistor-1k`, `resistor-10k`, ...) | |
| Pulsador | `pushbutton` | |
| Zumbador (buzzer) | `buzzer` | |
| Potenciómetro | `potentiometer` | |
| LDR | `photoresistor-sensor` | |
| Sensor de temperatura | `ntc-temperature-sensor` | Termistor NTC. |
| Servomotor | `servo` | |
| Sensor ultrasónico HC-SR04 | `hc-sr04` | |
| Driver de motor | `motor-driver-l293d` | |
| ESP32 DevKit | placa `esp32` | WiFi y MQTT emulados; sin BLE ni Bluetooth clásico. |
| Arduino Uno R3 | placa `arduino-uno` | Se simula en el navegador. |
| DHT11 | `dht22` | **Brecha:** Velxio solo ofrece el DHT22. Misma conexión y librería (`DHT`), con tipo `DHT22` en el sketch. |
| Motor DC | (no hay pieza equivalente) | **Brecha por resolver en la Tarea 8:** el selector no trae motor DC. Opciones: representarlo con una carga que el estudiante vea (LED o servo) y avisarlo en la descripción del proyecto. |
| Chasis de dos motores | (no hay pieza equivalente) | **Brecha por resolver en la Tarea 8:** el robot evasor se simula con el sensor y las salidas del driver, sin chasis. |
