import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckSquare,
  Play,
  Terminal,
  Copy,
  Check,
  Download,
  FolderGit2,
  Cpu,
  Layers,
  ArrowLeft,
  Sparkles,
  Zap,
  Crosshair,
  Rocket,
} from 'lucide-react';
import { MCP_HARNESSES, buildAgentHandoffConfig } from '../../lib/mcpHandoffConfig';

const HARNESS_ICONS = {
  ag: Rocket,
  hermes: Zap,
  claude: Sparkles,
  cursor: Crosshair,
  opencode: Terminal,
  windsurf: Layers,
};

function deriveTasksFromBlueprint(blueprint, detectedArchetype) {
  const entities = blueprint?.contract?.entities || [];
  const endpoints = blueprint?.contract?.endpoints || [];
  const entityNames = entities.map((e) => e.name).filter(Boolean);

  if (entityNames.length > 0 || endpoints.length > 0) {
    const derived = [
      {
        id: 't1',
        phase: 1,
        layer: 'frontend',
        title: `UI & Mockup Domain ${detectedArchetype}`,
        status: 'done',
        desc: `Render komponen interaktif untuk entitas ${entityNames.slice(0, 3).join(', ') || 'utama'}.`,
      },
      {
        id: 't2',
        phase: 2,
        layer: 'backend',
        title: `Skema Database (${entityNames.length || 2} Entitas)`,
        status: 'todo',
        desc: `Definisi Prisma model dan relasi untuk ${entityNames.join(', ') || 'User, Project'}.`,
      },
      {
        id: 't3',
        phase: 2,
        layer: 'backend',
        title: `API Endpoints (${endpoints.length || 3} Routes)`,
        status: 'todo',
        desc: endpoints.slice(0, 3).map((ep) => `${ep.method || 'GET'} ${ep.path}`).join(', ') || 'REST API dengan validasi Zod.',
      },
      {
        id: 't4',
        phase: 3,
        layer: 'deploy',
        title: 'Verifikasi Health Check & Production Hardening',
        status: 'todo',
        desc: 'Uji integrasi Vitest, Typecheck, dan konfigurasi reverse proxy SSL.',
      },
    ];
    return derived;
  }

  return [
    { id: 't1', phase: 1, layer: 'frontend', title: 'Halaman Dashboard & Mock Data', status: 'done', desc: 'Implementasi kartu metrik, bento grid, dan interaktivitas mockup.' },
    { id: 't2', phase: 1, layer: 'frontend', title: 'Komponen Form & Validasi Input', status: 'done', desc: 'Validasi form client-side dengan Zod dan feedback toast.' },
    { id: 't3', phase: 2, layer: 'backend', title: 'Setup Prisma SQLite WAL & Schema Migration', status: 'todo', desc: 'Generate skema database untuk Workspace, User, dan Project.' },
    { id: 't4', phase: 2, layer: 'backend', title: 'Implementasi Better-Auth & API Gateway', status: 'todo', desc: 'Endpoint autentikasi session cookie dan proteksi route.' },
    { id: 't5', phase: 3, layer: 'deploy', title: 'Nginx Subpath & Production Hardening', status: 'todo', desc: 'Konfigurasi reverse proxy SSL dan zero-downtime reload.' },
  ];
}

export default function Step4TasksHandoffView({
  projectTitle = 'Project Tracker & CPM',
  blueprint = null,
  detectedArchetype = 'Standard Fullstack',
  onBackToInstaBox,
  onOpenUniversalHandoff,
  onExportGithub,
  onExportZip,
  onTriggerAutonomousBuild,
  isBuilding = false,
}) {
  const [selectedAgent, setSelectedAgent] = useState('ag');
  const [mcpToken, setMcpToken] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const apiBase = import.meta.env?.VITE_API_URL || '';
    fetch(`${apiBase}/api/user/mcp-token`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.mcpToken) setMcpToken(data.mcpToken);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const initialTasks = useMemo(
    () => deriveTasksFromBlueprint(blueprint, detectedArchetype),
    [blueprint, detectedArchetype]
  );
  const [statusOverrides, setStatusOverrides] = useState({});
  const tasks = useMemo(
    () =>
      initialTasks.map((t) => ({
        ...t,
        status: statusOverrides[t.id] ?? t.status,
      })),
    [initialTasks, statusOverrides]
  );

  const apiBase = import.meta.env?.VITE_API_URL || '';
  const activeAgentConfig = buildAgentHandoffConfig(selectedAgent, {
    baseUrl: apiBase,
    mcpToken,
  });

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(activeAgentConfig.snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleTaskStatus = (id) => {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;
    setStatusOverrides((prev) => ({
      ...prev,
      [id]: current.status === 'done' ? 'todo' : 'done',
    }));
  };

  const completedCount = tasks.filter((t) => t.status === 'done').length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 flex flex-col space-y-6 overflow-y-auto product-scroll">
      {/* Top Bar Navigation & Info */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-museum-gray pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-body-md font-semibold">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Tahap 4 • Tasks & Handoff</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display-xl text-on-background">
            Eksekusi & Orkestrasi Agent
          </h2>
          <p className="text-xs font-body-md text-secondary">
            Proyek: <strong className="text-primary font-semibold">{projectTitle}</strong> •{' '}
            <span className="font-mono-code tabular-nums">
              {completedCount}/{tasks.length} ({progressPercent}%)
            </span>{' '}
            task selesai
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onBackToInstaBox}
            className="flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium border border-museum-gray bg-surface-container-lowest text-secondary hover:text-on-background hover:bg-surface-container cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>InstaBox</span>
          </button>

          <button
            type="button"
            onClick={onExportZip}
            className="flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium bg-surface-container border border-museum-gray text-on-background hover:border-on-background/40 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ZIP</span>
          </button>

          <button
            type="button"
            onClick={onExportGithub}
            className="flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium bg-surface-container border border-museum-gray text-on-background hover:border-on-background/40 transition-colors cursor-pointer"
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </button>

          <button
            type="button"
            onClick={onOpenUniversalHandoff}
            className="flex items-center gap-2 min-h-[36px] px-4 py-1.5 rounded-xl text-xs font-body-md font-semibold bg-primary text-white hover:bg-primary-accent transition-colors cursor-pointer shadow-sm"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Universal Handoff</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Phased Tasks Checklist (7/12) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3 flex-wrap gap-2">
              <span className="text-xs sm:text-sm font-body-md font-bold text-on-background flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-primary" />
                <span>Daftar Task</span>
              </span>
            </div>

            <div className="space-y-2.5">
              {tasks.map((t) => {
                const isDone = t.status === 'done';
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTaskStatus(t.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                      isDone
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-museum-gray bg-surface-container hover:border-primary/40'
                    }`}
                  >
                    <div className="mt-0.5">
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                          isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-museum-gray bg-surface-container-lowest'
                        }`}
                      >
                        {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-body-md font-medium px-2 py-0.5 rounded-md bg-surface-container-lowest border border-museum-gray text-secondary">
                          Fase {t.phase}: {t.layer}
                        </span>
                        <span className={`text-xs sm:text-sm font-body-md font-semibold ${isDone ? 'line-through text-secondary' : 'text-on-background'}`}>
                          {t.title}
                        </span>
                      </div>
                      <p className="text-xs font-body-md text-secondary leading-relaxed">
                        {t.desc}
                      </p>
                    </div>

                    <span
                      className={`text-[11px] font-body-md font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                        isDone ? 'text-emerald-800 bg-emerald-100' : 'text-amber-800 bg-amber-50 border border-amber-200'
                      }`}
                    >
                      {isDone ? 'Selesai' : 'Belum'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Universal Agent Orchestra Handoff (5/12) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-surface-container-lowest border border-museum-gray rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-museum-gray/60 pb-3">
              <span className="text-xs sm:text-sm font-body-md font-bold text-on-background flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" />
                <span>Hubungkan AI Coding Agent</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {MCP_HARNESSES.map((agent) => {
                const isSelected = selectedAgent === agent.id;
                const Icon = HARNESS_ICONS[agent.id] || Cpu;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgent(agent.id)}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'border-primary bg-primary/8 ring-1 ring-primary/25'
                        : 'border-museum-gray bg-surface-container hover:border-on-background/40'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary text-white' : 'bg-surface-container-lowest text-primary border border-museum-gray'}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-body-md font-semibold text-on-background truncate">
                        {agent.name}
                      </div>
                      <div className="text-[10px] font-mono-code text-secondary truncate">
                        {agent.configPath}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-body-md text-secondary font-medium">
                  {activeAgentConfig.instructions}
                </label>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  aria-label="Salin konfigurasi"
                  className="shrink-0 p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high border border-museum-gray text-secondary hover:text-on-background transition-colors cursor-pointer"
                  title="Salin konfigurasi"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <pre className="bg-surface-container border border-museum-gray rounded-xl p-3 font-mono-code text-[11px] leading-relaxed text-on-background overflow-x-auto select-all whitespace-pre">
                {activeAgentConfig.snippet}
              </pre>
            </div>

            <div className="p-3 rounded-xl bg-surface-container/60 border border-museum-gray/80 space-y-1">
              <div className="text-xs font-body-md font-semibold text-on-background">
                {activeAgentConfig.name} <span className="font-mono-code text-primary text-[11px]">({activeAgentConfig.streamableUrl})</span>
              </div>
              <p className="text-xs font-body-md text-secondary leading-relaxed">
                {activeAgentConfig.desc}
              </p>
            </div>

            <button
              type="button"
              disabled={isBuilding}
              onClick={onTriggerAutonomousBuild}
              className={`w-full min-h-[40px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-body-md font-semibold transition-colors shadow-sm cursor-pointer ${
                isBuilding
                  ? 'bg-museum-gray text-secondary cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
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
