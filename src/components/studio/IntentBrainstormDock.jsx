import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Brain, CheckCircle2, ChevronRight, Zap, ArrowRight, HelpCircle, RefreshCw } from "lucide-react";

export function IntentBrainstormDock({
  prompt,
  onUpdatePrompt,
  options,
  onOptionsChange,
  onOpenDrawer,
}) {
  const [brainstorm, setBrainstorm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'spec' | 'grill'
  const [answeredGrills, setAnsweredGrills] = useState({});
  const [appliedSpec, setAppliedSpec] = useState(false);
  const lastPromptRef = useRef("");
  const abortControllerRef = useRef(null);

  // Debounced multi-subagent brainstorming
  useEffect(() => {
    const trimmed = (prompt || "").trim();
    if (trimmed.length < 8) {
      setBrainstorm(null);
      setLoading(false);
      setAppliedSpec(false);
      return;
    }

    if (trimmed === lastPromptRef.current) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        lastPromptRef.current = trimmed;

        const res = await fetch("/api/agentic/brainstorm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: trimmed, options }),
          signal: abortController.signal,
        });

        if (!res.ok) throw new Error("Brainstorm failed");
        const data = await res.json();

        if (data.success) {
          setBrainstorm(data);
          // Proactive Stack Auto-Select: Apply recommended stack
          if (data.recommendedStack && onOptionsChange) {
            const merged = { ...options };
            let changed = false;
            for (const [k, v] of Object.entries(data.recommendedStack)) {
              if (v && merged[k] !== v) {
                merged[k] = v;
                changed = true;
              }
            }
            if (changed) {
              onOptionsChange(merged);
            }
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.warn("[Brainstorm] Swarm error:", err);
        }
      } finally {
        setLoading(false);
      }
    }, 550);

    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [prompt]);

  if (!brainstorm && !loading) {
    return null;
  }

  const handleApplySpec = () => {
    if (!brainstorm?.refinedIntent) return;
    onUpdatePrompt(brainstorm.refinedIntent);
    setAppliedSpec(true);
  };

  const handleGrillOptionClick = (questionId, option) => {
    setAnsweredGrills((prev) => ({
      ...prev,
      [questionId]: option.label,
    }));

    // Fold the architectural decision into the active prompt
    const addition = ` [Constraint: ${option.value}]`;
    if (!prompt.includes(option.value)) {
      onUpdatePrompt(`${prompt.trim()}${addition}`);
    }
  };

  return (
    <div className="mt-2.5 rounded-xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/40 via-neutral-900/60 to-purple-950/30 p-3.5 backdrop-blur-md shadow-lg transition-all animate-in fade-in-50 duration-200">
      {/* Header bar with Subagent Swarm status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <Brain className="h-3.5 w-3.5" />
            {loading && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-neutral-200">
                Sub-Agent Swarm Intelligence
              </span>
              <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">
                {loading ? "Deliberating..." : brainstorm?.detectedArchetype || "Active"}
              </span>
            </div>
            <p className="text-[10px] text-neutral-400">
              Expander (Spec Complete) • Strategist (Auto-Stack) • Challenger (Grill Me)
            </p>
          </div>
        </div>

        {brainstorm?.recommendedStack && onOpenDrawer && (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center gap-1 rounded-md bg-neutral-800/80 px-2 py-1 text-[11px] font-medium text-emerald-400 hover:bg-neutral-700/80 transition-colors border border-emerald-500/20"
          >
            <Zap className="h-3 w-3" />
            <span>Auto-Configured Stack</span>
            <ChevronRight className="h-3 w-3 text-neutral-400" />
          </button>
        )}
      </div>

      {/* Proactive Insights / Highlights */}
      {brainstorm?.proactiveInsights?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {brainstorm.proactiveInsights.map((insight, idx) => (
            <div
              key={idx}
              className="flex items-start gap-1.5 rounded-lg bg-neutral-900/80 px-2.5 py-1.5 text-[11px] text-neutral-300 border border-neutral-800"
            >
              <span className="text-indigo-400 mt-0.5">•</span>
              <span>{insight}</span>
            </div>
          ))}
        </div>
      )}

      {/* Spec Completion (Expander Agent) */}
      {brainstorm?.refinedIntent && (
        <div className="mt-3 rounded-lg border border-neutral-800 bg-neutral-900/90 p-2.5">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-medium text-indigo-300 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              Rekomendasi Intent yang Dilengkapi (The Expander):
            </span>
            <button
              type="button"
              onClick={handleApplySpec}
              disabled={appliedSpec}
              className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold transition-all ${
                appliedSpec
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm"
              }`}
            >
              {appliedSpec ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Applied</span>
                </>
              ) : (
                <>
                  <span>Apply Spec</span>
                  <ArrowRight className="h-3 w-3" />
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-neutral-300 line-clamp-2 italic leading-relaxed">
            "{brainstorm.refinedIntent}"
          </p>
        </div>
      )}

      {/* Socratic "Grill Me" Questions (The Challenger Agent) */}
      {brainstorm?.grillQuestions?.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-neutral-800/60 pt-2.5">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
            <HelpCircle className="h-3 w-3" />
            <span>Socratic Challenge ("Grill Me" - Klik opsi untuk memperjelas arsitektur):</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {brainstorm.grillQuestions.map((q) => {
              const selectedAnswer = answeredGrills[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-neutral-800/90 bg-neutral-950/60 p-2 text-[11px]"
                >
                  <p className="font-medium text-neutral-200 mb-1.5">{q.question}</p>
                  <div className="flex flex-wrap gap-1">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = selectedAnswer === opt.label;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleGrillOptionClick(q.id, opt)}
                          title={opt.value}
                          className={`rounded-md px-2 py-1 text-[10px] font-medium transition-all ${
                            isSelected
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              : "bg-neutral-800/90 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700/60"
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="inline mr-1 h-2.5 w-2.5" />}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
