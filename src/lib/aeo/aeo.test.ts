import { describe, expect, it } from 'vitest';
import { isNotAcceptable, prefersMarkdown } from './accept';
import { buildFullSiteMarkdown } from './builders/full-site';
import { buildHomeMarkdown } from './builders/home';
import { appendHtmlAeoHeaders, markdownTwinHeaders } from './headers';
import { htmlPathFromMdUrl, markdownTwinPath, normalizePathname } from './paths';

describe('AEO content negotiation and builders', () => {
  it('parses Accept headers for markdown preference', () => {
    expect(prefersMarkdown('text/markdown')).toBe(true);
    expect(prefersMarkdown('text/markdown;q=0.9, text/html;q=0.8')).toBe(true);
    expect(prefersMarkdown('text/html, application/xhtml+xml, */*;q=0.8')).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);
  });

  it('flags unacceptable Accept headers cleanly', () => {
    expect(isNotAcceptable('application/json')).toBe(true);
    expect(isNotAcceptable('text/html')).toBe(false);
    expect(isNotAcceptable('text/markdown')).toBe(false);
    expect(isNotAcceptable('*/*')).toBe(false);
  });

  it('maps HTML paths to and from markdown twin URLs', () => {
    expect(normalizePathname('/components/')).toBe('/components');
    expect(markdownTwinPath('/')).toBe('/index.md');
    expect(markdownTwinPath('/components')).toBe('/components.md');
    expect(htmlPathFromMdUrl('/index.md')).toBe('/');
    expect(htmlPathFromMdUrl('/components.md')).toBe('/components');
    expect(htmlPathFromMdUrl('/components')).toBeNull();
  });

  it('avoids CDN cache poisoning in markdown headers and preserves existing Vary on HTML', () => {
    const mdHeaders = markdownTwinHeaders('# Hello');
    expect(mdHeaders.get('Cache-Control')).toContain('private');
    expect(mdHeaders.get('Vary')).toContain('Accept-Language');
    expect(mdHeaders.get('Vary')).toContain('Cookie');

    const htmlHeaders = new Headers({ Vary: 'Accept-Encoding' });
    appendHtmlAeoHeaders(htmlHeaders, '/index.md');
    expect(htmlHeaders.get('Vary')).toContain('Accept-Encoding');
    expect(htmlHeaders.get('Vary')).toContain('Accept');
    expect(htmlHeaders.get('Link')).toContain('/index.md');
  });

  it('builds complete home markdown without missing feature keys', () => {
    const mdEs = buildHomeMarkdown('es', 'https://example.com');
    const mdEn = buildHomeMarkdown('en', 'https://example.com');

    expect(mdEs).not.toContain('- **** —');
    expect(mdEn).not.toContain('- **** —');
    expect(mdEs).toContain('Optimizado para Agentes IA');
    expect(mdEn).toContain('AI-Agent Ready');
  });

  it('omits .md twin links in /llms-full.txt for pages with aeoTwin: false', () => {
    const fullSite = buildFullSiteMarkdown('es');

    expect(fullSite).toContain('/index.md');
    expect(fullSite).toContain('/components.md');
    expect(fullSite).toContain('/politica-cookies');
    expect(fullSite).not.toContain('/politica-cookies.md');
  });
});
