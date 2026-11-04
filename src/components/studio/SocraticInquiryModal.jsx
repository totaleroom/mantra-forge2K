import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Zap,
  Layers,
  Shield,
  Cpu,
  Database,
  X,
  Keyboard,
  Compass
} from 'lucide-react';

const CATEGORY_META = {
  architecture: { label: 'Architecture', icon: Layers, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  storage: { label: 'Storage & DB', icon: Database, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  auth: { label: 'Auth & Security', icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  scale: { label: 'Scale & Concurrency', icon: Cpu, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  ai: { label: 'AI & Observability', icon: Sparkles, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
};

export default function SocraticInquiryModal({
  isOpen,
  onClose,
  questions = [],
  prompt = '',
  detectedArchetype = 'Standard Fullstack',
  onCompleteDeliberation,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [customInput, setCustomInput] = useState('');
  const [slideDirection, setSlideDirection] = useState('forward');
  const [isDeliberating, setIsDeliberating] = useState(false);
  const containerRef = useRef(null);

  // Sync current custom input if answer was custom
  useEffect(() => {
    if (!questions[currentIndex]) return;
    const currentQ = questions[currentIndex];
    const existing = answers[currentQ.id];
    const isPredefined = currentQ.options?.some(o => o.value === existing);
    if (existing && !isPredefined) {
      setCustomInput(existing);
    } else {
      setCustomInput('');
    }
  }, [currentIndex, questions]);

  // Keyboard navigation & enter shortcut
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // Enter to advance if answer is selected or customInput is typed
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const currentQ = questions[currentIndex];
        if (!currentQ) return;

        if (customInput.trim()) {
          handleSelectOption(customInput.trim());
          advanceNext();
        } else if (answers[currentQ.id]) {
          advanceNext();
        }
        return;
      }

      // Number keys 1-4 for quick pill selection if input isn't active
      if (['1', '2', '3', '4'].includes(e.key) && document.activeElement?.tagName !== 'INPUT') {
        const optionIdx = parseInt(e.key, 10) - 1;
        const currentQ = questions[currentIndex];
        if (currentQ?.options?.[optionIdx]) {
          e.preventDefault();
          handleSelectOption(currentQ.options[optionIdx].value);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, answers, customInput, questions]);

  if (!isOpen || !questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex] || questions[0];
  const totalQuestions = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const selectedAnswer = answers[currentQ.id];

  const handleSelectOption = (val) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: val,
    }));
  };

  const advanceNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setSlideDirection('forward');
      setCurrentIndex((prev) => prev + 1);
    } else {
      triggerDeliberativePass();
    }
  };

  const advancePrev = () => {
    if (currentIndex > 0) {
      setSlideDirection('backward');
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const triggerDeliberativePass = async () => {
    setIsDeliberating(true);
    try {
      if (onCompleteDeliberation) {
        await onCompleteDeliberation(answers);
      }
      onClose();
    } catch (err) {
      console.error('[Socratic] Deliberative pass error:', err);
    } finally {
      setIsDeliberating(false);
    }
  };

  const CategoryIcon = CATEGORY_META[currentQ.category]?.icon || HelpCircle;
  const categoryMeta = CATEGORY_META[currentQ.category] || {
    label: currentQ.category || 'Domain',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        ref={containerRef}
        className="w-full max-w-2xl bg-[#0F1117] border border-[#272A34] rounded-2xl shadow-2xl overflow-hidden flex flex-col relative text-[#eae7e7]"
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232734] bg-[#161922]/80 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#AB2F00]/20 text-[#FF5500] border border-[#FF5500]/30 shadow-sm">
              <Brain className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  10-Question Dynamic Socratic Engine
                </h3>
                <span className="rounded-full bg-[#FF5500]/15 text-[#FF5500] px-2 py-0.5 text-[10px] font-mono-code font-bold border border-[#FF5500]/30">
                  {detectedArchetype}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Multi-agent pre-flight inquiry • Expander, Strategist & Challenger Swarm
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar Strip */}
        <div className="w-full bg-[#1A1D27] h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#AB2F00] to-[#FF5500] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Step Indicator & Category Pill */}
        <div className="flex items-center justify-between px-6 pt-4 pb-1">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-code font-medium border ${categoryMeta.bg} ${categoryMeta.color}`}>
              <CategoryIcon className="w-3.5 h-3.5" />
              <span>{categoryMeta.label}</span>
            </span>
            <span className="text-xs font-mono-code text-neutral-400">
              Question <span className="text-white font-bold">{currentIndex + 1}</span> of {totalQuestions}
            </span>
          </div>

          {/* Quick jump step dots */}
          <div className="flex items-center gap-1">
            {questions.map((q, idx) => {
              const isAnswered = !!answers[q.id];
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    isCurrent
                      ? 'bg-[#FF5500] scale-125 shadow-[0_0_8px_rgba(255,85,0,0.6)]'
                      : isAnswered
                      ? 'bg-emerald-500/80 hover:bg-emerald-400'
                      : 'bg-[#2B3040] hover:bg-[#3D445A]'
                  }`}
                  title={`Question ${idx + 1}: ${isAnswered ? 'Answered' : 'Pending'}`}
                />
              );
            })}
          </div>
        </div>

        {/* Main Question Card with Slide Animation */}
        <div className="px-6 py-4 flex-1 min-h-[300px] flex flex-col justify-between">
          <div
            key={currentQ.id}
            className={`transition-all duration-200 ${
              slideDirection === 'forward'
                ? 'animate-in fade-in-50 slide-in-from-right-4'
                : 'animate-in fade-in-50 slide-in-from-left-4'
            }`}
          >
            <h4 className="text-base font-semibold text-white mb-1.5 leading-snug">
              {currentQ.question}
            </h4>
            <p className="text-xs text-neutral-400 mb-4 leading-relaxed italic bg-[#161922] p-2.5 rounded-lg border border-[#272A34]">
              <span className="text-[#FF5500] font-semibold not-italic mr-1">Reasoning:</span>
              {currentQ.reasoning}
            </p>

            {/* Predefined Options Grid */}
            <div className="space-y-2 mb-4">
              {currentQ.options?.map((opt, oIdx) => {
                const isSelected = selectedAnswer === opt.value;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer group ${
                      isSelected
                        ? 'bg-[#FF5500]/10 border-[#FF5500] text-white shadow-[0_0_15px_rgba(255,85,0,0.15)]'
                        : 'bg-[#161922] border-[#272A34] text-neutral-300 hover:border-neutral-500/60 hover:bg-[#1C202B]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-mono-code font-bold mt-0.5 border ${
                        isSelected
                          ? 'bg-[#FF5500] text-white border-[#FF5500]'
                          : 'bg-[#222634] text-neutral-400 border-[#2E3446] group-hover:border-neutral-400'
                      }`}
                    >
                      {oIdx + 1}
                    </span>
                    <div className="flex-1">
                      <div className="text-xs font-semibold flex items-center justify-between">
                        <span>{opt.label}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5500]" />}
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">
                        {opt.value}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Answer Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Or type custom architectural constraint / nuance..."
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (e.target.value.trim()) {
                    handleSelectOption(e.target.value.trim());
                  }
                }}
                className="w-full bg-[#161922] border border-[#272A34] rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-500 outline-none focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500]/30 transition-all font-mono-code"
              />
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#232734]">
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 font-mono-code">
              <Keyboard className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-[#222634] text-neutral-200 border border-[#31374A] font-bold">Enter ↵</kbd> to proceed</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={advancePrev}
                disabled={currentIndex === 0}
                className="px-3 py-1.5 rounded-lg border border-[#2B3040] text-xs font-medium text-neutral-300 hover:bg-[#1E222E] disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              {currentIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={advanceNext}
                  className="px-4 py-1.5 rounded-lg bg-[#FF5500] hover:bg-[#FF5500]/90 text-white text-xs font-bold transition-all shadow-[0_2px_10px_rgba(255,85,0,0.3)] flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={triggerDeliberativePass}
                  disabled={isDeliberating}
                  className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#AB2F00] to-[#FF5500] hover:opacity-95 text-white text-xs font-bold transition-all shadow-[0_4px_16px_rgba(255,85,0,0.4)] flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isDeliberating ? 'Deliberating Swarm...' : 'Complete Deliberation (10/10)'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
