import React, { useState } from 'react';
import {
  Workflow,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Code2,
  Monitor,
  Columns,
} from 'lucide-react';
import ArchitectureGraphView from './ArchitectureGraphView';
import SandboxFrame from './SandboxFrame';
import StudioCodeEditorView from './StudioCodeEditorView';

const SUB_TABS = [
  { id: 'split', label: 'Split View', icon: Columns },
  { id: 'sandbox', label: 'Sandbox', icon: Monitor },
  { id: 'dag', label: 'DAG Architecture', icon: Workflow },
  { id: 'code', label: 'Code', icon: Code2 },
];

export default function Step3InstaBoxView({
  blueprint,
  previewUrl,
  sandboxId,
  healthStatus,
  executionLogs = [],
  studioFiles = [],
  onStudioFilesChange,
  projectTitle = '',
  isBuilding = false,
  onBuildTrigger,
  onRestartSandbox,
  onBackToSocratic,
  onProceedToTasks,
  onExportGithub,
  onExportZip,
  onOpenUniversalHandoff,
  prompt = '',
  detectedArchetype = '',
  validation = null,
  validationSummary = null,
  completeness = null,
}) {
  const [activeSubTab, setActiveSubTab] = useState(studioFiles.length > 0 ? 'code' : 'split'); // 'split' | 'sandbox' | 'dag' | 'code'

  const nodeCount = blueprint?.floorplan?.nodes?.length ?? 0;
  const edgeCount = blueprint?.floorplan?.edges?.length ?? 0;

  return (
    <div className="flex-1 w-full h-full flex flex-col overflow-hidden">
      {/* Human Checkpoint Gate Banner */}
      <div className="shrink-0 bg-surface-container border-b border-museum-gray px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-body-md font-bold text-on-background">
                Tahap 3 • Dokumentasi, Blueprint &amp; Sandbox
              </span>
              {completeness && (
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                  Kelengkapan {completeness.score}%
                </span>
              )}
              {validationSummary && (
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-surface-container-lowest border border-museum-gray text-on-background font-semibold">
                  Validasi {validationSummary.passed}/{validationSummary.total}
                </span>
              )}
            </div>
            <p className="text-xs font-body-md text-secondary mt-0.5">
              {studioFiles.length > 0
                ? `${studioFiles.length} berkas tersintesis untuk ${projectTitle || 'proyek aktif'}.`
                : 'Tinjau arsitektur, jalankan sintesis BYOK, atau uji sandbox.'}
            </p>
          </div>
        </div>

        {/* View Mode Controls & Primary Action */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Sub tabs — single row horizontal scroll, available on both mobile and desktop */}
          <div
            role="tablist"
            aria-label="Tampilan Tahap 3"
            className="flex items-center gap-1 bg-surface-container-lowest border border-museum-gray p-1 rounded-xl text-xs font-body-md overflow-x-auto max-w-full"
          >
            {SUB_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 font-medium ${
                    isSelected
                      ? 'bg-primary/10 text-primary border-b-2 border-primary'
                      : 'text-secondary hover:text-on-background'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBackToSocratic}
            className="flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-body-md font-medium border border-museum-gray bg-surface-container-lowest text-secondary hover:text-on-background hover:bg-surface-container cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Socratic</span>
          </button>

          <button
            type="button"
            onClick={onProceedToTasks}
            className="flex items-center gap-2 min-h-[36px] px-4 py-1.5 rounded-xl text-xs font-body-md font-semibold bg-primary text-white hover:bg-primary-accent transition-colors cursor-pointer shadow-sm"
          >
            <span>Lanjut ke Tasks & Handoff</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Body */}
      {activeSubTab === 'code' ? (
        <div role="tabpanel" className="flex-1 w-full overflow-hidden">
          <StudioCodeEditorView files={studioFiles} onFilesChange={onStudioFilesChange} validation={validation} />
        </div>
      ) : (
        <div role="tabpanel" className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left: Interactive DAG Architecture View */}
          {(activeSubTab === 'split' || activeSubTab === 'dag') && (
            <div
              className={`h-full border-r border-museum-gray bg-surface flex flex-col overflow-hidden ${
                activeSubTab === 'split' ? 'lg:col-span-5' : 'lg:col-span-12'
              }`}
            >
              <div className="shrink-0 px-4 py-2 bg-surface-container-lowest border-b border-museum-gray flex items-center justify-between text-xs font-body-md">
                <span className="font-semibold text-on-background flex items-center gap-1.5">
                  <Workflow className="w-3.5 h-3.5 text-primary" />
                  <span>Interactive Runtime DAG</span>
                </span>
                <span className="text-[11px] font-mono-code tabular-nums text-secondary">
                  {nodeCount} Nodes • {edgeCount} Data Edges
                </span>
              </div>
              <div className="flex-1 overflow-hidden relative">
                <ArchitectureGraphView
                  floorplan={blueprint?.floorplan}
                  contract={blueprint?.contract}
                  isLoading={isBuilding}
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
                logs={executionLogs}
                onReset={onRestartSandbox}
                onBuildTrigger={onBuildTrigger}
                isBuilding={isBuilding}
                projectName={projectTitle}
                detectedArchetype={detectedArchetype}
                prompt={prompt}
                onExportGithub={onExportGithub}
                onOpenUniversalHandoff={onOpenUniversalHandoff}
                onDownloadZip={onExportZip}
                onContinueWiring={onProceedToTasks}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
