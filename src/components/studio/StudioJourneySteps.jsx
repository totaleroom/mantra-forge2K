import React from 'react';
import { Check, Sparkles, Brain, Box, CheckSquare } from 'lucide-react';

export const JOURNEY_STEPS = [
  { key: 1, id: 'ide', label: 'Ide', desc: 'Intent & Archetype', icon: Sparkles },
  { key: 2, id: 'socratic', label: 'PRD & Grill', desc: 'Socratic Inquiry', icon: Brain },
  { key: 3, id: 'instabox', label: 'Live Mockup', desc: 'InstaBox Checkpoint', icon: Box },
  { key: 4, id: 'tasks', label: 'Agent Tasks', desc: 'Roadmap & Handoff', icon: CheckSquare },
];

export default function StudioJourneySteps({
  currentStep = 1,
  maxReachedStep = 1,
  onStepChange,
  className = '',
}) {
  return (
    <nav aria-label="Journey Progress" className={`flex items-center ${className}`}>
      <ol className="flex items-center gap-1 sm:gap-2">
        {JOURNEY_STEPS.map((step, idx) => {
          const isDone = step.key < currentStep;
          const isActive = step.key === currentStep;
          const isClickable = step.key <= Math.max(currentStep, maxReachedStep);
          const Icon = step.icon;

          return (
            <li key={step.id} className="flex items-center">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepChange?.(step.key)}
                className={`group flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-xl text-xs font-mono-code transition-all cursor-pointer ${
                  !isClickable ? 'opacity-40 cursor-not-allowed' : 'hover:bg-surface-container'
                } ${
                  isActive
                    ? 'bg-primary/10 text-primary border border-primary/30 font-bold shadow-2xs'
                    : isDone
                    ? 'text-on-background/80 hover:text-on-background'
                    : 'text-secondary'
                }`}
                title={`Langkah ${step.key}: ${step.label} (${step.desc})`}
              >
                {/* Step Circle / Checkmark */}
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all ${
                    isDone
                      ? 'bg-primary text-white shadow-2xs'
                      : isActive
                      ? 'border-2 border-primary text-primary bg-surface-container-lowest'
                      : 'border border-museum-gray text-secondary bg-surface-container'
                  }`}
                >
                  {isDone ? <Check className="size-3 stroke-[3]" /> : step.key}
                </span>

                {/* Step Text */}
                <div className="flex flex-col text-left">
                  <span
                    className={`text-[11px] sm:text-xs tracking-tight leading-tight transition-colors ${
                      isActive ? 'text-primary font-bold' : isDone ? 'text-on-background font-semibold' : 'text-secondary'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </button>

              {/* Connecting Line */}
              {idx < JOURNEY_STEPS.length - 1 && (
                <div
                  className={`mx-1 sm:mx-1.5 h-0.5 w-4 sm:w-8 shrink-0 rounded-full transition-all ${
                    step.key < currentStep ? 'bg-primary' : 'bg-museum-gray/60'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
