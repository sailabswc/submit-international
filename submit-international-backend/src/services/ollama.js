import { setTimeout as delay } from 'node:timers/promises';

const DEFAULT_BASE_URL = 'http://127.0.0.1:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:1.5b';

function ollamaUrl() {
  const raw = process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL;
  const url = new URL(raw);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) {
    throw new Error('Local Ollama must use a loopback address. Configure cloud access explicitly.');
  }
  return url.toString().replace(/\/$/, '');
}

export async function ollamaStatus() {
  try {
    const response = await fetch(`${ollamaUrl()}/api/tags`, { signal: AbortSignal.timeout(2500) });
    if (!response.ok) return { available: false, model: DEFAULT_MODEL, reason: `Ollama returned HTTP ${response.status}` };
    const payload = await response.json();
    const models = (payload.models || []).map((item) => item.name);
    return { available: true, model: DEFAULT_MODEL, models, modelReady: models.some((name) => name === DEFAULT_MODEL || name.startsWith(`${DEFAULT_MODEL}:`)) };
  } catch (error) {
    return { available: false, model: DEFAULT_MODEL, reason: error.message };
  }
}

export async function generateLocal(prompt, options = {}) {
  const status = await ollamaStatus();
  if (!status.available) {
    const error = new Error('Local Ollama is unavailable. Complete the SubMIT setup wizard or start Ollama, then retry.');
    error.status = 503;
    throw error;
  }
  if (!status.modelReady) {
    const error = new Error(`Required model ${DEFAULT_MODEL} is not installed. Run the setup wizard to download it.`);
    error.status = 424;
    throw error;
  }

  const response = await fetch(`${ollamaUrl()}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(120000),
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      stream: false,
      messages: [
        { role: 'system', content: 'You are Emma-i, an assistant inside SubMIT International. Be clear and cautious. Never invent legal requirements, filing dates, company records, evidence, scores, or compliance status. Distinguish user-provided facts from assumptions. State when information is missing and advise verification against current official sources. You provide operational assistance, not legal advice.' },
        { role: 'user', content: prompt },
      ],
      options: { temperature: 0.2, num_ctx: 4096, ...options },
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    const error = new Error(`Ollama inference failed (HTTP ${response.status}). ${detail.slice(0, 300)}`);
    error.status = 502;
    throw error;
  }
  const result = await response.json();
  return { text: result.message?.content || '', model: result.model || DEFAULT_MODEL, done: result.done === true };
}

export function safeText(value, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, 12000) : fallback;
}
