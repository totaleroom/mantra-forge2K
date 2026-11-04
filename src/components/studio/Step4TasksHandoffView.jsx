import React, { useState } from 'react';
import {
  CheckSquare,
  Play,
  Terminal,
  Copy,
  Check,
  Download,
  Share2,
  FolderGit2,
  Cpu,
  Layers,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Shield,
  Clock
} from 'lucide-react';

const AGENT_HARNESSES = [
  { id: 'hermes', name: 'Hermes Agent', cli: 'hermes', desc: 'Private VPS cognitive engine (Nous Research)', logo: '⚡' },
  { id: 'opencode', name: 'OpenCode 2', cli: 'opencode', desc: 'Open-source autonomous terminal coding agent', logo: '💻' },
  { id: 'dirac', name: 'Dirac Engine', cli: 'dirac', desc: 'High-speed speculative coding harness', logo: '🌀' },
  { id: 'orca', name: 'Orca ADE', cli: 'orca', desc: 'Mobile-paired persistent worktree environment', logo: '🐳' },
  { id: 'claudecode', name: 'Claude Code', cli: 'claude', desc: 'Anthropic official autonomous coding CLI', logo: '✨' },
  { id: 'cursor', name: 'Cursor / Windsurf', cli: 'cursor', desc: 'Rules & context packs (.cursorrules)', logo: '🎯' },
  { id: 'ag', name: 'Antigravity CLI', cli: 'ag', desc: 'Google Gemini 3.8 Flash high-throughput harness', logo: '🚀' },
  { id: 'omp', name: 'Oh-My-Pi (OMP)', cli: 'omp', desc: 'Terminal AI pair-programmer with ACP bridge', logo: '🥧' },
];

export default function Step4TasksHandoffView({
  planId = 'pack_live_2026',
  projectTitle = 'Project Tracker & CPM',
  prompt = '',
  detectedArchetype = 'Standard Fullstack',
  onBackToInstaBox,
  onOpenUniversalHandoff,
  onExportGithub,
  onExportZip,
  onTriggerAutonomousBuild,
  isBuilding = false,
}) {
  const [selectedAgent, setSelectedAgent] = useState('hermes');
  const [copied, setCopied] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 't1', phase: 1, layer: 'frontend', title: 'Halaman Dashboard & Mock Data', status: 'done', desc: 'Implementasi kartu metrik, bento grid, dan interaktivitas mockup.' },
    { id: 't2', phase: 1, layer: 'frontend', title: 'Komponen Form & Validasi Input', status: 'done', desc: 'Validasi form client-side dengan Zod dan feedback Sonner.' },
    { id: 't3', phase: 2, layer: 'backend', title: 'Setup Prisma SQLite WAL & Schema Migration', status: 'todo', desc: 'Generate skema database untuk Workspace, User, dan Project.' },
    { id: 't4', phase: 2, layer: 'backend', title: 'Implementasi Better-Auth & API Gateway', status: 'todo', desc: 'Endpoint autentikasi session cookie dan proteksi route.' },
    { id: 't5', phase: 3, layer: 'deploy', title: 'Nginx Subpath & Production Hardening', status: 'todo', desc: 'Konfigurasi reverse proxy SSL dan zero-downtime reload.' },
  ]);

  const activeAgentMeta = AGENT_HARNESSES.find(a => a.id === selectedAgent) || AGENT_HARNESSES[0];

  const agentCommand = `npx mantra link --agent ${activeAgentMeta.id} --plan ${planId} --archetype "${detectedArchetype}"`;

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(agentCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleTaskStatus = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === 'done' ? 'todo' : 'done';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const completedCount = tasks.filter(t => t.status === 'done').length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 flex flex-col space-y-6 overflow-y-auto">
      {/* Top Bar Navigation & Info */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-museum-gray pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono-code font-bold">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>TAHAP 4 — ROADMAP, TASKS & AGENT HANDOFF</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display-xl text-on-background">
            Eksekusi & Orkestrasi Agent
          </h2>
          <p className="text-xs font-mono-code text-secondary">
            Proyek: <strong className="text-primary">{projectTitle}</strong> • {completedCount} dari {tasks.length} task selesai ({progressPercent}%)
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToInstaBox}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono-code border border-museum-gray text-secondary hover:text-on-background hover:bg-surface-container cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>InstaBox</span>
          </button>

          <button
            type="button"
            onClick={onExportZip}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono-code bg-surface-container border border-museum-gray text-on-background hover:border-black/50 transition-all cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ZIP</span>
          </button>

          <button
            type="button"
            onClick={onExportGithub}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono-code bg-surface-container border border-museum-gray text-on-background hover:border-black/50 transition-all cursor-pointer shadow-2xs"
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </button>

          <button
            type="button"
            onClick={onOpenUniversalHandoff}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-mono-code font-bold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer shadow-md"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Universal Handoff</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Phased Tasks Kanban / Checklist (7/12) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3">
              <span className="text-xs font-mono-code font-bold text-on-background flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-primary" />
                <span>Phased Task Execution (Frontend First → Backend)</span>
              </span>
              <span className="text-[11px] font-mono-code text-secondary">
                Aturan NgodingPakeAI: Satu per satu
              </span>
            </div>

            {/* Task Items */}
            <div className="space-y-2.5">
              {tasks.map((t, idx) => {
                const isDone = t.status === 'done';
                return (
                  <div
                    key={t.id}
                    onClick={() => toggleTaskStatus(t.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isDone
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : 'border-museum-gray bg-surface-container hover:border-primary/40'
                    }`}
                  >
                    <div className="mt-0.5">
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-museum-gray bg-surface'
                      }`}>
                        {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono-code font-bold uppercase px-2 py-0.5 rounded-md bg-surface-container-high border border-museum-gray text-secondary">
                          Fase {t.phase}: {t.layer}
                        </span>
                        <span className={`text-xs font-mono-code font-bold ${isDone ? 'line-through text-secondary' : 'text-on-background'}`}>
                          {t.title}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono-code text-secondary leading-relaxed">
                        {t.desc}
                      </p>
                    </div>

                    <span className={`text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md ${
                      isDone ? 'text-emerald-500 bg-emerald-500/10' : 'text-amber-500 bg-amber-500/10'
                    }`}>
                      {isDone ? 'Selesai' : 'Belum'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Universal Agent Orchestra Handoff (5/12) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3">
              <span className="text-xs font-mono-code font-bold text-on-background flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" />
                <span>Hubungkan AI Coding Agent</span>
              </span>
            </div>

            {/* Agent Selector Grid */}
            <div className="grid grid-cols-2 gap-2">
              {AGENT_HARNESSES.map((agent) => {
                const isSelected = selectedAgent === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgent(agent.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/30 font-bold'
                        : 'border-museum-gray bg-surface-container hover:border-black/40'
                    }`}
                  >
                    <span className="text-base">{agent.logo}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-mono-code text-on-background truncate">
                        {agent.name}
                      </div>
                      <div className="text-[10px] font-mono-code text-secondary truncate">
                        CLI: {agent.cli}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Agent Command Box */}
            <div className="space-y-2 pt-2">
              <label className="text-[11px] font-mono-code text-secondary font-semibold">
                Jalankan di terminal proyek kamu:
              </label>
              <div className="bg-surface-container border border-museum-gray rounded-xl p-3 flex items-center justify-between gap-2 font-mono text-xs text-on-background">
                <code className="truncate text-primary">{agentCommand}</code>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="shrink-0 p-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest border border-museum-gray text-secondary hover:text-on-background transition-colors cursor-pointer"
                  title="Salin perintah"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Agent Harness Description */}
            <div className="p-3 rounded-xl bg-surface-container/60 border border-museum-gray/60 space-y-1">
              <div className="text-xs font-mono-code font-bold text-on-background">
                {activeAgentMeta.name} ({activeAgentMeta.cli})
              </div>
              <p className="text-[11px] font-mono-code text-secondary leading-relaxed">
                {activeAgentMeta.desc}. Mengonsumsi PRD, arsitektur, dan task atomic secara berurutan dengan Human Checkpoint saat pergantian layer.
              </p>
            </div>

            {/* Trigger Autonomous Cloud Build */}
            <button
              type="button"
              disabled={isBuilding}
              onClick={onTriggerAutonomousBuild}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono-code font-bold transition-all shadow-md cursor-pointer ${
                isBuilding
                  ? 'bg-museum-gray/60 text-secondary cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.98]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isBuilding ? 'Sedang Membangun...' : 'Eksekusi Otomatis di VPS Cloud'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
