import { describe, expect, it } from 'vitest';
import en from './en.json';
import es from './es.json';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe('i18n dictionary parity', () => {
  it('keeps identical key sets between es.json and en.json', () => {
    const esKeys = flattenKeys(es as unknown as Record<string, unknown>);
    const enKeys = flattenKeys(en as unknown as Record<string, unknown>);

    expect(esKeys).toEqual(enKeys);
  });
});
