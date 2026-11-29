import { resolveOutboundBase } from "./urlGuard.js";

export interface ServerLlmParams {
  providerId?: string;
  model?: string;
  apiKey?: string;
  customBase?: string;
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export const PROVIDER_BASES: Record<string, string> = {
  openai: "https://api.openai.com/v1",
  groq: "https://api.groq.com/openai/v1",
  openrouter: "https://openrouter.ai/api/v1",
  deepseek: "https://api.deepseek.com/v1",
  mistral: "https://api.mistral.ai/v1",
  together: "https://api.together.xyz/v1",
  perplexity: "https://api.perplexity.ai",
  opencode: "https://opencode.ai/zen/go/v1",
  commandcode: "https://api.commandcode.ai/provider/v1",
  genfity: "https://api.genfity.com/v1",
  sumopod: "https://ai.sumopod.com/v1",
};

/**
 * Node-safe LLM caller for MCP, ACP, and Studio BYOK Harness.
 */
export async function callServerLLM(params: ServerLlmParams): Promise<string> {
  const providerId = String(params.providerId || "openai").toLowerCase();
  const model = params.model || "gpt-4o";
  const maxTokens = params.maxTokens || 4096;
  const timeoutMs = params.timeoutMs || 45000;
  const temp =
    typeof params.temperature === "number" && Number.isFinite(params.temperature)
      ? Math.min(2, Math.max(0, params.temperature))
      : undefined;

  let base = (params.customBase || PROVIDER_BASES[providerId] || "").trim().replace(/\/+$/, "");
  if (base && !base.startsWith("http://") && !base.startsWith("https://")) {
    base = `https://${base}`;
  }
  if (params.customBase || providerId === "custom") {
    const safe = resolveOutboundBase(base);
    if (!safe.ok) {
      throw new Error("Invalid or blocked custom API base URL");
    }
    base = safe.base.replace(/\/+$/, "");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  if (params.signal) {
    if (params.signal.aborted) {
      clearTimeout(timer);
      throw new Error("Request aborted");
    }
    params.signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    if (providerId === "anthropic") {
      const apiKey = params.apiKey || process.env.ANTHROPIC_API_KEY || "";
      if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY");
      const anthropicBase = base || "https://api.anthropic.com/v1";
      const res = await fetch(`${anthropicBase}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          ...(temp !== undefined ? { temperature: temp } : {}),
          system: params.systemPrompt,
          messages: [{ role: "user", content: params.userPrompt }],
        }),
      });
      const data: any = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error?.message || `Anthropic HTTP ${res.status}`);
      return data.content?.find((b: any) => b.type === "text")?.text || "";
    }

    if (providerId === "gemini") {
      const apiKey = params.apiKey || process.env.GEMINI_API_KEY || "";
      if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
      const geminiBase = base || "https://generativelanguage.googleapis.com/v1beta";
      const res = await fetch(
        `${geminiBase}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${params.systemPrompt}\n\n${params.userPrompt}` }] }],
            generationConfig: {
              maxOutputTokens: maxTokens,
              ...(temp !== undefined ? { temperature: temp } : {}),
            },
          }),
        },
      );
      const data: any = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error?.message || `Gemini HTTP ${res.status}`);
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    const envKey = `${providerId.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_API_KEY`;
    const apiKey = params.apiKey || process.env[envKey] || process.env.OPENAI_API_KEY || "";
    if (!apiKey) {
      throw new Error(`Missing API key for provider '${providerId}'`);
    }

    const openAiBase = base || "https://api.openai.com/v1";
    const endpoint = openAiBase.endsWith("/chat/completions")
      ? openAiBase
      : `${openAiBase}/chat/completions`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    };
    if (providerId === "openrouter" || openAiBase.includes("openrouter.ai")) {
      headers["HTTP-Referer"] = "https://mantraroom.my.id";
      headers["X-Title"] = "Mantra Forge";
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        ...(temp !== undefined ? { temperature: temp } : {}),
        messages: [
          { role: "system", content: params.systemPrompt },
          { role: "user", content: params.userPrompt },
        ],
      }),
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.message || `LLM HTTP ${res.status}`);
    return data.choices?.[0]?.message?.content || "";
  } finally {
    clearTimeout(timer);
    if (params.signal) {
      params.signal.removeEventListener("abort", onExternalAbort);
    }
  }
}
