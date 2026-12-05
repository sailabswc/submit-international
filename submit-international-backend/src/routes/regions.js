import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { africanJurisdictions, languageCatalogue, southAfricanOfficialLanguages } from '../data/africa-catalogue.js';

const router = Router();
const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/compliance');
const batchCache = new Map();
const batchIds = Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(3, '0'));

async function getBatch(id) {
  if (!batchIds.includes(id)) throw new Error(`Unknown compliance batch: ${id}`);
  if (!batchCache.has(id)) {
    const pending = readFile(path.join(dataDir, `africa-batch-${id}.json`), 'utf8').then(JSON.parse);
    batchCache.set(id, pending);
    pending.catch(() => batchCache.delete(id));
  }
  return batchCache.get(id);
}

async function getAllProfiles() {
  const batches = await Promise.all(batchIds.map(getBatch));
  return batches.flatMap((batch) => Array.isArray(batch.countries) ? batch.countries : []);
}

router.get('/countries', (_req, res) => res.json({
  success: true, total: africanJurisdictions.length, data: africanJurisdictions,
  note: 'Country catalogue only. Country-specific legal obligations are not published until verified against official sources.',
}));
router.get('/countries/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  const country = africanJurisdictions.find((item) => item.code === code);
  if (!country) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
  return res.json({ success: true, data: country });
});
router.get('/languages', (_req, res) => res.json({
  success: true, southAfricanOfficialLanguages, total: languageCatalogue.length, data: languageCatalogue,
  note: 'This is a language catalogue, not a claim of complete UI or legal translation coverage.',
}));

for (const id of batchIds) {
  router.get(`/compliance/batches/${id}`, async (_req, res, next) => {
    try { return res.json({ success: true, data: await getBatch(id) }); } catch (error) { return next(error); }
  });
  router.get(`/countries/:code/compliance-batch-${id}`, async (req, res, next) => {
    try {
      const code = String(req.params.code || '').toUpperCase();
      const batch = await getBatch(id);
      const country = batch.countries.find((item) => item.code === code);
      if (!country) return res.status(404).json({ success: false, error: `Research profile not found in batch ${id}` });
      return res.json({ success: true, data: country });
    } catch (error) { return next(error); }
  });
}
router.get('/countries/:code/compliance', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getBatch('001');
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Published research profile not found' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});
router.get('/runtime/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const catalogue = africanJurisdictions.find((item) => item.code === code);
    if (!catalogue) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
    if (code === 'ZA') return res.json({ success: true, data: {
      catalogue, profile: null, source: 'existing-south-africa-baseline',
      note: 'Existing South African compliance modules remain authoritative and unchanged.',
    } });
    const profiles = await getAllProfiles();
    const profile = profiles.find((item) => item.code === code) || null;
    return res.json({ success: true, data: {
      catalogue, profile, source: profile ? 'research-profile' : 'catalogue-only',
      publicationStatus: profile?.coverageStatus || catalogue.legalContentStatus,
      runtimeStatus: 'research-only',
      note: 'Research profile only. Verify all legal obligations against current official sources before operational reliance.',
    } });
  } catch (error) { return next(error); }
});
router.get('/coverage', (_req, res) => res.json({
  success: true, africaCountryCount: africanJurisdictions.length,
  southAfricaBaseline: 'existing-content-requires-regression-review',
  researchPending: africanJurisdictions.filter((item) => item.coverageStatus === 'research-pending').length,
  researchedDraftProfiles: africanJurisdictions.filter((item) => item.legalContentStatus === 'draft-researched-profile-not-production-verified').length,
  languageCatalogueCount: languageCatalogue.length, publishedNonSouthAfricanLegalModules: 0,
}));
export default router;
