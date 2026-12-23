/**
 * Modo MODUVA: se activa al compilar con VITE_MODUVA_MODE=true.
 * Limita la paleta al kit, arranca en español y quita enlaces comerciales.
 */
export const MODUVA_MODE: boolean = import.meta.env.VITE_MODUVA_MODE === 'true';
