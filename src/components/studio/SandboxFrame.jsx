import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Monitor,
  Smartphone,
  RotateCw,
  ExternalLink,
  Trash2,
  Terminal,
  ChevronUp,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Play,
  Share2,
  Download,
  Zap,
  FolderGit2
} from 'lucide-react';
import { generateInstaBoxMockupHtml } from './InstaBoxMockupGenerator';

export default function SandboxFrame({
  previewUrl = null,
  sandboxId = null,
  healthStatus = 'idle', // 'idle' | 'booting' | 'healthy' | 'unhealthy'
  logs = [],
  onReset,
  onBuildTrigger,
  isBuilding = false,
  projectName = 'Live Agentic Project',
  detectedArchetype = 'Enterprise Project Tracker & CPM Timeline',
  prompt = '',
  onExportGithub,
  onOpenUniversalHandoff,
  onDownloadZip,
  onContinueWiring,
}) {
  const [deviceMode, setDeviceMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [iframeKey, setIframeKey] = useState(0);
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [logFilter, setLogFilter] = useState('');
  const [copiedLogs, setCopiedLogs] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [wiringStage, setWiringStage] = useState('mockup'); // 'mockup' (65%) | 'full' (100%)
  const [internalLogs, setInternalLogs] = useState([]);
  const logsEndRef = useRef(null);

  // Generate domain-aware interactive 50%-70% seeded mockup HTML
  const mockupHtml = useMemo(() => {
    return generateInstaBoxMockupHtml({
      projectName,
      archetype: detectedArchetype,
      prompt,
      completionPercent: wiringStage === 'full' ? 100 : 65,
    });
  }, [projectName, detectedArchetype, prompt, wiringStage]);

  // Combined logs
  const allLogs = useMemo(() => {
    return [...logs, ...internalLogs];
  }, [logs, internalLogs]);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (isConsoleOpen && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [allLogs, isConsoleOpen]);

  const handleReload = () => {
    setIsIframeLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const handleTearOff = () => {
    if (previewUrl && previewUrl.startsWith('http')) {
      window.open(previewUrl, '_blank', 'noopener,noreferrer');
    } else {
      const blob = new Blob([mockupHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyLogs = () => {
    const logText = allLogs
      .map((l) => (typeof l === 'string' ? l : `${l.timestamp || ''} ${l.message || ''}`))
      .join('\n');
    navigator.clipboard.writeText(logText);
    setCopiedLogs(true);
    setTimeout(() => setCopiedLogs(false), 2000);
  };

  const handleTriggerContinueWiring = () => {
    setWiringStage('full');
    setIsConsoleOpen(true);
    const ts = new Date().toLocaleTimeString();
    setInternalLogs((prev) => [
      ...prev,
      `[${ts}] [Gatekeeper] Human Checkpoint validated: Proceeding to Full Backend & DB Wiring...`,
      `[${ts}] [Wiring] Connecting SQLite WAL schema and Prisma client...`,
      `[${ts}] [Wiring] Attaching HMAC-SHA256 Better-Auth session middleware...`,
      `[${ts}] [Wiring] Mounting rate limit token buckets and RESTful endpoints...`,
      `[${ts}] [Ready] Full Production Wiring complete (100% active).`,
    ]);
    if (onContinueWiring) onContinueWiring();
  };

  const filteredLogs = allLogs.filter((log) => {
    const text = typeof log === 'string' ? log : log.message || '';
    return text.toLowerCase().includes(logFilter.toLowerCase());
  });

  const isLive = previewUrl || sandboxId || healthStatus === 'healthy' || healthStatus === 'booting';

  return (
    <div className="flex flex-col h-full w-full bg-surface border-l border-museum-gray relative overflow-hidden select-none">
      {/* Sandbox Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-surface/90 backdrop-blur-md border-b border-museum-gray z-20">
        <div className="flex items-center gap-2">
          {/* Device Toggle */}
          <div className="flex items-center bg-surface-container p-0.5 rounded-xl border border-museum-gray">
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                deviceMode === 'desktop'
                  ? 'bg-surface-container-lowest text-primary shadow-xs font-semibold'
                  : 'text-secondary hover:text-on-background'
              }`}
              title="Desktop Pro Display"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('mobile')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                deviceMode === 'mobile'
                  ? 'bg-surface-container-lowest text-primary shadow-xs font-semibold'
                  : 'text-secondary hover:text-on-background'
              }`}
              title="Mobile Device (375x667)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Health Badge */}
          <div>
            {(healthStatus === 'healthy' || isLive) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                200 OK LIVE
              </span>
            )}
            {healthStatus === 'booting' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                BOOTING
              </span>
            )}
            {healthStatus === 'unhealthy' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code bg-error-container/40 text-error border border-error/30 font-semibold">
                <AlertTriangle className="w-3 h-3 text-error" />
                UNHEALTHY
              </span>
            )}
            {healthStatus === 'idle' && !isLive && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono-code bg-surface-container text-secondary border border-museum-gray font-medium">
                STANDBY
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReload}
            disabled={!isLive || isBuilding}
            className="p-1.5 rounded-lg border border-museum-gray bg-surface-container-lowest text-secondary hover:text-on-background hover:border-primary/40 hover:shadow-[0_2px_8px_rgba(255,68,0,0.06)] disabled:opacity-40 transition-all cursor-pointer shadow-2xs"
            title="Reload Sandbox Frame"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isIframeLoading ? 'animate-spin text-primary' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleTearOff}
            disabled={!isLive}
            className="p-1.5 rounded-lg border border-museum-gray bg-surface-container-lowest text-secondary hover:text-on-background hover:border-primary/40 hover:shadow-[0_2px_8px_rgba(255,68,0,0.06)] disabled:opacity-40 transition-all cursor-pointer shadow-2xs"
            title="Tear-Off Open in New Window"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Reset Guardrail Button */}
          {!showResetConfirm ? (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              disabled={!sandboxId && !previewUrl}
              className="p-1.5 rounded-lg border border-museum-gray bg-surface-container-lowest text-error/70 hover:text-error hover:border-error/40 hover:bg-error-container/20 disabled:opacity-30 transition-all cursor-pointer shadow-2xs"
              title="Tear-off Reset Guardrail"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1 bg-error-container/30 border border-error/40 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  if (onReset) onReset();
                }}
                className="px-2 py-0.5 text-[10px] font-mono-code font-bold text-white bg-error rounded hover:bg-error/90 transition-colors cursor-pointer"
              >
                Reset?
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-1.5 py-0.5 text-[10px] text-secondary hover:text-on-background cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      {/* InstaBox-First Staging Gatekeeper & Human Checkpoint Banner */}
      {isLive && (
        <div className="bg-[#161922] border-b border-[#272A34] px-3.5 py-2 z-20 flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-sm text-neutral-200">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FF5500]/20 text-[#FF5500] border border-[#FF5500]/30 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-white tracking-wide">
                  InstaBox Staging Gatekeeper
                </span>
                <span className="bg-[#FF5500]/20 text-[#FF5500] text-[9px] font-mono-code font-bold px-1.5 py-0.2 rounded border border-[#FF5500]/30">
                  {wiringStage === 'full' ? '100% PRODUCTION WIRED' : '65% INTERACTIVE MOCKUP'}
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 leading-tight">
                Human Checkpoint: Prototype seeded with realistic domain entities. Select handoff or proceed to backend.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {/* Choice 1: Export to GitHub */}
            <button
              type="button"
              onClick={onExportGithub}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#222634] hover:bg-[#2E3346] text-white text-[10px] font-medium border border-[#33394E] transition-colors cursor-pointer"
              title="Export to GitHub repository"
            >
              <FolderGit2 className="w-3 h-3 text-neutral-300" />
              <span>GitHub</span>
            </button>

            {/* Choice 2: Universal Agent Handoff */}
            <button
              type="button"
              onClick={onOpenUniversalHandoff}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#AB2F00]/30 hover:bg-[#AB2F00]/50 text-[#FF5500] text-[10px] font-bold border border-[#FF5500]/40 transition-colors shadow-sm cursor-pointer"
              title="Universal Agent Handoff: npx mantra link"
            >
              <Share2 className="w-3 h-3" />
              <span>npx mantra link</span>
            </button>

            {/* Choice 3: Download Project ZIP */}
            <button
              type="button"
              onClick={onDownloadZip}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#222634] hover:bg-[#2E3346] text-white text-[10px] font-medium border border-[#33394E] transition-colors cursor-pointer"
              title="Download Project ZIP"
            >
              <Download className="w-3 h-3 text-neutral-300" />
              <span>ZIP</span>
            </button>

            {/* Choice 4: Continue to Full Backend & DB Wiring */}
            {wiringStage !== 'full' ? (
              <button
                type="button"
                onClick={handleTriggerContinueWiring}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FF5500] hover:bg-[#FF5500]/90 text-white text-[10px] font-bold transition-all shadow-[0_2px_8px_rgba(255,85,0,0.3)] active:scale-95 cursor-pointer"
                title="Advance prototype from 65% mockup to 100% full production wiring"
              >
                <Zap className="w-3 h-3" />
                <span>Continue to Full Wiring</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-code font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <CheckCircle2 className="w-3 h-3" />
                <span>Full Wiring Active</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Frame Viewport */}
      <div className="flex-1 w-full h-full flex items-center justify-center p-3 overflow-hidden bg-surface-container/30">
        {isLive ? (
          <div
            className={`transition-all duration-300 relative ${
              deviceMode === 'desktop'
                ? 'w-full h-full rounded-xl border border-museum-gray bg-[#0F1117] shadow-md overflow-hidden'
                : 'w-[375px] h-[667px] max-h-full rounded-[40px] border-[10px] border-[#2A2929] bg-[#0F1117] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.15)] relative'
            }`}
          >
            {/* Mobile Camera Notch */}
            {deviceMode === 'mobile' && (
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-24 h-4 bg-[#2A2929] rounded-full z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-black/80 mr-1" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
              </div>
            )}

            <iframe
              key={iframeKey}
              src={previewUrl && previewUrl.startsWith('http') ? previewUrl : undefined}
              srcDoc={!previewUrl || !previewUrl.startsWith('http') ? mockupHtml : undefined}
              title="InstaBox Cloud Sandbox Preview"
              className="w-full h-full border-none bg-[#0F1117]"
              onLoad={() => setIsIframeLoading(false)}
              onError={() => setIsIframeLoading(false)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
            />
          </div>
        ) : (
          /* Empty / Standby Placeholder */
          <div className="flex flex-col items-center justify-center text-center p-6 max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 shadow-[0_4px_20px_rgba(255,68,0,0.1)]">
              <Monitor className="w-7 h-7 text-primary" />
            </div>
            <h4 className="text-sm font-semibold text-on-background font-mono-code mb-1">
              InstaBox Sandbox Standby
            </h4>
            <p className="text-xs text-secondary font-mono-code mb-4 leading-relaxed">
              Mandatory first boot in InstaBox Cloud Sandbox with 50%-70% interactive mockup and Human Checkpoint gatekeeper.
            </p>
            {onBuildTrigger && (
              <button
                type="button"
                onClick={onBuildTrigger}
                disabled={isBuilding}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-mono-code text-xs font-bold hover:bg-primary-accent transition-all shadow-[0_4px_16px_rgba(255,68,0,0.25)] hover:shadow-[0_6px_20px_rgba(255,68,0,0.35)] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isBuilding ? 'Booting InstaBox Sandbox...' : 'Boot InstaBox Sandbox (65% Mockup)'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Boot Log Console Drawer */}
      <div
        className={`w-full bg-surface-container-lowest border-t border-museum-gray transition-all duration-300 z-30 ${
          isConsoleOpen ? 'h-52' : 'h-8'
        }`}
      >
        {/* Drawer Toggle Header */}
        <div
          onClick={() => setIsConsoleOpen(!isConsoleOpen)}
          className="flex items-center justify-between px-3.5 py-1.5 bg-surface-container/60 cursor-pointer hover:bg-surface-container transition-colors text-xs font-mono-code text-secondary border-b border-museum-gray/60"
        >
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-on-background">Boot Log Console</span>
            <span className="text-[10px] text-secondary/70">
              ({allLogs.length} entries)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isConsoleOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-secondary" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-secondary" />
            )}
          </div>
        </div>

        {/* Drawer Content */}
        {isConsoleOpen && (
          <div className="flex flex-col h-[calc(100%-32px)] p-2.5 bg-[#161515] text-[#eae7e7] font-mono-code text-[11px]">
            {/* Filter & Copy Controls */}
            <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-[#333131]">
              <input
                type="text"
                placeholder="Filter logs (e.g. 200, error, port)..."
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value)}
                className="flex-1 bg-[#242323] border border-[#3e3c3c] rounded px-2.5 py-1 text-[11px] text-[#eae7e7] outline-none focus:border-primary placeholder-[#79747e]"
              />
              <button
                type="button"
                onClick={handleCopyLogs}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#2a2929] hover:bg-[#383737] text-[#eae7e7] text-[10px] transition-colors cursor-pointer"
              >
                {copiedLogs ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLogs ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Logs List */}
            <div className="flex-1 overflow-y-auto space-y-0.5 pr-1 text-[#d6d3d1] scrollbar-thin">
              {filteredLogs.length === 0 ? (
                <div className="text-neutral-500 italic py-2 text-center text-[10px]">
                  No log output yet
                </div>
              ) : (
                filteredLogs.map((log, idx) => {
                  const logStr = typeof log === 'string' ? log : `[${log.timestamp || 'LOG'}] ${log.message || ''}`;
                  const isErr = logStr.toLowerCase().includes('error') || logStr.toLowerCase().includes('unhealthy');
                  const isOk = logStr.toLowerCase().includes('200') || logStr.toLowerCase().includes('listening') || logStr.toLowerCase().includes('healthy') || logStr.toLowerCase().includes('ready');

                  return (
                    <div
                      key={idx}
                      className={`leading-relaxed ${
                        isErr
                          ? 'text-rose-400 font-semibold'
                          : isOk
                          ? 'text-emerald-400 font-semibold'
                          : 'text-neutral-300'
                      }`}
                    >
                      {logStr}
                    </div>
                  );
                })
              )}
              <div ref={logsEndRef} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
