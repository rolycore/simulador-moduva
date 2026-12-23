import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { moduvaExamples } from '../moduva/examples-moduva';
import { getExampleById } from '../data/examples';
import { isKitComponent } from '../moduva/kit';

const ids: string[] = JSON.parse(
  readFileSync(new URL('../moduva/catalogo-ids.json', import.meta.url), 'utf8'),
);

// Proyectos que ya no están vinculados a ninguna lección del currículo en vivo: quedan en el fork con su id antiguo.
const HUERFANOS = [
  'moduva-mco-02-l04', 'moduva-mco-03-l04', 'moduva-mco-04-l01', 'moduva-mco-04-l02', 'moduva-mco-04-l03',
  'moduva-mco-04-l04', 'moduva-mco-05-l01', 'moduva-mco-05-l04', 'moduva-mco-06-l01', 'moduva-mco-06-l02',
  'moduva-mco-06-l04', 'moduva-mco-08-l03', 'moduva-mco-08-l04', 'moduva-min-01-l04', 'moduva-min-03-l04',
];

describe('proyectos de partida MODUVA', () => {
  it('cada ejemplo tiene un id moduva-mNN-lNN (vinculado a una lección) o su id antiguo, y no se repite', () => {
    const vistos = new Set<string>();
    for (const e of moduvaExamples) {
      expect(e.id, e.id).toMatch(/^moduva-(m\d\d-l\d\d|(mco|min)-\d\d-l\d\d)$/);
      expect(vistos.has(e.id), `repetido ${e.id}`).toBe(false);
      vistos.add(e.id);
    }
  });

  it('catalogo-ids.json lista los 15 proyectos vinculados a una lección y el resto son huérfanos conocidos', () => {
    expect(ids).toHaveLength(15);
    expect(ids).toEqual([...ids].sort());
    for (const id of ids) expect(id, id).toMatch(/^moduva-m\d\d-l\d\d$/);
    const todos = moduvaExamples.map(e => e.id);
    for (const id of ids) expect(todos, id).toContain(id);
    const sinVincular = todos.filter(id => !ids.includes(id)).sort();
    expect(sinVincular).toEqual([...HUERFANOS].sort());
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

  it('son 30 proyectos: 15 vinculados (8 Uno en M01-M04, 7 ESP32 en M05-M06) y 15 huérfanos', () => {
    expect(moduvaExamples).toHaveLength(30);
    const vinculados = moduvaExamples.filter(e => ids.includes(e.id));
    expect(vinculados).toHaveLength(15);
    for (const e of vinculados) {
      const modulo = Number(/moduva-m(\d\d)-/.exec(e.id)![1]);
      expect(e.boardType, e.id).toBe(modulo <= 4 ? 'arduino-uno' : 'esp32');
      expect(e.title, e.id).toMatch(/^M\d\d-L\d · /);
    }
    expect(vinculados.filter(e => e.boardType === 'arduino-uno')).toHaveLength(8);
    expect(vinculados.filter(e => e.boardType === 'esp32')).toHaveLength(7);
    expect(moduvaExamples.filter(e => e.boardType === 'arduino-uno')).toHaveLength(21);
  });

  it('los proyectos vinculados ya no nombran los códigos antiguos MCO-NN o MIN-NN', () => {
    for (const e of moduvaExamples.filter(e => ids.includes(e.id))) {
      expect(e.code, e.id).not.toMatch(/\b(MCO|MIN)-\d\d/);
      expect(e.title, e.id).not.toMatch(/\b(MCO|MIN)-\d\d/);
      expect(e.tags?.join(' '), e.id).not.toMatch(/\b(mco|min)-\d\d/);
    }
  });

  it('el encabezado del ejemplo WiFi dice M05, lección 2', () => {
    const wifi = moduvaExamples.find(e => e.id === 'moduva-m05-l02')!;
    expect(wifi.code.split('\n')[0]).toContain('(M05, lección 2)');
    expect(wifi.title).toMatch(/^M05-L2 · /);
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

  it('cada librería incluida en el código está declarada en libraries (el compilador no trae Servo, PubSubClient ni DHT)', () => {
    const conocidas: Record<string, string> = { 'Servo.h': 'Servo', 'PubSubClient.h': 'PubSubClient', 'DHT.h': 'DHT sensor library' };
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
    const falla = moduvaExamples.find(e => e.id === 'moduva-m01-l02')!;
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
  it('M06-L1 y M06-L2 usan el DHT22 y avisan, en el código y en la descripción, que la placa real lleva DHT11', () => {
    for (const id of ['moduva-m06-l01', 'moduva-m06-l02']) {
      const e = moduvaExamples.find(x => x.id === id)!;
      expect(e.boardType, id).toBe('esp32');
      expect(e.components.map(c => c.type), id).toContain('wokwi-dht22');
      expect(e.libraries, id).toEqual(expect.arrayContaining(['DHT sensor library', 'Adafruit Unified Sensor']));
      expect(e.code, id).toMatch(/#define\s+DHTTYPE\s+DHT22/);
      expect(e.code, id).toMatch(/DHT11[^\n]*DHTTYPE|DHTTYPE[^\n]*DHT11/);
      expect(e.description, id).toMatch(/DHT11/);
      expect(e.description, id).toMatch(/DHTTYPE/);
    }
  });

  it('M06-L1 publica por MQTT la temperatura y la humedad del DHT22', () => {
    const e = moduvaExamples.find(x => x.id === 'moduva-m06-l01')!;
    expect(e.libraries).toContain('PubSubClient');
    expect(e.code).toContain('humedad');
    expect(e.code).toContain('temperatura');
  });

  it('M01-L4 agrega un potenciómetro al ejemplo de pulsadores', () => {
    const e = moduvaExamples.find(x => x.id === 'moduva-m01-l04')!;
    expect(e.components.map(c => c.type)).toContain('wokwi-potentiometer');
    expect(e.code).toContain('analogRead(A0)');
    expect(e.code).toContain('analogWrite(');
    expect(e.description).toMatch(/potenciómetro/);
  });

  it('M03-L1 avisa que el robot real usa el driver DRV8833 y que el cableado cambia', () => {
    const e = moduvaExamples.find(x => x.id === 'moduva-m03-l01')!;
    expect(e.description).toMatch(/DRV8833/);
    expect(e.description).toMatch(/cableado/);
    expect(e.code).toMatch(/DRV8833/);
  });

  it('los proyectos sin lección conservan su id antiguo y siguen abriendo', () => {
    for (const id of HUERFANOS) expect(getExampleById(id), id).toBeDefined();
  });
  it('el Monitor Serial del Uno muestra los bytes como latin1: sus textos impresos no llevan tildes ni ñ', () => {
    for (const e of moduvaExamples.filter(e => e.boardType === 'arduino-uno')) {
      const textos = [...e.code.matchAll(/Serial\.(?:print|println)\(\s*"([^"]*)"/g)].map(m => m[1]);
      for (const t of textos) expect(t, `${e.id}: "${t}"`).toMatch(/^[\x20-\x7e]*$/);
    }
  });
});
