import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { moduvaExamples } from '../moduva/examples-moduva';
import { getExampleById } from '../data/examples';
import { isKitComponent } from '../moduva/kit';

const ids: string[] = JSON.parse(
  readFileSync(new URL('../moduva/catalogo-ids.json', import.meta.url), 'utf8'),
);

describe('proyectos de partida MODUVA', () => {
  it('cada ejemplo tiene un id con el formato moduva-<mco|min>-NN-lNN y no se repite', () => {
    const vistos = new Set<string>();
    for (const e of moduvaExamples) {
      expect(e.id, e.id).toMatch(/^moduva-(mco|min)-\d\d-l\d\d$/);
      expect(vistos.has(e.id), `repetido ${e.id}`).toBe(false);
      vistos.add(e.id);
    }
  });

  it('el conjunto de ejemplos coincide con catalogo-ids.json', () => {
    expect(moduvaExamples.map(e => e.id).sort()).toEqual([...ids].sort());
    expect(ids).toEqual([...ids].sort());
  });

  it('usa solo placas Uno o ESP32 y piezas del kit', () => {
    for (const e of moduvaExamples) {
      expect(['arduino-uno', 'esp32'], e.id).toContain(e.boardType);
      for (const c of e.components) expect(isKitComponent(c.type), `${e.id}: ${c.type}`).toBe(true);
    }
  });

  it('los cables unen componentes y pines que existen', () => {
    for (const e of moduvaExamples) {
      // La placa la crea boardType: sus cables usan su id sin que figure en components.
      const componentes = new Set([e.boardType, ...e.components.map(c => c.id)]);
      expect(new Set(e.components.map(c => c.id)).size, `${e.id}: ids de componentes repetidos`).toBe(e.components.length);
      for (const w of e.wires) {
        expect(componentes.has(w.start.componentId), `${e.id}: ${w.id} inicio`).toBe(true);
        expect(componentes.has(w.end.componentId), `${e.id}: ${w.id} fin`).toBe(true);
      }
    }
  });

  it('el código tiene setup y loop, una zona TU TURNO y no usa ledcSetup', () => {
    for (const e of moduvaExamples) {
      expect(e.code, e.id).toMatch(/void\s+setup\s*\(/);
      expect(e.code, e.id).toMatch(/void\s+loop\s*\(/);
      expect(e.code, e.id).toContain('TU TURNO');
      expect(e.code, e.id).not.toContain('ledcSetup');
    }
  });

  it('la descripción está en español y plantea el reto', () => {
    for (const e of moduvaExamples) {
      expect(e.description, e.id).toMatch(/Reto:/);
      expect(e.title.length, e.id).toBeGreaterThan(5);
    }
  });

  it('los ejemplos están registrados en la galería de Velxio', () => {
    for (const e of moduvaExamples) expect(getExampleById(e.id), e.id).toBeDefined();
  });

  it('son 28 proyectos: 21 con Arduino Uno y 7 con ESP32', () => {
    expect(moduvaExamples).toHaveLength(28);
    expect(moduvaExamples.filter(e => e.boardType === 'arduino-uno')).toHaveLength(21);
    const esp = moduvaExamples.filter(e => e.boardType === 'esp32');
    expect(esp).toHaveLength(7);
    for (const e of esp) expect(e.id, e.id).toMatch(/^moduva-min-/);
    for (const e of moduvaExamples.filter(e => e.boardType === 'arduino-uno')) {
      expect(e.id, e.id).toMatch(/^moduva-mco-/);
    }
  });

  it('los proyectos con PubSubClient arman su identificador con esp_random y piden la librería', () => {
    const mqtt = moduvaExamples.filter(e => e.code.includes('PubSubClient'));
    expect(mqtt.length).toBeGreaterThanOrEqual(2);
    for (const e of mqtt) {
      expect(e.code, e.id).toContain('esp_random');
      expect(e.libraries, e.id).toContain('PubSubClient');
      expect(e.description, e.id).toMatch(/credenciales reales/);
    }
  });

  it('cada librería incluida en el código está declarada en libraries (el compilador no trae Servo ni PubSubClient)', () => {
    const conocidas: Record<string, string> = { 'Servo.h': 'Servo', 'PubSubClient.h': 'PubSubClient' };
    for (const e of moduvaExamples) {
      for (const [cabecera, libreria] of Object.entries(conocidas)) {
        if (e.code.includes('#include <' + cabecera + '>')) {
          expect(e.libraries, e.id + ' necesita ' + libreria).toContain(libreria);
        }
      }
    }
  });

  it('el PWM del ESP32 usa la API del núcleo 3.x', () => {
    for (const e of moduvaExamples.filter(e => e.boardType === 'esp32' && /ledc/.test(e.code))) {
      expect(e.code, e.id).toContain('ledcAttach(');
    }
  });

  it('el proyecto con falla no revela la causa en la descripción', () => {
    const falla = moduvaExamples.find(e => e.id === 'moduva-mco-01-l04')!;
    expect(falla.description).not.toMatch(/polaridad|invertid|ánodo|anodo|cátodo|catodo/i);
    expect(falla.description).toMatch(/Reto:/);
  });

  it('todo cable de un proyecto con driver L293D conecta alimentación y tierra', () => {
    for (const e of moduvaExamples.filter(e => e.components.some(c => c.type === 'wokwi-motor-driver-l293d'))) {
      const pinesDriver = e.wires.flatMap(w => [w.start, w.end]).filter(p => p.componentId === 'driver').map(p => p.pinName);
      for (const pin of ['VCC1', 'VCC2', 'GND.1', 'GND.2', 'GND.3', 'GND.4']) {
        expect(pinesDriver, e.id + ' ' + pin).toContain(pin);
      }
    }
  });
});
