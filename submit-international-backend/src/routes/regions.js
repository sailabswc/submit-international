import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { africanJurisdictions, languageCatalogue, southAfricanOfficialLanguages } from '../data/africa-catalogue.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const complianceBatchPath = path.resolve(__dirname, '../data/compliance/africa-batch-001.json');
const complianceBatch002Path = path.resolve(__dirname, '../data/compliance/africa-batch-002.json');
let complianceBatch001Promise;
let complianceBatch002Promise;
const getComplianceBatch001 = () => {
  if (!complianceBatch001Promise) {
    complianceBatch001Promise = readFile(complianceBatchPath, 'utf8').then((raw) => JSON.parse(raw));
  }
  return complianceBatch001Promise;
};
const getComplianceBatch002 = () => {
  if (!complianceBatch002Promise) {
    complianceBatch002Promise = readFile(complianceBatch002Path, 'utf8').then((raw) => JSON.parse(raw));
  }
  return complianceBatch002Promise;
};

// Read-only catalogue endpoints. They do not modify or replace existing compliance modules.
router.get('/countries', (_req, res) => res.json({
  success: true,
  total: africanJurisdictions.length,
  data: africanJurisdictions,
  note: 'Country catalogue only. Country-specific legal obligations are not published until verified against official sources.',
}));

router.get('/countries/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  const country = africanJurisdictions.find((item) => item.code === code);
  if (!country) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
  return res.json({ success: true, data: country });
});

router.get('/languages', (_req, res) => res.json({
  success: true,
  southAfricanOfficialLanguages,
  total: languageCatalogue.length,
  data: languageCatalogue,
  note: 'This is a language catalogue, not a claim of complete UI or legal translation coverage.',
}));

router.get('/compliance/batches/002', async (_req, res, next) => {
  try {
    const batch = await getComplianceBatch002();
    return res.json({ success: true, data: batch });
  } catch (error) {
    return next(error);
  }
});

router.get('/countries/:code/compliance-batch-002', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch002();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 002' });
    return res.json({ success: true, data: country });
  } catch (error) {
    return next(error);
  }
});

router.get('/compliance/batches/001', async (_req, res, next) => {
  try {
    const batch = await getComplianceBatch001();
    return res.json({ success: true, data: batch });
  } catch (error) {
    return next(error);
  }
});

router.get('/countries/:code/compliance', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch001();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Published research profile not found' });
    return res.json({ success: true, data: country });
  } catch (error) {
    return next(error);
  }
});

router.get('/coverage', (_req, res) => res.json({
  success: true,
  africaCountryCount: africanJurisdictions.length,
  southAfricaBaseline: 'existing-content-requires-regression-review',
  researchPending: africanJurisdictions.filter((item) => item.coverageStatus === 'research-pending').length,
  languageCatalogueCount: languageCatalogue.length,
  publishedNonSouthAfricanLegalModules: 0,
}));

export default router;
