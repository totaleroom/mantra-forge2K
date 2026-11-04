import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Layers,
  Shield,
  Cpu,
  Database,
  Compass,
  FileText,
  RotateCcw,
  Zap,
  Check
} from 'lucide-react';

const CATEGORY_META = {
  architecture: { label: 'Architecture', icon: Layers, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  storage: { label: 'Storage & DB', icon: Database, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  auth: { label: 'Auth & Security', icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  scale: { label: 'Scale & Concurrency', icon: Cpu, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  ai: { label: 'AI & Observability', icon: Sparkles, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
};

export default function Step2SocraticView({
  questions = [],
  prompt = '',
  detectedArchetype = 'Standard Fullstack',
  onBackToIde,
  onProceedToInstaBox,
  onCompleteDeliberation,
  generatedPrd = null,
  isDeliberating = false,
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
      { label: 'Edge-First Distributed', value: 'edge', description: 'Cloudflare Workers / Vercel Edge untuk latensi terendah.' }
    ]
  };

  const catMeta = CATEGORY_META[currentQ.category] || CATEGORY_META.architecture;
  const CatIcon = catMeta.icon;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  // Sync custom input
  useEffect(() => {
    const existing = answers[currentQ.id];
    const isPredefined = currentQ.options?.some(o => o.value === existing);
    if (existing && !isPredefined) {
      setCustomInput(existing);
    } else {
      setCustomInput('');
    }
  }, [currentIndex, currentQ, answers]);

  // Sync PRD
  useEffect(() => {
    if (generatedPrd) {
      setLocalPrd(generatedPrd);
      setActiveTab('prd');
    }
  }, [generatedPrd]);

  const handleSelectOption = (val) => {
    setAnswers(prev => ({ ...prev, [currentQ.id]: val }));
    setCustomInput('');
  };

  const handleNext = () => {
    if (customInput.trim()) {
      handleSelectOption(customInput.trim());
    }
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleFinishGrill();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleFinishGrill = () => {
    onCompleteDeliberation?.({
      answers,
      archetype: detectedArchetype,
      prompt
    });
    setActiveTab('prd');
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 flex flex-col space-y-6 overflow-y-auto">
      {/* Header Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-museum-gray pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-mono-code font-bold">
            <Brain className="w-3.5 h-3.5" />
            <span>TAHAP 2 — SOCRATIC GRILL & PRD SPEC</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display-xl text-on-background">
            Bedah Intent & Arsitektur
          </h2>
          <p className="text-xs font-mono-code text-secondary">
            Domain terdeteksi: <strong className="text-primary">{detectedArchetype}</strong> • 10 Pertanyaan Socratic
          </p>
        </div>

        {/* View Switcher Tabs (Questions vs PRD Preview) */}
        <div className="flex items-center gap-1 bg-surface-container border border-museum-gray p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-code transition-all cursor-pointer ${
              activeTab === 'questions' ? 'bg-primary text-white font-bold shadow-2xs' : 'text-secondary hover:text-on-background'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Kuesioner ({answeredCount}/{totalQuestions})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prd')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-code transition-all cursor-pointer ${
              activeTab === 'prd' ? 'bg-primary text-white font-bold shadow-2xs' : 'text-secondary hover:text-on-background'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PRD Document</span>
          </button>
        </div>
      </div>

      {activeTab === 'questions' ? (
        <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-6 space-y-6 shadow-xl">
          {/* Progress Bar & Question Counter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-code">
              <span className="text-secondary font-bold">
                Pertanyaan {currentIndex + 1} dari {totalQuestions}
              </span>
              <span className="text-primary font-bold">{progressPercent}% Selesai</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Current Question Body */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-mono-code font-bold uppercase ${catMeta.bg} ${catMeta.color}`}>
                <CatIcon className="w-3 h-3" />
                <span>{catMeta.label}</span>
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold font-mono-code text-on-background">
              {currentQ.question}
            </h3>

            {currentQ.explanation && (
              <p className="text-xs sm:text-sm text-secondary font-mono-code leading-relaxed">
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
                    className={`flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs'
                        : 'border-museum-gray bg-surface-container hover:border-black/40 hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono-code text-on-background">
                        {opt.label}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-primary" />}
                    </div>
                    {opt.description && (
                      <span className="text-[11px] text-secondary font-mono-code mt-1 leading-relaxed">
                        {opt.description}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Answer Input */}
            <div className="pt-2">
              <label className="text-[11px] font-mono-code text-secondary block mb-1">
                Atau masukkan jawaban spesifik kamu sendiri:
              </label>
              <input
                type="text"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (e.target.value.trim()) {
                    setAnswers(prev => ({ ...prev, [currentQ.id]: e.target.value.trim() }));
                  }
                }}
                placeholder="Misal: Gunakan PostgreSQL dengan pgvector dan Redis cache..."
                className="w-full bg-surface-container border border-museum-gray rounded-xl px-3 py-2 text-xs font-mono-code text-on-background outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Stepper Footer Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-museum-gray/60">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-code border ${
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
                className="px-3 py-2 rounded-xl text-xs font-mono-code text-secondary hover:text-on-background cursor-pointer"
              >
                Ganti Ide
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono-code font-bold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer shadow-md"
              >
                <span>{currentIndex === totalQuestions - 1 ? 'Sintesis PRD & Lanjut' : 'Selanjutnya'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PRD Document Preview */
        <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-xs font-mono-code font-bold text-on-background">
                PRD Spec Document (Hasil Multi-Agent Swarm Deliberation)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="text-xs font-mono-code text-primary hover:underline cursor-pointer"
            >
              Ubah Jawaban Grill
            </button>
          </div>

          <textarea
            rows={12}
            value={localPrd || `# PRD: ${prompt.slice(0, 40) || 'Project'}\n\n## 1. Executive Summary\nSistem ${detectedArchetype} berbasis web fullstack.\n\n## 2. Core Features\n- Authentication & Team Role Multi-tenant\n- Dynamic Data Ingestion & Real-time State\n- Dashboard Analytics & Event Automation\n\n## 3. Architecture Decisions\n${Object.entries(answers).map(([k, v]) => `- ${k}: ${v}`).join('\n') || '- Standard high-efficiency TypeScript/Node.js stack'}\n\n## 4. Staging Rule\nFrontend dan visual mockup diverifikasi lebih dulu di InstaBox sebelum database/backend.`}
            onChange={(e) => setLocalPrd(e.target.value)}
            className="w-full bg-surface-container border border-museum-gray rounded-xl p-3 text-xs font-mono-code text-on-background leading-relaxed outline-none focus:border-primary font-mono"
          />

          {/* Action to proceed to InstaBox */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-code text-secondary hover:text-on-background cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Kuesioner</span>
            </button>

            <button
              type="button"
              onClick={onProceedToInstaBox}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-mono-code font-bold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer shadow-md"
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
