import { SOURCE_URL } from './config';

/** Menú Ayuda en modo MODUVA: solo los ejemplos y el código fuente (AGPL). */
export function moduvaHelpItems<T extends { kind: string }>(
  items: readonly T[],
): Array<T | { kind: 'link'; href: string; label: string }> {
  const kept = items.filter(
    item => item.kind === 'link' && (item as unknown as { href: string }).href === '/examples',
  );
  return [...kept, { kind: 'link', href: SOURCE_URL, label: 'Código fuente (AGPL)' }];
}
