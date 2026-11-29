/**
 * Unified BYOK Client Persistence & Provider Helpers.
 * Single source of truth for BYOK API keys, verified models, and endpoints across Studio V2.
 */

export const BYOK_STORAGE_KEY = 'mantra_byok_config';

export const BYOK_PROVIDERS = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    badge: 'OpenAI',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    baseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-sonnet-latest',
    badge: 'Claude',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-flash',
    badge: 'Gemini',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    badge: 'Aggregator',
  },
  {
    id: 'groq',
    name: 'Groq Cloud',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    badge: 'Fast LPU',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    badge: 'DeepSeek',
  },
  {
    id: 'custom',
    name: 'Custom Proxy / v1',
    baseUrl: '',
    defaultModel: '',
    badge: 'OpenAI-Compat',
  },
];

export function inferProviderId(providerId, baseUrl = '') {
  if (providerId && BYOK_PROVIDERS.some((p) => p.id === providerId)) {
    return providerId;
  }
  const low = String(baseUrl || '').toLowerCase();
  if (low.includes('anthropic')) return 'anthropic';
  if (low.includes('generativelanguage.googleapis')) return 'gemini';
  if (low.includes('openrouter')) return 'openrouter';
  if (low.includes('groq')) return 'groq';
  if (low.includes('deepseek')) return 'deepseek';
  if (low.includes('openai')) return 'openai';
  return baseUrl ? 'custom' : 'openai';
}

export function loadByokConfig() {
  try {
    const raw = localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      providerId: inferProviderId(parsed.providerId, parsed.baseUrl),
      baseUrl: String(parsed.baseUrl || '').trim(),
      apiKey: String(parsed.apiKey || '').trim(),
      selectedModel: String(parsed.selectedModel || parsed.model || '').trim(),
      models: Array.isArray(parsed.models) ? parsed.models : [],
      verified: Boolean(parsed.verified),
      verifiedAt: parsed.verifiedAt || null,
      lastLatencyMs: parsed.lastLatencyMs ?? null,
    };
  } catch {
    return null;
  }
}

export function saveByokConfig(cfg) {
  try {
    if (!cfg) {
      localStorage.removeItem(BYOK_STORAGE_KEY);
      return null;
    }
    const normalized = {
      providerId: inferProviderId(cfg.providerId, cfg.baseUrl),
      baseUrl: String(cfg.baseUrl || '').trim(),
      apiKey: String(cfg.apiKey || '').trim(),
      selectedModel: String(cfg.selectedModel || cfg.model || '').trim(),
      models: Array.isArray(cfg.models) ? cfg.models : [],
      verified: Boolean(cfg.verified),
      verifiedAt: cfg.verifiedAt || null,
      lastLatencyMs: cfg.lastLatencyMs ?? null,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return cfg;
  }
}

export function clearByokConfig() {
  try {
    localStorage.removeItem(BYOK_STORAGE_KEY);
  } catch {}
}

export function isByokConfigured(cfg) {
  return Boolean(cfg?.apiKey && String(cfg.apiKey).trim() && (cfg.selectedModel || cfg.model));
}

export function toByokPayload(cfg) {
  if (!isByokConfigured(cfg)) return null;
  return {
    providerId: inferProviderId(cfg.providerId, cfg.baseUrl),
    baseUrl: cfg.baseUrl || undefined,
    apiKey: String(cfg.apiKey).trim(),
    model: String(cfg.selectedModel || cfg.model).trim(),
  };
}
