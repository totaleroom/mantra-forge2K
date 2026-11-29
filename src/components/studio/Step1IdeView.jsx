import React, { useState, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  Mic,
  MicOff,
  Box,
  Layers,
  Zap,
  Code2,
  Clock,
} from 'lucide-react';

export const STARTER_ARCHETYPES = [
  { id: 'saas', label: 'Multi-Tenant SaaS', desc: 'B2B subscription, multi-org & team roles', icon: Layers, sample: 'SaaS Multi-tenant platform manajemen invoice otomatis dengan payment gateway Midtrans dan role tim.' },
  { id: 'fintech', label: 'FinTech & Trading', desc: 'Portfolio tracker, real-time alerts & risk gate', icon: Zap, sample: 'Platform analisis portofolio kripto dan saham real-time dengan chart interaktif dan simulasi resiko.' },
  { id: 'ai-agent', label: 'AI Agent & Bot', desc: 'Multi-agent orchestration, streaming chat & tools', icon: Sparkles, sample: 'Aplikasi AI agent customer service WhatsApp terhubung ke basis pengetahuan Notion dan database pesanan.' },
  { id: 'ecommerce', label: 'E-Commerce Store', desc: 'Catalog, cart checkout & shipping integration', icon: Box, sample: 'Toko online e-commerce modern dengan checkout ekspres, kalkulator ongkir otomatis, dan katalog visual.' },
  { id: 'custom', label: 'Custom Web App', desc: 'Spesifikasi bebas dari nol sesuai ide kamu', icon: Code2, sample: 'Aplikasi tracking habits dan pencatatan kesehatan harian dengan reminder harian dan gamifikasi level.' },
];

export default function Step1IdeView({
  prompt = '',
  setPrompt,
  onSelectArchetype,
  onOpenTemplates,
  onOpenProjects,
  projectsCount = 0,
  onProceedToSocratic,
  isGenerating = false,
  onNotify,
}) {
  const charCount = prompt.length;
  const [selectedArch, setSelectedArch] = useState('saas');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef(null);

  const activeArchetype = STARTER_ARCHETYPES.find((a) => a.id === selectedArch) || STARTER_ARCHETYPES[0];

  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      onNotify?.('Browser kamu belum mendukung Speech Recognition. Silakan ketik langsung ide aplikasimu.', 'warning');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'id-ID';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSelectArchetype = (arch) => {
    setSelectedArch(arch.id);
    onSelectArchetype?.(arch.label);
    if (!prompt.trim()) {
      setPrompt(arch.sample);
    }
  };

  const isValid = prompt.trim().length >= 20;

  const handleTextareaKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && isValid && !isGenerating) {
      e.preventDefault();
      onProceedToSocratic?.();
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-4xl mx-auto overflow-y-auto product-scroll">
      {/* Center Hero Heading */}
      <div className="text-center space-y-2.5 mb-7 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-body-md font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Tahap 1 • Ide</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-on-background font-display-xl">
          Mau bikin aplikasi apa?
        </h1>
        <p className="text-sm sm:text-base text-secondary font-body-md leading-relaxed">
          Tulis ide aplikasi Anda. Sistem akan menyusun spesifikasi dan mockup interaktif.
        </p>
      </div>

      {/* Main Textarea Container Card */}
      <div className="w-full bg-surface-container-lowest border border-museum-gray rounded-2xl shadow-lg p-4 sm:p-6 space-y-4 focus-within:border-primary/60 transition-colors">
        {/* Archetype Quick Pills */}
        <div className="flex items-center justify-between gap-2 flex-wrap border-b border-museum-gray/60 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs font-body-md text-secondary shrink-0 mr-1 font-medium">Pola:</span>
            {STARTER_ARCHETYPES.map((arch) => {
              const isPicked = selectedArch === arch.id;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => handleSelectArchetype(arch)}
                  className={`flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg text-xs font-body-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isPicked
                      ? 'bg-primary text-white shadow-2xs'
                      : 'bg-surface-container border border-museum-gray text-secondary hover:text-on-background hover:bg-surface-container-high'
                  }`}
                >
                  <span>{arch.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPrompt(activeArchetype.sample)}
            className="text-xs font-body-md font-medium text-primary hover:underline cursor-pointer shrink-0"
          >
            Isi contoh {activeArchetype.label}
          </button>
        </div>

        {/* Textarea Field (16px to prevent mobile iOS zoom) */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            aria-label="Deskripsi ide aplikasi"
            placeholder='Contoh: "Aplikasi multi-tenant SaaS untuk manajemen invoice dan reimbursement karyawan, ada verifikasi dokumen otomatis, pembayaran Midtrans, dan bot reminder WhatsApp..."'
            className="w-full bg-transparent resize-none outline-none text-base text-on-background placeholder:text-secondary/60 font-body-md leading-relaxed"
          />
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-museum-gray/60">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium transition-colors cursor-pointer border ${
                isListening
                  ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                  : 'bg-surface-container border-museum-gray text-secondary hover:text-on-background'
              }`}
              title="Input ide lewat suara (Bahasa Indonesia)"
            >
              {isListening ? <MicOff className="w-3.5 h-3.5 text-rose-700" /> : <Mic className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isListening ? 'Mendengarkan...' : 'Suara'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTemplates}
              className="flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium bg-surface-container border border-museum-gray text-secondary hover:text-on-background hover:border-on-background/40 transition-colors cursor-pointer"
            >
              <Box className="w-3.5 h-3.5 text-primary" />
              <span>Pilih Template</span>
            </button>

            <span
              className={`text-xs font-mono-code tabular-nums ml-1 ${
                charCount > 0 && charCount < 20 ? 'text-rose-700 font-semibold' : 'text-secondary'
              }`}
            >
              {charCount > 0 && charCount < 20 ? `Minimal 20 karakter (${charCount}/20)` : `${charCount} karakter`}
            </span>
          </div>

          <button
            type="button"
            disabled={!isValid || isGenerating}
            onClick={onProceedToSocratic}
            className={`flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-xl text-xs sm:text-sm font-body-md font-semibold transition-colors shadow-sm cursor-pointer ${
              isValid && !isGenerating
                ? 'bg-primary text-white hover:bg-primary-accent'
                : 'bg-museum-gray text-secondary cursor-not-allowed opacity-70'
            }`}
          >
            <span>{isGenerating ? 'Memproses...' : 'Lanjut ke Socratic Grill'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Footer Helper */}
      {projectsCount > 0 && (
        <div className="mt-5 flex items-center justify-center text-xs font-body-md text-secondary">
          <button
            type="button"
            onClick={onOpenProjects}
            className="flex items-center gap-1.5 text-primary font-medium hover:underline cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Lihat {projectsCount} proyek sebelumnya</span>
          </button>
        </div>
      )}
    </div>
  );
}
