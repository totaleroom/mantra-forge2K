import React, { useState, useEffect } from 'react';
import {
  Key,
  X,
  Check,
  AlertCircle,
  Loader2,
  RefreshCw,
  Server,
  Zap,
  ShieldCheck,
  Globe,
  Sliders,
  Sparkles
} from 'lucide-react';

export const BYOK_PRESETS = [
  {
    id: 'openai',
    name: 'OpenAI Direct',
    baseUrl: 'https://api.openai.com/v1',
    description: 'Official OpenAI API platform (GPT-4o, o1, o3-mini)',
    badge: 'Popular'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter.ai',
    baseUrl: 'https://openrouter.ai/api/v1',
    description: 'Multi-provider unified inference aggregator (Claude, Llama, Mistral)',
    badge: 'Unified'
  },
  {
    id: 'groq',
    name: 'Groq Cloud',
    baseUrl: 'https://api.groq.com/openai/v1',
    description: 'Ultra-low latency LPU inference (Llama 3.3, Mixtral)',
    badge: 'Ultra Fast'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek Official',
    baseUrl: 'https://api.deepseek.com/v1',
    description: 'DeepSeek V3 and R1 reasoning APIs',
    badge: 'Cost-Effective'
  },
  {
    id: 'anthropic',
    name: 'Anthropic Proxy / Gateway',
    baseUrl: 'https://api.anthropic.com/v1',
    description: 'Anthropic Claude direct or OpenAI-compatible reverse proxy',
    badge: 'Reasoning'
  },
  {
    id: 'local',
    name: 'Local Ollama / vLLM',
    baseUrl: 'http://localhost:11434/v1',
    description: 'Self-hosted offline runner (Localhost / vLLM)',
    badge: 'Offline'
  }
];

export default function ByokConfigModal({
  isOpen,
  onClose,
  initialConfig = null,
  onApply,
}) {
  const [baseUrl, setBaseUrl] = useState(initialConfig?.baseUrl || 'https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState(initialConfig?.apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [fetchedModels, setFetchedModels] = useState(initialConfig?.models || []);
  const [selectedDefaultModel, setSelectedDefaultModel] = useState(initialConfig?.selectedModel || '');

  // Verification state
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { success: boolean, message: string }

  // Fetching state
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    if (initialConfig) {
      if (initialConfig.baseUrl) setBaseUrl(initialConfig.baseUrl);
      if (initialConfig.apiKey) setApiKey(initialConfig.apiKey);
      if (initialConfig.models) setFetchedModels(initialConfig.models);
      if (initialConfig.selectedModel) setSelectedDefaultModel(initialConfig.selectedModel);
    }
  }, [initialConfig, isOpen]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset) => {
    setBaseUrl(preset.baseUrl);
    setTestResult(null);
    setFetchError(null);
  };

  // 1. Test Connection
  const handleTestConnection = async () => {
    if (!baseUrl.trim() || testing) return;
    setTesting(true);
    setTestResult(null);
    setFetchError(null);

    try {
      const res = await fetch('/api/agentic/byok-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: baseUrl.trim(),
          apiKey: apiKey.trim(),
          action: 'test',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Connection probe failed');
      }

      setTestResult({
        success: true,
        message: `Connection successful (${data.latencyMs || 0}ms latency)`,
      });
    } catch (err) {
      setTestResult({
        success: false,
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setTesting(false);
    }
  };

  // 2. Fetch Models
  const handleFetchModels = async () => {
    if (!baseUrl.trim() || fetching) return;
    setFetching(true);
    setFetchError(null);

    try {
      const res = await fetch('/api/agentic/byok-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: baseUrl.trim(),
          apiKey: apiKey.trim(),
          action: 'fetch',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch models');
      }

      const models = data.models || [];
      setFetchedModels(models);
      if (models.length > 0 && !selectedDefaultModel) {
        setSelectedDefaultModel(models[0]);
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : String(err));
    } finally {
      setFetching(false);
    }
  };

  // 3. Apply Configuration
  const handleApply = (e) => {
    e.preventDefault();
    const config = {
      baseUrl: baseUrl.trim(),
      apiKey: apiKey.trim(),
      models: fetchedModels,
      selectedModel: selectedDefaultModel || fetchedModels[0] || 'custom-model',
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('mantra_byok_config', JSON.stringify(config));
    } catch (err) {
      // storage quota fallback
    }

    if (onApply) {
      onApply(config);
    }
    onClose();
  };

  const handleClear = () => {
    try {
      localStorage.removeItem('mantra_byok_config');
    } catch (e) {}
    setBaseUrl('https://api.openai.com/v1');
    setApiKey('');
    setFetchedModels([]);
    setSelectedDefaultModel('');
    setTestResult(null);
    setFetchError(null);
    if (onApply) {
      onApply(null);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Outside click backdrop */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-surface border border-museum-gray rounded-2xl shadow-2xl overflow-hidden flex flex-col font-sans z-10 max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-museum-gray/60 flex items-center justify-between bg-surface-container-low/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shadow-xs">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-on-background tracking-tight flex items-center gap-2">
                <span>BYOK / Custom AI Provider Engine</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono-code font-semibold">
                  Live Mirror
                </span>
              </h2>
              <p className="text-[11px] text-secondary">
                Configure your own Base URL & API Key. Models will immediately reflect in Studio V2 selector.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-secondary hover:text-on-background hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleApply} className="p-6 space-y-4 overflow-y-auto text-xs">
          {/* Quick Preset Selector */}
          <div>
            <label className="block text-[11px] font-bold text-on-background mb-1.5 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-secondary" />
              <span>Provider Presets</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BYOK_PRESETS.map((p) => {
                const isActive = baseUrl === p.baseUrl;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-primary bg-primary/5 text-primary font-bold shadow-2xs'
                        : 'border-museum-gray hover:bg-surface-container/50 text-secondary'
                    }`}
                  >
                    <div className="text-[11px] truncate">{p.name}</div>
                    <div className="text-[9px] opacity-75 font-mono-code truncate">{p.badge}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Base URL Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-on-background">
                API Base URL (OpenAI-Compatible / v1)
              </label>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Server className="w-3.5 h-3.5 text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://your-proxy-domain.com/v1"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-museum-gray bg-surface-container-lowest text-on-background font-mono-code text-xs outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-on-background">
                API Key (Bearer Token)
              </label>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-[10px] text-primary hover:underline cursor-pointer"
              >
                {showKey ? 'Hide' : 'Show'} Key
              </button>
            </div>
            <div className="relative">
              <Key className="w-3.5 h-3.5 text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-museum-gray bg-surface-container-lowest text-on-background font-mono-code text-xs outline-none focus:border-primary"
              />
            </div>
            <p className="text-[10px] text-secondary mt-1">
              Keys remain private to your browser/session. Replaced with [REDACTED] in public logs.
            </p>
          </div>

          {/* Verification Bar (Test Connection & Fetch Models) */}
          <div className="p-3.5 rounded-xl bg-surface-container/50 border border-museum-gray space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || !baseUrl.trim()}
                className="px-3 py-1.5 rounded-lg bg-surface border border-museum-gray hover:border-primary/50 text-on-background font-bold text-xs flex items-center gap-1.5 transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
              >
                {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" /> : <Zap className="w-3.5 h-3.5 text-amber-500" />}
                <span>Test Connection</span>
              </button>

              <button
                type="button"
                onClick={handleFetchModels}
                disabled={fetching || !baseUrl.trim()}
                className="px-3 py-1.5 rounded-lg bg-surface border border-museum-gray hover:border-primary/50 text-on-background font-bold text-xs flex items-center gap-1.5 transition-all shadow-2xs disabled:opacity-50 cursor-pointer"
              >
                {fetching ? <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" /> : <RefreshCw className="w-3.5 h-3.5 text-blue-500" />}
                <span>Fetch Models</span>
              </button>
            </div>

            {/* Test Connection Result */}
            {testResult && (
              <div
                className={`p-2.5 rounded-lg text-xs font-mono-code flex items-start gap-2 ${
                  testResult.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {testResult.success ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed">{testResult.message}</span>
              </div>
            )}

            {/* Fetch Error */}
            {fetchError && (
              <div className="p-2.5 rounded-lg text-xs font-mono-code bg-red-50 text-red-800 border border-red-200 flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{fetchError}</span>
              </div>
            )}

            {/* Fetched Models List */}
            {fetchedModels.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-on-background">
                  <span>Available Remote Models ({fetchedModels.length})</span>
                  <span className="text-[10px] text-secondary">Click to pick primary</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1 bg-surface-container-lowest rounded-lg border border-museum-gray">
                  {fetchedModels.map((m) => {
                    const isPicked = selectedDefaultModel === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedDefaultModel(m)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono-code transition-all cursor-pointer ${
                          isPicked
                            ? 'bg-primary text-white font-bold shadow-2xs'
                            : 'bg-surface hover:bg-surface-container text-secondary border border-museum-gray/60'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-2 border-t border-museum-gray/60 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="py-2 px-3 rounded-xl text-secondary hover:text-red-600 text-xs transition-colors cursor-pointer"
            >
              Reset to Defaults
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 rounded-xl border border-museum-gray hover:bg-surface-container text-on-background font-bold text-xs transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2 px-5 rounded-xl bg-primary hover:bg-primary-accent text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-[0.98]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply & Save</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
