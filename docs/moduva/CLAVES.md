# Claves para docentes

Este archivo es solo para docentes. Aquí están las respuestas de los proyectos de diagnóstico: la `description` de cada proyecto pide encontrar la falla y no revela la causa.

No lo enlaces desde la plataforma de estudiantes.

## moduva-m01-l02 · Circuito con falla (M01, lección 2)

**Síntoma.** El programa es correcto (el pin 13 alterna HIGH y LOW cada 500 ms), pero el LED nunca enciende.

**Causa.** El LED está con la polaridad invertida. El cable que sale de la resistencia llega al cátodo (`C`, el lado plano) y el ánodo (`A`) va a GND. Un LED solo conduce cuando la corriente entra por el ánodo, así que con este cableado queda bloqueado aunque el pin esté en HIGH.

**Corrección.** Cambiar los dos extremos del LED: la resistencia va al ánodo (`A`) y el cátodo (`C`) va a GND. En el proyecto equivale a mover el cable `cable-resistencia` de `led.C` a `led.A`, y el cable `cable-gnd` de `led.A` a `led.C`. Con eso el LED parpadea 0,5 s encendido y 0,5 s apagado.

**Cómo guiar al estudiante sin dar la respuesta.**

1. Pedir que siga con el dedo el recorrido de la corriente: pin 13, resistencia, LED, GND.
2. Preguntar qué pata del LED es la larga (ánodo) y a dónde está conectada.
3. Recordar que el LED es un diodo: deja pasar la corriente en un solo sentido.
