import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  Mic,
  MicOff,
  Box,
  Layers,
  Database,
  Shield,
  Zap,
  Code2,
  FolderGit2,
  HelpCircle,
  Clock,
  ChevronRight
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
  detectedArchetype = 'Standard Fullstack',
  onSelectArchetype,
  onOpenTemplates,
  onOpenProjects,
  projectsCount = 0,
  onProceedToSocratic,
  isGenerating = false,
}) {
  const [charCount, setCharCount] = useState(prompt.length);
  const [selectedArch, setSelectedArch] = useState('saas');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setCharCount(prompt.length);
  }, [prompt]);

  // Speech Recognition fallback (Web Speech API)
  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Browser kamu belum mendukung Speech Recognition. Silakan ketik langsung ide aplikasimu.');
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
    } catch (e) {
      setIsListening(false);
    }
  };

  const handleSelectSample = (arch) => {
    setSelectedArch(arch.id);
    onSelectArchetype?.(arch.label);
    if (!prompt.trim() || prompt.length < 30) {
      setPrompt(arch.sample);
    }
  };

  const isValid = prompt.trim().length >= 20;

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-4xl mx-auto overflow-y-auto">
      {/* Center Hero Heading */}
      <div className="text-center space-y-3 mb-8 max-w-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono-code font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>TAHAP 1 — KLASIFIKASI INTENT</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-on-background font-display-xl">
          Mau bikin aplikasi apa?
        </h1>
        <p className="text-sm sm:text-base text-secondary font-mono-code">
          Tulis ide aplikasimu secara bebas. Sistem akan membedah kebutuhan arsitektur lewat Socratic Grill dan membuat mockup interaktif di InstaBox.
        </p>
      </div>

      {/* Main Textarea Container Card */}
      <div className="w-full bg-surface-container-lowest border border-museum-gray rounded-2xl shadow-xl p-4 sm:p-6 space-y-4 focus-within:border-primary/50 transition-all">
        {/* Archetype Quick Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-[11px] font-mono-code text-secondary shrink-0 mr-1 font-semibold uppercase">Pola:</span>
          {STARTER_ARCHETYPES.map((arch) => {
            const isPicked = selectedArch === arch.id;
            return (
              <button
                key={arch.id}
                type="button"
                onClick={() => handleSelectSample(arch)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-code whitespace-nowrap transition-all cursor-pointer ${
                  isPicked
                    ? 'bg-primary text-white font-bold shadow-2xs'
                    : 'bg-surface-container border border-museum-gray text-secondary hover:text-on-background hover:bg-surface-container-high'
                }`}
              >
                <span>{arch.label}</span>
              </button>
            );
          })}
        </div>

        {/* Textarea Field */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='Contoh: "Aplikasi multi-tenant SaaS untuk manajemen invoice dan reimbursement karyawan, ada verifikasi dokumen otomatis, pembayaran Midtrans, dan bot reminder WhatsApp..."'
            className="w-full bg-transparent resize-none outline-none text-sm sm:text-base text-on-background placeholder:text-secondary/50 font-mono-code leading-relaxed"
          />
        </div>

        {/* Bottom Bar: Character count, Voice button, Template picker & Proceed button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-museum-gray/60">
          <div className="flex items-center gap-2">
            {/* Voice Input */}
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code transition-all cursor-pointer border ${
                isListening
                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/30 animate-pulse font-bold'
                  : 'bg-surface-container border-museum-gray text-secondary hover:text-on-background'
              }`}
              title="Input ide lewat suara (Bahasa Indonesia)"
            >
              {isListening ? <MicOff className="w-3.5 h-3.5 text-rose-500" /> : <Mic className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isListening ? 'Mendengarkan...' : 'Suara'}</span>
            </button>

            {/* Template Selector Button */}
            <button
              type="button"
              onClick={onOpenTemplates}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-code bg-surface-container border border-museum-gray text-secondary hover:text-on-background hover:border-black/40 transition-all cursor-pointer"
            >
              <Box className="w-3.5 h-3.5 text-primary" />
              <span>Pilih Template</span>
            </button>

            {/* Character Indicator */}
            <span
              className={`text-xs font-mono-code tabular-nums ml-1 ${
                charCount > 0 && charCount < 20 ? 'text-rose-400 font-semibold' : 'text-secondary/70'
              }`}
            >
              {charCount > 0 && charCount < 20 ? `Minimal 20 karakter (${charCount}/20)` : `${charCount} karakter`}
            </span>
          </div>

          {/* Action: Lanjut ke Socratic Grill */}
          <button
            type="button"
            disabled={!isValid || isGenerating}
            onClick={onProceedToSocratic}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-mono-code font-bold transition-all shadow-md cursor-pointer ${
              isValid && !isGenerating
                ? 'bg-primary text-white hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98]'
                : 'bg-museum-gray/50 text-secondary/60 cursor-not-allowed opacity-60'
            }`}
          >
            <span>Lanjut ke Socratic Grill</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Footer Helper / Previous Projects Drawer */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-mono-code text-secondary">
        {projectsCount > 0 && (
          <button
            type="button"
            onClick={onOpenProjects}
            className="flex items-center gap-1.5 text-primary hover:underline cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Lihat {projectsCount} proyek sebelumnya</span>
          </button>
        )}
        <span className="hidden sm:inline">•</span>
        <span className="text-secondary/70">
          Privasi kode: Zero Code Upload (Metadata & ringkasan saja)
        </span>
      </div>
    </div>
  );
}
