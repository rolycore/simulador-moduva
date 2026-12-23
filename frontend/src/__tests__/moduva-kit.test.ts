import { describe, it, expect } from 'vitest';
import { isKitComponent, isKitBoard, limitToKit, KIT_BOARD_KINDS } from '../moduva/kit';

describe('piezas del kit MODUVA', () => {
  it('acepta las piezas del kit con o sin el prefijo wokwi-', () => {
    for (const tipo of [
      'wokwi-led', 'led', 'wokwi-resistor', 'wokwi-pushbutton', 'wokwi-potentiometer',
      'wokwi-photoresistor-sensor', 'wokwi-ntc-temperature-sensor', 'wokwi-servo',
      'wokwi-hc-sr04', 'wokwi-dht22', 'wokwi-buzzer', 'wokwi-arduino-uno',
    ]) {
      expect(isKitComponent(tipo), tipo).toBe(true);
    }
  });

  it('rechaza piezas que no están en el kit', () => {
    for (const tipo of ['wokwi-ili9341', 'wokwi-mpu6050', 'wokwi-ssd1306', 'velxio-bmp280', 'wokwi-neopixel', '']) {
      expect(isKitComponent(tipo), tipo).toBe(false);
    }
  });

  it('solo admite las placas Arduino Uno R3 y ESP32', () => {
    expect([...KIT_BOARD_KINDS].sort()).toEqual(['arduino-uno', 'esp32']);
    expect(isKitBoard('arduino-uno')).toBe(true);
    expect(isKitBoard('esp32')).toBe(true);
    expect(isKitBoard('arduino-mega')).toBe(false);
    expect(isKitBoard('raspberry-pi-pico')).toBe(false);
  });

  it('limitToKit filtra solo cuando el modo MODUVA está activo', () => {
    const lista = [{ id: 'led' }, { id: 'ili9341' }, { id: 'resistor-220' }];
    expect(limitToKit(lista, true).map(x => x.id)).toEqual(['led', 'resistor-220']);
    expect(limitToKit(lista, false).map(x => x.id)).toEqual(['led', 'ili9341', 'resistor-220']);
  });
});
