import { describe, expect, it } from '@jest/globals';
import { africanJurisdictions } from '../src/data/africa-catalogue.js';
import {
  buildJurisdictionContext,
  getAllCountryProfileEntries,
  getCountryProfile,
} from '../src/services/africaComplianceCatalogue.js';

describe('Africa compliance research catalogue', () => {
  it('covers the 53 non-South-African profiles in the 54-country catalogue', async () => {
    const entries = await getAllCountryProfileEntries();
    const profileCodes = entries.map(({ profile }) => profile.code);
    const catalogueCodes = africanJurisdictions.map(({ code }) => code);

    expect(africanJurisdictions).toHaveLength(54);
    expect(entries).toHaveLength(53);
    expect(new Set(profileCodes).size).toBe(53);
    expect(profileCodes.sort()).toEqual(catalogueCodes.filter((code) => code !== 'ZA').sort());
  });

  it('loads profiles from the final research batch into Emma-i context', async () => {
    const entry = await getCountryProfile('zw');
    const context = await buildJurisdictionContext('ZW', 'en', 'VAT registration and tax filing');

    expect(entry?.batchId).toBe('011');
    expect(entry?.profile.name).toBe('Zimbabwe');
    expect(context).toContain('Zimbabwe (ZW)');
    expect(context).toContain('not legally verified');
    expect(context).toContain('DRAFT PROFILE TOPICS (businessFormation, tax)');
    expect(context).toContain('"topics":{"businessFormation":');
    expect(context).toContain('"tax":{"authority":');
    expect(context).not.toContain('employmentAndOhs');
    expect(context).not.toContain('South African context');
  });

  it('keeps South Africa on its existing module baseline', async () => {
    const context = await buildJurisdictionContext('ZA');
    expect(await getCountryProfile('ZA')).toBeNull();
    expect(context).toContain('existing South African compliance modules');
  });
});
