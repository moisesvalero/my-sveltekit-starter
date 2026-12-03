import { describe, expect, it } from 'vitest';
import { applySecurityHeaders } from './security-headers';

describe('security headers', () => {
  it('aplica cabeceras clave en produccion', () => {
    const headers = new Headers();
    applySecurityHeaders(headers, { building: false, dev: false, pathname: '/' });

    expect(headers.get('Content-Security-Policy')).toContain("default-src 'self'");
    expect(headers.get('Content-Security-Policy')).not.toContain('typebot.io');
    expect(headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
    expect(headers.get('X-Frame-Options')).toBe('DENY');
    expect(headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(headers.get('Permissions-Policy')).toContain('payment=(self)');
    expect(headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
  });

  it('permite cross-origin en assets publicos de Open Graph', () => {
    const ogHeaders = new Headers();
    applySecurityHeaders(ogHeaders, { building: false, dev: false, pathname: '/api/og' });
    expect(ogHeaders.get('Cross-Origin-Resource-Policy')).toBe('cross-origin');
  });

  it('omite cabeceras durante building', () => {
    const headers = new Headers();
    applySecurityHeaders(headers, { building: true, dev: false, pathname: '/' });

    expect(headers.has('Content-Security-Policy')).toBe(false);
    expect(headers.has('Cross-Origin-Embedder-Policy')).toBe(false);
  });

  it('aplica immutable solo a bundles bajo /_app/immutable/', () => {
    const immutableHeaders = new Headers();
    applySecurityHeaders(immutableHeaders, {
      building: false,
      dev: false,
      pathname: '/_app/immutable/entry/app.js'
    });
    expect(immutableHeaders.get('Cache-Control')).toContain('immutable');

    const staticHeaders = new Headers();
    applySecurityHeaders(staticHeaders, {
      building: false,
      dev: false,
      pathname: '/favicon.svg'
    });
    expect(staticHeaders.get('Cache-Control')).not.toContain('immutable');
    expect(staticHeaders.get('Cache-Control')).toContain('stale-while-revalidate');
  });
});
