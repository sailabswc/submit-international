import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { africanJurisdictions, languageCatalogue, southAfricanOfficialLanguages } from '../data/africa-catalogue.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const complianceBatchPath = path.resolve(__dirname, '../data/compliance/africa-batch-001.json');
const complianceBatch002Path = path.resolve(__dirname, '../data/compliance/africa-batch-002.json');
const complianceBatch003Path = path.resolve(__dirname, '../data/compliance/africa-batch-003.json');
const complianceBatch004Path = path.resolve(__dirname, '../data/compliance/africa-batch-004.json');
feature/africa-compliance-batch-004

const complianceBatch005Path = path.resolve(__dirname, '../data/compliance/africa-batch-005.json');
const complianceBatch006Path = path.resolve(__dirname, '../data/compliance/africa-batch-006.json');
const complianceBatch007Path = path.resolve(__dirname, '../data/compliance/africa-batch-007.json');
const complianceBatch008Path = path.resolve(__dirname, '../data/compliance/africa-batch-008.json');
const complianceBatch009Path = path.resolve(__dirname, '../data/compliance/africa-batch-009.json');
const complianceBatch010Path = path.resolve(__dirname, '../data/compliance/africa-batch-010.json');
const complianceBatch011Path = path.resolve(__dirname, '../data/compliance/africa-batch-011.json');
main
let complianceBatch001Promise;
let complianceBatch002Promise;
let complianceBatch003Promise;
let complianceBatch004Promise;
feature/africa-compliance-batch-004

let complianceBatch005Promise;
let complianceBatch006Promise;
let complianceBatch007Promise;
let complianceBatch008Promise;
let complianceBatch009Promise;
let complianceBatch010Promise;
let complianceBatch011Promise;
main
const getComplianceBatch001 = () => {
  if (!complianceBatch001Promise) {
    complianceBatch001Promise = readFile(complianceBatchPath, 'utf8').then((raw) => JSON.parse(raw));
  }
  return complianceBatch001Promise;
};
const getComplianceBatch003 = () => {
  if (!complianceBatch003Promise) complianceBatch003Promise = readFile(complianceBatch003Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch003Promise;
};
feature/africa-compliance-batch-004

const getComplianceBatch011 = () => {
  if (!complianceBatch011Promise) complianceBatch011Promise = readFile(complianceBatch011Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch011Promise;
};
const getComplianceBatch010 = () => {
  if (!complianceBatch010Promise) complianceBatch010Promise = readFile(complianceBatch010Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch010Promise;
};
const getComplianceBatch009 = () => {
  if (!complianceBatch009Promise) complianceBatch009Promise = readFile(complianceBatch009Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch009Promise;
};
const getComplianceBatch008 = () => {
  if (!complianceBatch008Promise) complianceBatch008Promise = readFile(complianceBatch008Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch008Promise;
};
const getComplianceBatch007 = () => {
  if (!complianceBatch007Promise) complianceBatch007Promise = readFile(complianceBatch007Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch007Promise;
};
const getComplianceBatch006 = () => {
  if (!complianceBatch006Promise) complianceBatch006Promise = readFile(complianceBatch006Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch006Promise;
};
const getComplianceBatch005 = () => {
  if (!complianceBatch005Promise) complianceBatch005Promise = readFile(complianceBatch005Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch005Promise;
};
main
const getComplianceBatch004 = () => {
  if (!complianceBatch004Promise) complianceBatch004Promise = readFile(complianceBatch004Path, 'utf8').then((raw) => JSON.parse(raw));
  return complianceBatch004Promise;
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

feature/africa-compliance-batch-004

router.get('/compliance/batches/011', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch011() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-011', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch011();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 011' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/010', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch010() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-010', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch010();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 010' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/009', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch009() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-009', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch009();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 009' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/008', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch008() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-008', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch008();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 008' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/007', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch007() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-007', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch007();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 007' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/006', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch006() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-006', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch006();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 006' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/005', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch005() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-005', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch005();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 005' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

main
router.get('/compliance/batches/004', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch004() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-004', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch004();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 004' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});

router.get('/compliance/batches/003', async (_req, res, next) => {
  try { return res.json({ success: true, data: await getComplianceBatch003() }); }
  catch (error) { return next(error); }
});
router.get('/countries/:code/compliance-batch-003', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const batch = await getComplianceBatch003();
    const country = batch.countries.find((item) => item.code === code);
    if (!country) return res.status(404).json({ success: false, error: 'Research profile not found in batch 003' });
    return res.json({ success: true, data: country });
  } catch (error) { return next(error); }
});
// Unified runtime profile loader: one country context, explicit source/review status.
router.get('/runtime/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const catalogue = africanJurisdictions.find((item) => item.code === code);
    if (!catalogue) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
    if (code === 'ZA') return res.json({ success: true, data: { catalogue, profile: null, source: 'existing-south-africa-baseline', note: 'Existing South African compliance modules remain authoritative and unchanged.' } });
 feature/africa-compliance-batch-004
    const [one, two, three, four] = await Promise.all([getComplianceBatch001(), getComplianceBatch002(), getComplianceBatch003(), getComplianceBatch004()]);
    const profile = [...one.countries, ...two.countries, ...three.countries, ...four.countries].find((item) => item.code === code) || null;

    const [one, two, three, four, five, six, seven, eight, nine, ten, eleven] = await Promise.all([getComplianceBatch001(), getComplianceBatch002(), getComplianceBatch003(), getComplianceBatch004(), getComplianceBatch005(), getComplianceBatch006(), getComplianceBatch007(), getComplianceBatch008(), getComplianceBatch009(), getComplianceBatch010(), getComplianceBatch011()]);
    const profile = [...one.countries, ...two.countries, ...three.countries, ...four.countries, ...five.countries, ...six.countries, ...seven.countries, ...eight.countries, ...nine.countries, ...ten.countries, ...eleven.countries].find((item) => item.code === code) || null;
main
    return res.json({ success: true, data: { catalogue, profile, source: profile ? 'research-profile' : 'catalogue-only', publicationStatus: profile?.coverageStatus || catalogue.legalContentStatus, note: profile ? 'Research profile only. Verify every legal obligation against current official sources before operational reliance.' : 'No country compliance profile is currently available.' } });
  } catch (error) { return next(error); }
});

router.get('/coverage', (_req, res) => res.json({
  success: true,
  africaCountryCount: africanJurisdictions.length,
  southAfricaBaseline: 'existing-content-requires-regression-review',
  researchPending: africanJurisdictions.filter((item) => item.coverageStatus === 'research-pending').length,
  researchedDraftProfiles: africanJurisdictions.filter((item) => item.legalContentStatus === 'draft-researched-profile-not-production-verified').length,
  languageCatalogueCount: languageCatalogue.length,
  publishedNonSouthAfricanLegalModules: 0,
}));

export default router;
