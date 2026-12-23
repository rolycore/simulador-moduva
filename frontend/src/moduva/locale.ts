import { MODUVA_MODE } from './config';
import { isLocale } from '../i18n/config';

/**
 * En modo MODUVA la interfaz es en español. Velxio entiende como inglés una
 * ruta sin prefijo de idioma, así que esas rutas se llevan a `/es/...`.
 * Devuelve la ruta destino, o null si no hay nada que hacer.
 */
export function moduvaLocaleRedirect(
  pathname: string,
  search: string,
  hash: string,
  active: boolean = MODUVA_MODE,
): string | null {
  if (!active) return null;
  const first = pathname.split('/').filter(Boolean)[0];
  if (isLocale(first)) return null;
  return `/es${pathname.startsWith('/') ? pathname : `/${pathname}`}${search}${hash}`;
}
