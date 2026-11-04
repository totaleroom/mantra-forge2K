import React, { useState } from 'react';
import { Check, Loader2, AlertCircle, Circle, ChevronDown, ChevronRight, Activity, Terminal } from 'lucide-react';
import { PIPELINE_STEPS } from '../../data/studioV2Constants';

export default function AgentTreeStatus({
  currentPhase = 'idle', // 'idle' | 'planning' | 'scaffolding' | 'verifying' | 'running' | 'error'
  stepTimes = {},
  logs = [],
  errorMessage = null,
}) {
  const [isTreeExpanded, setIsTreeExpanded] = useState(true);
  const [expandedStep, setExpandedStep] = useState(null);

  // Compute status for each step based on currentPhase
  const phaseOrder = ['planning', 'scaffolding', 'verifying', 'running'];
  const currentPhaseIndex = phaseOrder.indexOf(currentPhase);

  const getStepState = (stepKey) => {
    if (currentPhase === 'error') {
      const stepIndex = phaseOrder.indexOf(stepKey);
      if (stepIndex < currentPhaseIndex) return 'completed';
      if (stepIndex === currentPhaseIndex) return 'error';
      return 'idle';
    }
    if (currentPhase === 'idle') return 'idle';
    if (currentPhase === 'running') return 'completed';

    const stepIndex = phaseOrder.indexOf(stepKey);
    if (stepIndex < currentPhaseIndex) return 'completed';
    if (stepIndex === currentPhaseIndex) return 'active';
    return 'idle';
  };

  const toggleStepAccordion = (key) => {
    setExpandedStep((prev) => (prev === key ? null : key));
  };

  return (
    <div className="w-full bg-surface-container-lowest border border-museum-gray rounded-xl overflow-hidden shadow-xs transition-all duration-300">
      {/* Header */}
      <div
        onClick={() => setIsTreeExpanded(!isTreeExpanded)}
        className="flex items-center justify-between px-3.5 py-2.5 bg-surface-container/60 border-b border-museum-gray cursor-pointer select-none hover:bg-surface-container transition-colors"
      >
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-[12px] font-semibold text-on-background tracking-wide uppercase font-mono-code">
            Autonomous Pipeline
          </span>
          <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold">
            {currentPhase === 'running' ? 'LIVE' : currentPhase.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {currentPhase !== 'idle' && currentPhase !== 'error' && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
          )}
          {isTreeExpanded ? (
            <ChevronDown className="w-4 h-4 text-secondary" />
          ) : (
            <ChevronRight className="w-4 h-4 text-secondary" />
          )}
        </div>
      </div>

      {/* Pipeline Tree Content */}
      {isTreeExpanded && (
        <div className="p-3 space-y-2.5">
          {PIPELINE_STEPS.map((step, idx) => {
            const state = getStepState(step.key);
            const recordedDuration = stepTimes[step.key] || (state === 'completed' ? step.durationDefault : null);
            const isAccordionOpen = expandedStep === step.key;

            return (
              <div
                key={step.key}
                className={`relative rounded-xl border transition-all duration-200 ${
                  state === 'active'
                    ? 'border-primary/60 bg-primary/5 shadow-[0_0_16px_rgba(255,68,0,0.08)]'
                    : state === 'completed'
                    ? 'border-museum-gray bg-surface-container-lowest shadow-2xs hover:border-museum-gray/80'
                    : state === 'error'
                    ? 'border-error/40 bg-error-container/20'
                    : 'border-museum-gray/60 bg-surface/40 opacity-70'
                }`}
              >
                {/* Connecting Line between steps */}
                {idx < PIPELINE_STEPS.length - 1 && (
                  <div className="absolute left-[18px] top-[32px] bottom-[-14px] w-[1.5px] bg-museum-gray pointer-events-none z-0" />
                )}

                <div
                  onClick={() => toggleStepAccordion(step.key)}
                  className="flex items-center justify-between p-2.5 cursor-pointer z-10 relative"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Status Icon */}
                    <div className="shrink-0 flex items-center justify-center w-5 h-5">
                      {state === 'completed' && (
                        <div className="w-5 h-5 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-600">
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        </div>
                      )}
                      {state === 'active' && (
                        <Loader2 className="w-4 h-4 text-primary animate-spin" />
                      )}
                      {state === 'error' && (
                        <AlertCircle className="w-4 h-4 text-error" />
                      )}
                      {state === 'idle' && (
                        <Circle className="w-3.5 h-3.5 text-secondary/40" />
                      )}
                    </div>

                    {/* Step Name & Description */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-on-background truncate">
                          {step.label}
                        </span>
                        {state === 'active' && (
                          <span className="text-[10px] text-primary font-mono-code animate-pulse font-bold">
                            [PROCESSING]
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-secondary truncate">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {/* Duration Badge */}
                  <div className="shrink-0 ml-2">
                    {recordedDuration && (
                      <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-surface-container text-secondary border border-museum-gray font-medium">
                        {recordedDuration}
                      </span>
                    )}
                  </div>
                </div>

                {/* Sub-step Accordion Details */}
                {isAccordionOpen && (
                  <div className="px-3 pb-2.5 pt-1 text-[11px] font-mono-code text-secondary border-t border-museum-gray/60 mt-1">
                    <div className="space-y-1 bg-surface-container/60 p-2.5 rounded-lg border border-museum-gray/80">
                      <div className="text-primary flex items-center gap-1.5 font-bold">
                        <Terminal className="w-3 h-3" />
                        <span>Execution Details:</span>
                      </div>
                      {step.key === 'planning' && (
                        <>
                          <div className="text-secondary/80">• Synthesizing Floorplan node topology</div>
                          <div className="text-secondary/80">• Generating entities & REST contract schema</div>
                        </>
                      )}
                      {step.key === 'scaffolding' && (
                        <>
                          <div className="text-secondary/80">• Writing package.json & server entrypoint</div>
                          <div className="text-secondary/80">• Bootstrapping Tailwind & React 19 UI harness</div>
                        </>
                      )}
                      {step.key === 'verifying' && (
                        <>
                          <div className="text-secondary/80">• Checking AST parsing and module exports</div>
                          <div className="text-secondary/80">• Polling port allocation & HTTP 200 health gate</div>
                        </>
                      )}
                      {step.key === 'running' && (
                        <>
                          <div className="text-secondary/80">• InstaBox process running</div>
                          <div className="text-secondary/80">• Ephemeral iframe connection ready</div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {errorMessage && (
            <div className="p-2.5 rounded-lg border border-error/30 bg-error-container/20 text-error text-xs font-mono-code flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-error mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {logs.length > 0 && (
            <div className="mt-2 pt-2 border-t border-museum-gray/60 text-[10px] font-mono-code text-secondary flex justify-between items-center">
              <span>{logs.length} pipeline logs recorded</span>
              <span className="text-primary font-semibold">Auto-synced</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
