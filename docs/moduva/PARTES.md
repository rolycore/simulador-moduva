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
| Driver de motor | `motor-driver-l293d` | **Brecha:** el robot real usa el DRV8833 y el simulador solo ofrece el L293D. El cableado cambia (el DRV8833 no tiene pin de habilitación: PWM en los pines de entrada). El proyecto `moduva-m03-l01` lo avisa en la descripción y en el código. |
| ESP32 DevKit | placa `esp32` | WiFi y MQTT emulados; sin BLE ni Bluetooth clásico. |
| Arduino Uno R3 | placa `arduino-uno` | Se simula en el navegador. |
| DHT11 | `dht22` | **Brecha:** Velxio solo ofrece el DHT22. Misma conexión y librería (`DHT`), con tipo `DHT22` en el sketch. |
| Motor DC | (no hay pieza equivalente) | **Resuelto en la Tarea 8:** el selector no trae motor DC. Con el driver `motor-driver-l293d` cada salida (OUT1..OUT4) alimenta un LED con su resistencia de 220 Ω: LED verde = el motor gira adelante, LED rojo = atrás. La `description` de cada proyecto lo avisa. El driver sí simula sus salidas (sigue a IN y EN, incluido el PWM). |
| Chasis de dos motores | (no hay pieza equivalente) | **Resuelto en la Tarea 8:** el robot evasor (`moduva-m04-l03`) usa el HC-SR04 y el driver con cuatro LED (dos por rueda), sin chasis. La `description` lo avisa. |
