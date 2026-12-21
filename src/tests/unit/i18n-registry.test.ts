import { describe, expect, it } from 'vitest';
import { ALL_TEST_IDS } from '../../core/analytics';
import { interpolate, SUPPORTED_LOCALES } from '../../core/i18n';
import { enUS } from '../../core/i18n/en-US';
import { PILLAR_ORDER } from '../../core/types';
import { getStandardCircuitTests, TEST_REGISTRY } from '../registry';

function flattenKeys(obj: unknown, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof obj === 'string') {
    out[prefix] = obj;
    return out;
  }
  if (Array.isArray(obj) || obj === null || typeof obj !== 'object') {
    return out;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const next = prefix ? `${prefix}.${k}` : k;
    Object.assign(out, flattenKeys(v, next));
  }
  return out;
}

function extractPlaceholders(str: string): string[] {
  return Array.from(str.matchAll(/\{(\w+)\}/g), (m) => m[1]).sort();
}

describe('i18n Parity & Community Translation Validation', () => {
  const baseKeys = flattenKeys(enUS);

  it('enforces 100% key and {placeholder} parity across every registered locale', () => {
    expect(SUPPORTED_LOCALES.length).toBeGreaterThanOrEqual(2);

    for (const loc of SUPPORTED_LOCALES) {
      const targetKeys = flattenKeys(loc.dictionary);

      for (const [key, baseVal] of Object.entries(baseKeys)) {
        expect(targetKeys, `Missing key "${key}" in locale ${loc.code}`).toHaveProperty(key);
        expect(
          targetKeys[key].trim().length,
          `Empty translation for "${key}" in locale ${loc.code}`,
        ).toBeGreaterThan(0);

        const baseVars = extractPlaceholders(baseVal);
        const targetVars = extractPlaceholders(targetKeys[key]);
        expect(
          targetVars,
          `Mismatched placeholders for "${key}" in locale ${loc.code}`,
        ).toEqual(baseVars);
      }

      // Also check reverse (no stray keys absent in enUS)
      for (const key of Object.keys(targetKeys)) {
        expect(baseKeys, `Extra untranslated key "${key}" in locale ${loc.code}`).toHaveProperty(
          key,
        );
      }

      // Linguistic game banks requirements (documented in CONTRIBUTING_I18N.md)
      expect(loc.dictionary.verbalWords.length).toBeGreaterThanOrEqual(60);
      expect(new Set(loc.dictionary.verbalWords).size).toBe(loc.dictionary.verbalWords.length);
      expect(loc.dictionary.typingSentences.length).toBeGreaterThanOrEqual(12);
    }
  });

  it('interpolates template variables cleanly', () => {
    expect(interpolate('Top {value}%', { value: 12 })).toBe('Top 12%');
    expect(interpolate('Stage {current} of {total}', { current: 2, total: 6 })).toBe('Stage 2 of 6');
  });
});

describe('Modular Plugin Test Registry Integrity', () => {
  it('registers all 30 unique tests balanced cleanly (5 per pillar) across all 6 cognitive pillars', () => {
    expect(TEST_REGISTRY).toHaveLength(30);
    const ids = TEST_REGISTRY.map((t) => t.id);
    expect(new Set(ids).size).toBe(30);
    expect([...ids].sort()).toEqual([...ALL_TEST_IDS].sort());

    const representedPillars = new Set(TEST_REGISTRY.map((t) => t.pillar));
    expect(representedPillars.size).toBe(PILLAR_ORDER.length);
    for (const pillar of PILLAR_ORDER) {
      expect(TEST_REGISTRY.filter((t) => t.pillar === pillar)).toHaveLength(5);
    }
    for (const mod of TEST_REGISTRY) {
      expect(mod.citation.trim().length).toBeGreaterThan(0);
    }
  });

  it('includes exactly one flagship test per pillar in the Standard Circuit', () => {
    const standard = getStandardCircuitTests();
    expect(standard).toHaveLength(6);
    const pillars = new Set(standard.map((t) => t.pillar));
    expect(pillars.size).toBe(6);
  });

  it('ensures every registered test has localized copy and a valid unitKey in all supported locales', () => {
    for (const loc of SUPPORTED_LOCALES) {
      const validUnits = new Set(Object.keys(loc.dictionary.units));
      for (const mod of TEST_REGISTRY) {
        const copy = loc.dictionary.tests[mod.id];
        expect(copy, `Missing test copy for ${mod.id} in ${loc.code}`).toBeDefined();
        expect(copy.name.length).toBeGreaterThan(0);
        expect(copy.shortDesc.length).toBeGreaterThan(0);
        expect(copy.instructions.length).toBeGreaterThan(0);
        expect(copy.controls.length).toBeGreaterThan(0);
        expect(validUnits.has(mod.unitKey), `Invalid unitKey "${mod.unitKey}" on ${mod.id}`).toBe(
          true,
        );
      }
    }
  });
});
