import React, { useState, useEffect } from 'react';
import {
  FolderGit2,
  X,
  RefreshCw,
  ExternalLink,
  Code2,
  Eye,
  Download,
  Calendar,
  Box,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export default function ProjectsHistoryModal({
  isOpen,
  onClose,
  onSelectProject,
  activeProjectId
}) {
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  const fetchPacks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/packs', { credentials: 'include' });
      if (res.status === 401) {
        // If unauthorized, fallback to guest empty state
        setPacks([]);
        return;
      }
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data = await res.json();
      setPacks(data.packs || []);
    } catch (err) {
      console.error('[ProjectsHistoryModal] Error fetching packs:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPacks();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOpenInStudio = async (pack) => {
    try {
      setLoadingId(pack.id);
      const res = await fetch(`/api/packs/${pack.id}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load project details');
      const data = await res.json();
      
      let parsedPref = {};
      try {
        parsedPref = typeof pack.preferences === 'string' ? JSON.parse(pack.preferences) : (pack.preferences || {});
      } catch (e) {}

      const files = (data.pack?.files || []).map((f) => ({
        path: f.key,
        name: f.filename,
        content: f.content,
        type: f.filename.endsWith('.md')
          ? 'markdown'
          : f.filename.endsWith('.json')
          ? 'json'
          : f.filename.endsWith('.tsx') || f.filename.endsWith('.ts')
          ? 'code'
          : 'text'
      }));

      onSelectProject({
        id: pack.id,
        name: pack.projectName,
        oneLiner: pack.oneLiner,
        idea: pack.idea,
        previewUrl: parsedPref.previewUrl || (parsedPref.port ? `https://mantraroom.my.id/preview/${parsedPref.port}/` : null),
        port: parsedPref.port,
        files: files.length > 0 ? files : null,
      });
      onClose();
    } catch (err) {
      alert(`Could not open project: ${err.message}`);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-3xl bg-surface-container-lowest border border-museum-gray rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-museum-gray flex items-center justify-between bg-surface-container/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-2xs">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-on-background font-mono-code flex items-center gap-2">
                <span>My Projects & Workspace History</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">
                  {packs.length} {packs.length === 1 ? 'Project' : 'Projects'}
                </span>
              </h2>
              <p className="text-xs text-secondary font-mono-code">
                Autonomous builds, generated architecture, and active sandboxes in your workspace.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchPacks}
              disabled={loading}
              className="p-1.5 rounded-lg border border-museum-gray hover:bg-surface-container text-secondary hover:text-on-background transition-all cursor-pointer"
              title="Refresh project list"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-museum-gray hover:bg-surface-container text-secondary hover:text-on-background transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Project List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 font-mono-code flex-1">
          {loading && packs.length === 0 ? (
            <div className="py-12 text-center text-xs text-secondary space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-primary" />
              <p>Fetching projects from workspace...</p>
            </div>
          ) : error ? (
            <div className="py-8 text-center text-xs text-red-500 bg-red-50/50 rounded-xl border border-red-200 p-4">
              <p className="font-bold">Failed to load projects</p>
              <p className="text-[11px] text-red-400 mt-1">{error}</p>
            </div>
          ) : packs.length === 0 ? (
            <div className="py-12 text-center text-secondary space-y-3 border border-dashed border-museum-gray rounded-2xl p-6">
              <Box className="w-10 h-10 mx-auto text-secondary/40" />
              <div>
                <h3 className="font-bold text-on-background text-sm">No Projects Found</h3>
                <p className="text-xs text-secondary/80 mt-1 max-w-sm mx-auto">
                  Build your first application in Studio V2, and it will be saved here automatically.
                </p>
              </div>
            </div>
          ) : (
            packs.map((pack) => {
              let pref = {};
              try {
                pref = typeof pack.preferences === 'string' ? JSON.parse(pack.preferences) : (pack.preferences || {});
              } catch (e) {}

              const previewUrl = pref.previewUrl || (pref.port ? `https://mantraroom.my.id/preview/${pref.port}/` : null);
              const isCurrentActive = activeProjectId === pack.id;

              return (
                <div
                  key={pack.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isCurrentActive
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-museum-gray bg-surface-container-lowest hover:border-primary/40 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-on-background">
                          {pack.projectName}
                        </span>
                        {previewUrl && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live Sandbox
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-surface-container text-secondary border border-museum-gray">
                          {pref.framework || 'Node-React'}
                        </span>
                        {isCurrentActive && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] bg-primary text-white font-bold">
                            Active in Studio
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-secondary line-clamp-2">
                        {pack.oneLiner || pack.idea || 'Autonomous fullstack web project.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-secondary/70 pt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(pack.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        {previewUrl && (
                          <span className="text-primary truncate max-w-xs">
                            {previewUrl}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 sm:self-center shrink-0">
                      {previewUrl && (
                        <a
                          href={previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-museum-gray bg-surface-container hover:bg-surface-container-high text-xs text-on-background transition-colors"
                          title="Open Live Preview in new tab"
                        >
                          <Eye className="w-3.5 h-3.5 text-primary" />
                          <span className="hidden sm:inline">Preview</span>
                          <ExternalLink className="w-3 h-3 text-secondary" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenInStudio(pack)}
                        disabled={loadingId === pack.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-accent text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        {loadingId === pack.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Code2 className="w-3.5 h-3.5" />
                        )}
                        <span>Open in Studio</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-museum-gray bg-surface-container/20 flex items-center justify-between text-xs font-mono-code text-secondary">
          <span>Synced with Mantra Forge Workspace</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg border border-museum-gray bg-surface-container hover:bg-surface-container-high text-on-background transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
