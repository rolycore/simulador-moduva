/**
 * Modo MODUVA: se activa al compilar con VITE_MODUVA_MODE=true.
 * Limita la paleta al kit, arranca en español y quita enlaces comerciales.
 */
export const MODUVA_MODE: boolean = import.meta.env.VITE_MODUVA_MODE === 'true';

/** Código fuente de este fork (AGPLv3 obliga a ofrecerlo a quien usa el simulador). */
export const SOURCE_URL = 'https://github.com/rolycore/simulador-moduva';

export const BRAND_NAME = 'Simulador MODUVA';
