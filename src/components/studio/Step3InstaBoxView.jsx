import React, { useState } from 'react';
import {
  Box,
  Workflow,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  Play,
  Layers,
  Code2
} from 'lucide-react';
import ArchitectureGraphView from './ArchitectureGraphView';
import SandboxFrame from './SandboxFrame';

export default function Step3InstaBoxView({
  blueprint,
  previewUrl,
  sandboxId,
  healthStatus,
  onRestartSandbox,
  onBackToSocratic,
  onProceedToTasks,
  onExportGithub,
  onExportZip,
  onOpenUniversalHandoff,
  prompt = '',
  detectedArchetype = 'Standard Fullstack',
}) {
  const [activeSubTab, setActiveSubTab] = useState('split'); // 'split' | 'sandbox' | 'dag'

  return (
    <div className="flex-1 w-full h-full flex flex-col overflow-hidden">
      {/* Human Checkpoint Gate Banner */}
      <div className="shrink-0 bg-surface-container border-b border-museum-gray px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-code font-bold text-on-background">
                TAHAP 3 — INSTABOX STAGING GATE (65% Interactive Mockup)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono-code font-bold">
                HUMAN CHECKPOINT
              </span>
            </div>
            <p className="text-[11px] font-mono-code text-secondary">
              Prinsip NgodingPakeAI: Uji coba UI dan mockup interaktif di browser sebelum agent mulai mengerjakan backend & database.
            </p>
          </div>
        </div>

        {/* View Mode Controls & Primary Action */}
        <div className="flex items-center gap-2">
          {/* Sub tabs */}
          <div className="hidden sm:flex items-center gap-1 bg-surface-container-lowest border border-museum-gray p-1 rounded-xl text-xs font-mono-code">
            <button
              type="button"
              onClick={() => setActiveSubTab('split')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeSubTab === 'split' ? 'bg-primary text-white font-bold' : 'text-secondary hover:text-on-background'
              }`}
            >
              Split View
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('sandbox')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeSubTab === 'sandbox' ? 'bg-primary text-white font-bold' : 'text-secondary hover:text-on-background'
              }`}
            >
              Sandbox Only
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('dag')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeSubTab === 'dag' ? 'bg-primary text-white font-bold' : 'text-secondary hover:text-on-background'
              }`}
            >
              DAG Architecture
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToSocratic}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono-code border border-museum-gray text-secondary hover:text-on-background hover:bg-surface-container cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Socratic</span>
          </button>

          <button
            type="button"
            onClick={onProceedToTasks}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-mono-code font-bold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer shadow-md"
          >
            <span>Lanjut ke Tasks & Handoff</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Interactive DAG Architecture View */}
        {(activeSubTab === 'split' || activeSubTab === 'dag') && (
          <div
            className={`h-full border-r border-museum-gray bg-surface flex flex-col overflow-hidden ${
              activeSubTab === 'split' ? 'lg:col-span-5' : 'lg:col-span-12'
            }`}
          >
            <div className="shrink-0 px-4 py-2 bg-surface-container-lowest border-b border-museum-gray flex items-center justify-between text-xs font-mono-code">
              <span className="font-bold text-on-background flex items-center gap-1.5">
                <Workflow className="w-3.5 h-3.5 text-primary" />
                <span>Interactive Runtime DAG</span>
              </span>
              <span className="text-[10px] text-secondary">
                5 Nodes • 4 Data Edges
              </span>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <ArchitectureGraphView
                blueprint={blueprint}
                onSelectNode={() => {}}
                onOpenTechKnowledge={() => {}}
              />
            </div>
          </div>
        )}

        {/* Right: Live InstaBox Sandbox Frame */}
        {(activeSubTab === 'split' || activeSubTab === 'sandbox') && (
          <div
            className={`h-full bg-surface-container-lowest flex flex-col overflow-hidden ${
              activeSubTab === 'split' ? 'lg:col-span-7' : 'lg:col-span-12'
            }`}
          >
            <SandboxFrame
              previewUrl={previewUrl}
              sandboxId={sandboxId}
              healthStatus={healthStatus}
              onRestart={onRestartSandbox}
              onOpenUniversalHandoff={onOpenUniversalHandoff}
              onExportGithub={onExportGithub}
              onExportZip={onExportZip}
              onProceedToBackend={onProceedToTasks}
            />
          </div>
        )}
      </div>
    </div>
  );
}
