import { MODUVA_MODE } from './config';

/** Texto de wokwi-project.txt dentro del ZIP que exporta el simulador. */
export function exportReadme(active: boolean = MODUVA_MODE): string {
  return active
    ? 'Exportado desde el Simulador MODUVA\n\nImporta este ZIP en el simulador para volver a abrir tu proyecto.\n'
    : 'Exported from Velxio\n\nSimulate this project on https://velxio.dev\n';
}
