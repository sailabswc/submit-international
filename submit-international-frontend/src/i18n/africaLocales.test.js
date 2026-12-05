import { describe, expect, it } from 'vitest';
import { africaTranslations, getAfricaText, getNavigationText, isRtlLocale, localeOptions } from './africaLocales';

const southAfricanLocales = ['en-ZA','af-ZA','zu-ZA','xh-ZA','nso-ZA','tn-ZA','st-ZA','ts-ZA','ss-ZA','ve-ZA','nr-ZA'];
const requiredAfricaKeys = ['eyebrow','title','subtitle','countries','search','selected','coverage','legal','sources','languages','save','saved','loading','error','notice','draft','baseline','pending','none','domains','formation','tax','payroll','labour','privacy','aml','accounting','sector','enforcement','issues','translation','translated','fallback','legalNotice'];
const requiredNavigationKeys = ['dashboard','compliance','africa','calendar','filings','risk','roadmap','audit','industry','vault','integrations','whatsapp','emma','settings','profile','logout'];

describe('African locale foundations', () => {
  it('provides distinct locale options for all 11 South African official languages', () => {
    for (const locale of southAfricanLocales) {
      expect(localeOptions.some((option) => option.tag === locale)).toBe(true);
      expect(africaTranslations[locale]).toBeDefined();
    }
  });

  it('provides the full Africa Expansion UI key set in every South African language', () => {
    for (const locale of southAfricanLocales) {
      for (const key of requiredAfricaKeys) {
        expect(africaTranslations[locale][key], `${locale} missing ${key}`).toBeTruthy();
      }
    }
  });

  it('provides primary navigation labels in every South African language', () => {
    for (const locale of southAfricanLocales) {
      const labels = getNavigationText(locale);
      for (const key of requiredNavigationKeys) expect(labels[key], `${locale} missing navigation ${key}`).toBeTruthy();
    }
  });

  it('falls back safely for catalogue-only languages', () => {
    expect(getAfricaText('fr')).toEqual(africaTranslations['en-ZA']);
    expect(getNavigationText('pt').dashboard).toBe(getNavigationText('en-ZA').dashboard);
  });

  it('enables right-to-left direction only for Arabic locales', () => {
    expect(isRtlLocale('ar')).toBe(true);
    expect(isRtlLocale('ar-EG')).toBe(true);
    expect(isRtlLocale('fr')).toBe(false);
    expect(isRtlLocale('en-ZA')).toBe(false);
  });
});
