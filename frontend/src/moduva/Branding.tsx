import { BRAND_NAME, SOURCE_URL } from './config';

/** Nombre del simulador y enlace al código fuente (AGPLv3). */
export function Branding() {
  return (
    <span className="moduva-brand" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
      <span className="header-title">{BRAND_NAME}</span>
      <a
        href={SOURCE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="header-nav-link"
        style={{ fontSize: 12 }}
      >
        Código fuente (AGPL)
      </a>
    </span>
  );
}
