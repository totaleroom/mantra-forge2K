import React, { useState, useEffect, useCallback } from 'react';
import {
  Brain,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Layers,
  Shield,
  Cpu,
  Database,
  FileText,
  Check,
} from 'lucide-react';

const CATEGORY_META = {
  architecture: { label: 'Architecture', icon: Layers, color: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
  storage: { label: 'Storage & DB', icon: Database, color: 'text-blue-800', bg: 'bg-blue-50 border-blue-200' },
  auth: { label: 'Auth & Security', icon: Shield, color: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200' },
  scale: { label: 'Scale & Concurrency', icon: Cpu, color: 'text-purple-800', bg: 'bg-purple-50 border-purple-200' },
  ai: { label: 'AI & Observability', icon: Sparkles, color: 'text-rose-800', bg: 'bg-rose-50 border-rose-200' },
};

function buildDefaultPrd({ prompt, detectedArchetype, answers }) {
  const decisionLines = Object.entries(answers)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n');

  return `# PRD: ${(prompt || 'Project').slice(0, 60)}

## 1. Executive Summary
Sistem ${detectedArchetype} berbasis web fullstack.

## 2. Core Features
- Authentication & Team Role Multi-tenant
- Dynamic Data Ingestion & Real-time State
- Dashboard Analytics & Event Automation

## 3. Architecture Decisions
${decisionLines || '- Standard high-efficiency TypeScript/Node.js stack'}

## 4. Staging Rule
Frontend dan visual mockup diverifikasi lebih dulu di InstaBox sebelum database/backend.`;
}

export default function Step2SocraticView({
  questions = [],
  prompt = '',
  detectedArchetype = 'Standard Fullstack',
  onBackToIde,
  onProceedToInstaBox,
  onCompleteDeliberation,
  generatedPrd = null,
  onPrdChange,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [customInput, setCustomInput] = useState('');
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'prd'
  const [localPrd, setLocalPrd] = useState(generatedPrd || '');

  const totalQuestions = questions.length || 10;
  const currentQ = questions[currentIndex] || {
    id: `q_${currentIndex + 1}`,
    category: 'architecture',
    question: `Kebutuhan arsitektur spesifik untuk ${detectedArchetype}?`,
    explanation: 'Sistem membutuhkan kejelasan pola state, caching, dan boundary layanan.',
    options: [
      { label: 'Standard Modular Monolith', value: 'monolith', description: 'Cepat dideploy, minim overhead, cocok untuk MVP hingga 50k DAU.' },
      { label: 'Event-Driven Async Workers', value: 'event-driven', description: 'BullMQ + Redis untuk proses berat di latar belakang.' },
      { label: 'Edge-First Distributed', value: 'edge', description: 'Cloudflare Workers / Vercel Edge untuk latensi terendah.' },
    ],
  };

  const catMeta = CATEGORY_META[currentQ.category] || CATEGORY_META.architecture;
  const CatIcon = catMeta.icon;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  useEffect(() => {
    const existing = answers[currentQ.id];
    const isPredefined = currentQ.options?.some((o) => o.value === existing);
    if (existing && !isPredefined) {
      setCustomInput(existing);
    } else {
      setCustomInput('');
    }
  }, [currentIndex, currentQ, answers]);

  useEffect(() => {
    if (generatedPrd) {
      setLocalPrd(generatedPrd);
    }
  }, [generatedPrd]);

  const handleSelectOption = (val) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
    setCustomInput('');
  };

  const synthesizePrd = useCallback(
    (nextAnswers) => {
      const compiled = buildDefaultPrd({
        prompt,
        detectedArchetype,
        answers: nextAnswers,
      });
      setLocalPrd(compiled);
      onPrdChange?.(compiled);
    },
    [prompt, detectedArchetype, onPrdChange]
  );

  const handleFinishGrill = () => {
    const nextAnswers = customInput.trim()
      ? { ...answers, [currentQ.id]: customInput.trim() }
      : answers;
    if (customInput.trim()) setAnswers(nextAnswers);
    if (!localPrd.trim()) {
      synthesizePrd(nextAnswers);
    }
    onCompleteDeliberation?.({
      answers: nextAnswers,
      archetype: detectedArchetype,
      prompt,
    });
    setActiveTab('prd');
  };

  const handleNext = () => {
    if (customInput.trim()) {
      handleSelectOption(customInput.trim());
    }
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleFinishGrill();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const displayPrd =
    localPrd || buildDefaultPrd({ prompt, detectedArchetype, answers });

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 flex flex-col space-y-6 overflow-y-auto product-scroll">
      {/* Header Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-museum-gray pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-body-md font-semibold">
            <Brain className="w-3.5 h-3.5" />
            <span>Tahap 2 • PRD & Grill</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display-xl text-on-background">
            Bedah Intent & Arsitektur
          </h2>
          <p className="text-xs font-body-md text-secondary">
            Domain terdeteksi: <strong className="text-primary font-semibold">{detectedArchetype}</strong> •{' '}
            <span className="font-mono-code tabular-nums">{totalQuestions}</span> Pertanyaan Socratic
          </p>
        </div>

        {/* Accessible View Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Mode Socratic Grill"
          className="flex items-center gap-1 bg-surface-container border border-museum-gray p-1 rounded-xl overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'questions'}
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'questions'
                ? 'bg-surface-container-lowest text-primary border-b-2 border-primary shadow-2xs'
                : 'text-secondary hover:text-on-background'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Kuesioner ({answeredCount}/{totalQuestions})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'prd'}
            onClick={() => setActiveTab('prd')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'prd'
                ? 'bg-surface-container-lowest text-primary border-b-2 border-primary shadow-2xs'
                : 'text-secondary hover:text-on-background'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PRD Document</span>
          </button>
        </div>
      </div>

      {activeTab === 'questions' ? (
        <div
          role="tabpanel"
          className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-6 space-y-6 shadow-md"
        >
          {/* Progress Bar & Quick Jump Pills */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-body-md gap-2 flex-wrap">
              <span className="text-secondary font-medium">
                Pertanyaan <span className="font-mono-code tabular-nums font-bold text-on-background">{currentIndex + 1}</span> dari{' '}
                <span className="font-mono-code tabular-nums">{totalQuestions}</span>
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {Array.from({ length: totalQuestions }).map((_, idx) => {
                  const qId = questions[idx]?.id || `q_${idx + 1}`;
                  const isAnswered = !!answers[qId];
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={qId}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Pertanyaan ${idx + 1}`}
                      className={`w-6 h-6 rounded-md text-[10px] font-mono-code tabular-nums font-semibold transition-colors cursor-pointer border ${
                        isCurrent
                          ? 'bg-primary text-white border-primary'
                          : isAnswered
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-surface-container text-secondary border-museum-gray hover:text-on-background'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <span className="text-primary font-mono-code tabular-nums font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Current Question Body */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-body-md font-semibold ${catMeta.bg} ${catMeta.color}`}>
                <CatIcon className="w-3 h-3" />
                <span>{catMeta.label}</span>
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold font-display-xl text-on-background leading-snug">
              {currentQ.question}
            </h3>

            {currentQ.explanation && (
              <p className="text-xs sm:text-sm text-secondary font-body-md leading-relaxed">
                {currentQ.explanation}
              </p>
            )}

            {/* Predefined Option Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {currentQ.options?.map((opt, oIdx) => {
                const isSelected = answers[currentQ.id] === opt.value;
                return (
                  <button
                    key={opt.value || oIdx}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`flex flex-col text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary/8 ring-1 ring-primary/25 shadow-2xs'
                        : 'border-museum-gray bg-surface-container hover:border-on-background/40 hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold font-body-md text-on-background">
                        {opt.label}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
                    </div>
                    {opt.description && (
                      <span className="text-xs text-secondary font-body-md mt-1 leading-relaxed">
                        {opt.description}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Answer Input */}
            <div className="pt-2">
              <label className="text-xs font-body-md font-medium text-secondary block mb-1.5">
                Atau masukkan jawaban spesifik kamu sendiri:
              </label>
              <input
                type="text"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (e.target.value.trim()) {
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value.trim() }));
                  }
                }}
                placeholder="Misal: Gunakan PostgreSQL dengan pgvector dan Redis cache..."
                className="w-full bg-surface-container border border-museum-gray rounded-xl px-3.5 py-2.5 text-base sm:text-xs font-body-md text-on-background outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Stepper Footer Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-museum-gray/60 flex-wrap gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className={`flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-body-md font-medium border transition-colors ${
                currentIndex > 0
                  ? 'border-museum-gray text-secondary hover:text-on-background hover:bg-surface-container cursor-pointer'
                  : 'border-transparent text-secondary/40 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToIde}
                className="min-h-[38px] px-3 py-2 rounded-xl text-xs font-body-md font-medium text-secondary hover:text-on-background cursor-pointer"
              >
                Ganti Ide
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 min-h-[38px] px-5 py-2 rounded-xl text-xs font-body-md font-semibold bg-primary text-white hover:bg-primary-accent transition-colors cursor-pointer shadow-sm"
              >
                <span>{currentIndex === totalQuestions - 1 ? 'Sintesis PRD & Lanjut' : 'Selanjutnya'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PRD Document Preview */
        <div
          role="tabpanel"
          className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-xs sm:text-sm font-body-md font-semibold text-on-background">
                Dokumen PRD
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => synthesizePrd(answers)}
                className="text-xs font-body-md font-medium text-secondary hover:text-on-background cursor-pointer"
              >
                Perbarui PRD dari Jawaban
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className="text-xs font-body-md font-semibold text-primary hover:underline cursor-pointer"
              >
                Ubah Jawaban Grill
              </button>
            </div>
          </div>

          <textarea
            rows={12}
            value={displayPrd}
            onChange={(e) => {
              setLocalPrd(e.target.value);
              onPrdChange?.(e.target.value);
            }}
            aria-label="Dokumen PRD"
            className="w-full bg-surface-container border border-museum-gray rounded-xl p-3.5 text-xs font-mono-code text-on-background leading-relaxed outline-none focus:border-primary"
          />

          <div className="flex items-center justify-between pt-2 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="flex items-center gap-1.5 min-h-[38px] px-3 py-2 rounded-xl text-xs font-body-md font-medium text-secondary hover:text-on-background cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Kuesioner</span>
            </button>

            <button
              type="button"
              onClick={onProceedToInstaBox}
              className="flex items-center gap-2 min-h-[40px] px-6 py-2 rounded-xl text-xs sm:text-sm font-body-md font-semibold bg-primary text-white hover:bg-primary-accent transition-colors cursor-pointer shadow-sm"
            >
              <span>Lanjut ke InstaBox Mockup (Tahap 3)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
