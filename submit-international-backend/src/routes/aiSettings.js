import { Router } from 'express';
import { ollamaStatus } from '../services/ollama.js';

const router = Router();

// Build 001.2 currently supports a local Ollama runtime. Keep the settings
// contract explicit until encrypted, per-user provider persistence is added.
const preferences = {
  default_provider: 'ollama-local',
  default_model: process.env.OLLAMA_MODEL || 'qwen2.5:1.5b',
  chat_enabled: true,
  auto_insights: true,
  auto_risk_analysis: true,
  auto_document_analysis: true,
  persona_name: 'Emma-i™',
  persona_description: 'Your South African compliance operations assistant',
  system_prompt: null,
};
const providerConfigs = [];

router.get('/catalog', async (req, res) => {
  const status = await ollamaStatus();
  res.json({
    providers: [{
      id: 'ollama-local',
      name: 'Ollama — Local AI',
      tier: 'free',
      description: status.available
        ? (status.modelReady ? 'Local inference is available on this device.' : `Ollama is running, but ${status.model} is not installed.`)
        : 'Install and start Ollama to enable private, on-device AI.',
      recommendedModel: status.model,
      models: (status.models || []).map((name) => ({ id: name, name, tier: 'free', contextWindow: 4096 })),
      apiBase: 'http://127.0.0.1:11434',
    }],
    runtime: status,
  });
});

router.get('/', async (req, res) => {
  const runtime = await ollamaStatus();
  res.json({ success: true, preferences, providerConfigs, runtime });
});

router.put('/preferences', (req, res) => {
  const allowed = [
    'default_provider', 'default_model', 'chat_enabled', 'auto_insights',
    'auto_risk_analysis', 'auto_document_analysis', 'persona_name',
    'persona_description', 'system_prompt',
  ];
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) preferences[key] = req.body[key];
  }
  res.json({ success: true, preferences });
});

router.get('/health', async (req, res) => {
  const runtime = await ollamaStatus();
  res.json({ status: 'ready', module: 'aiSettings', runtime });
});

export default router;
