import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { moduvaLocaleRedirect } from '../moduva/locale';
import { Branding } from '../moduva/Branding';
import { SOURCE_URL } from '../moduva/config';
import { moduvaHelpItems } from '../moduva/helpMenu';
import { exportReadme } from '../moduva/readme';

describe('idioma en modo MODUVA', () => {
  it('lleva las rutas sin prefijo de idioma a /es conservando consulta y ancla', () => {
    expect(moduvaLocaleRedirect('/editor', '?a=1', '#h', true)).toBe('/es/editor?a=1#h');
    expect(moduvaLocaleRedirect('/', '', '', true)).toBe('/es/');
    expect(moduvaLocaleRedirect('/example/moduva-mco-02-l03', '', '', true)).toBe('/es/example/moduva-mco-02-l03');
  });

  it('no toca las rutas que ya traen un idioma ni lo hace fuera del modo MODUVA', () => {
    expect(moduvaLocaleRedirect('/es/editor', '', '', true)).toBeNull();
    expect(moduvaLocaleRedirect('/pt-br/editor', '', '', true)).toBeNull();
    expect(moduvaLocaleRedirect('/editor', '', '', false)).toBeNull();
  });
});

describe('marca MODUVA', () => {
  it('muestra el nombre y el enlace al código fuente (AGPL)', () => {
    const html = renderToStaticMarkup(createElement(Branding));
    expect(html).toContain('Simulador MODUVA');
    expect(html).toContain('Código fuente');
    expect(html).toContain(`href="${SOURCE_URL}"`);
    expect(SOURCE_URL.startsWith('https://github.com/')).toBe(true);
  });
});

describe('encabezado en modo MODUVA', () => {
  it('no ofrece Discord, GitHub de Velxio, cambio de idioma ni precios', async () => {
    vi.resetModules();
    vi.doMock('../moduva/config', async (original) => ({
      ...(await original<typeof import('../moduva/config')>()),
      MODUVA_MODE: true,
    }));
    const { AppHeader } = await import('../components/layout/AppHeader');
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: ['/es/editor'] }, createElement(AppHeader)),
    );
    expect(html).not.toContain('discord.gg');
    expect(html).not.toContain('davidmonterocrespo24/velxio');
    expect(html).not.toContain('pricing');
    expect(html).not.toContain('language-switcher');
    expect(html).toContain('Simulador MODUVA');
    expect(html).toContain(SOURCE_URL);
    vi.doUnmock('../moduva/config');
  });
});

describe('menú de ayuda y archivo exportado en modo MODUVA', () => {
  it('el menú de ayuda solo deja los ejemplos y el código fuente', () => {
    const items = [
      { kind: 'command', id: 'help.whatsNew', label: 'Novedades' },
      { kind: 'link', href: 'https://velxio.dev/docs', label: 'Documentation' },
      { kind: 'link', href: '/examples', label: 'Examples' },
      { kind: 'link', href: 'https://velxio.dev/pricing', label: 'Pricing' },
      { kind: 'separator' },
      { kind: 'link', href: 'https://discord.gg/3mARjJrh4E', label: 'Discord' },
    ];
    const out = moduvaHelpItems(items);
    expect(out.filter(i => i.kind === 'link').map(i => (i as { href: string }).href)).toEqual(['/examples', SOURCE_URL]);
    expect(out.some(i => i.kind === 'command')).toBe(false);
  });

  it('el README del ZIP exportado no manda a velxio.dev en modo MODUVA', () => {
    expect(exportReadme(true)).not.toContain('velxio.dev');
    expect(exportReadme(true)).toContain('Simulador MODUVA');
    expect(exportReadme(false)).toContain('https://velxio.dev');
  });
});
