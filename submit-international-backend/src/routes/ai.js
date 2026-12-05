import { Router } from 'express';
import { generateLocal, ollamaStatus, safeText } from '../services/ollama.js';

const router = Router();

router.get('/health', async (req, res) => {
  const status = await ollamaStatus();
  res.status(status.available ? 200 : 503).json({ success: status.available, provider: 'ollama-local', ...status });
});

async function run(req, res, prompt) {
  try {
    const result = await generateLocal(prompt);
    res.json({ success: true, provider: 'ollama-local', ...result });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, provider: 'ollama-local', error: error.message });
  }
}

router.post('/insights', (req, res) => run(req, res,
  'Create a concise dashboard insight summary for a compliance platform. No company records were supplied in this request, so do not claim any specific compliance state. Explain that live company data must be connected before findings can be made. Return 3 practical setup recommendations as JSON with an insights array of {title, description, priority}.'));

router.post('/risk-analysis', (req, res) => run(req, res,
  `Assess only the following supplied information. Do not infer missing facts. Return a cautious risk analysis, unknowns, and evidence needed.\n${JSON.stringify(req.body || {}).slice(0, 12000)}`));

router.post('/audit-narrative', (req, res) => run(req, res,
  `Draft an audit narrative using only the supplied facts. Clearly mark missing evidence and placeholders; do not state compliance as achieved without proof.\n${JSON.stringify(req.body || {}).slice(0, 12000)}`));

router.post('/maturity-advice', (req, res) => run(req, res,
  `Give practical next-step maturity advice. Current maturity level supplied: ${safeText(req.body?.currentLevel, 'not provided')}. Do not assign a score or claim certification. Return a concise action plan.`));

router.post('/filing-guidance', (req, res) => run(req, res,
  `Provide general process guidance for this filing type: ${safeText(req.body?.filingType, 'not specified')}. Do not invent deadlines, fees, or legal requirements. State that current official authority guidance must be checked.`));

router.post('/document-categorize', (req, res) => run(req, res,
  `Suggest a document category from its filename and description. Return JSON with category, confidence (low/medium/high), and rationale. Do not infer unseen document contents. Filename: ${safeText(req.body?.filename, 'not supplied')}\nDescription: ${safeText(req.body?.description, 'not supplied')}`));

router.get('/', (req, res) => res.json({ success: true, provider: 'ollama-local', model: process.env.OLLAMA_MODEL || 'qwen2.5:1.5b' }));

export default router;
