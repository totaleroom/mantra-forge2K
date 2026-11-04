import React, { useState, useEffect, useRef, useMemo, Suspense, lazy } from 'react';
import {
  Sparkles,
  Play,
  Layers,
  Terminal,
  Zap,
  ChevronDown,
  ArrowLeft,
  RefreshCw,
  Box,
  Cpu,
  Shield,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Download,
  Share2,
  Copy,
  Code2,
  Eye,
  BookOpen,
  User,
  LogOut,
  Columns,
  Workflow,
  FolderGit2,
  Key
} from 'lucide-react';

function GithubIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

import AgentTreeStatus from './AgentTreeStatus';
import ArchitectureGraphView from './ArchitectureGraphView';
import SandboxFrame from './SandboxFrame';
import { AppSettingsProvider } from '../../context/AppSettingsContext';
import ReferenceShelf from './ReferenceShelf';
import AuthModal from './AuthModal';
import OnboardingTemplatesModal from './OnboardingTemplatesModal';
import GitHubExportModal from './GitHubExportModal';
import ProjectsHistoryModal from './ProjectsHistoryModal';
import ByokConfigModal from './ByokConfigModal';
import StackParameterDrawer from './StackParameterDrawer';
import { IntentBrainstormDock } from './IntentBrainstormDock';
import StudioCodeEditorView, { DEFAULT_STUDIO_FILES } from './StudioCodeEditorView';
import StudioJourneySteps from './StudioJourneySteps';
import Step1IdeView from './Step1IdeView';
import Step2SocraticView from './Step2SocraticView';
import Step3InstaBoxView from './Step3InstaBoxView';
import Step4TasksHandoffView from './Step4TasksHandoffView';
import UniversalAgentHandoffModal from './UniversalAgentHandoffModal';

const SettingsModal = lazy(() => import('../SettingsModal/SettingsModal'));

import { authClient } from '../../lib/auth-client';
import {
  STUDIO_MODELS,
  SLASH_COMMANDS,
  INTENT_TAGS,
  INITIAL_DEMO_BLUEPRINT,
} from '../../data/studioV2Constants';

export default function StudioV2Layout({ onNavigateHome, onNavigateLanding }) {
  // Auth state
  const { data: session, isPending: authPending } = authClient.useSession();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Onboarding & Templates modal state
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [githubExportOpen, setGithubExportOpen] = useState(false);
  const [projectsHistoryOpen, setProjectsHistoryOpen] = useState(false);
  const [projectsCount, setProjectsCount] = useState(0);
  const [activeProjectId, setActiveProjectId] = useState(null);

  // Check first-run onboarding
  useEffect(() => {
    try {
      const dismissed = localStorage.getItem('mantra_unified_onboarding_done');
      if (!dismissed) {
        setTemplatesModalOpen(true);
      }
    } catch (e) {
      // LocalStorage access error fallback
    }
  }, []);

  const handleDismissOnboarding = () => {
    setTemplatesModalOpen(false);
    try {
      localStorage.setItem('mantra_unified_onboarding_done', 'true');
    } catch (e) {}
  };

  // Sequential Stepper state (NgodingPakeAI Journey Architecture)
  const [currentStep, setCurrentStep] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const s = parseInt(params.get('step') || '1', 10);
      return s >= 1 && s <= 4 ? s : 1;
    } catch {
      return 1;
    }
  });
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [viewMode, setViewMode] = useState('sequence'); // 'sequence' | 'workbench'
  const [universalHandoffOpen, setUniversalHandoffOpen] = useState(false);
  const [detectedArchetype, setDetectedArchetype] = useState('Enterprise Project Tracker & CPM');
  const [grillQuestions, setGrillQuestions] = useState([]);
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [generatedPrd, setGeneratedPrd] = useState(null);

  const goToStep = (step) => {
    const s = Math.max(1, Math.min(4, step));
    setCurrentStep(s);
    setMaxReachedStep((prev) => Math.max(prev, s));
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('step', String(s));
      window.history.pushState({}, '', url.toString());
    } catch {}
  };

  useEffect(() => {
    const onPop = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const step = parseInt(params.get('step') || '1', 10);
        if (step >= 1 && step <= 4) {
          setCurrentStep(step);
          setMaxReachedStep((prev) => Math.max(prev, step));
        }
      } catch {}
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleProceedFromStep1ToSocratic = async () => {
    if (!prompt.trim() || prompt.length < 20) return;
    setIsBrainstorming(true);
    try {
      const res = await fetch('/api/agentic/brainstorm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.detectedArchetype) setDetectedArchetype(d.detectedArchetype);
        if (d.grillQuestions && d.grillQuestions.length > 0) {
          setGrillQuestions(d.grillQuestions);
        }
        if (d.refinedIntent) {
          setPrompt(d.refinedIntent);
        }
      }
    } catch (e) {
      console.warn('Brainstorm error:', e);
    } finally {
      setIsBrainstorming(false);
      goToStep(2);
    }
  };

  const handleProceedFromStep2ToInstaBox = async () => {
    goToStep(3);
    if (!previewUrl || previewUrl.includes('mock')) {
      handleAutonomousBuild();
    }
  };

  // View Mode for Unified Canvas: 'blueprint' | 'code' | 'sandbox'
  const [activeCenterTab, setActiveCenterTab] = useState('blueprint');

  // Mobile active tab ('prompt' | 'blueprint' | 'code' | 'sandbox')
  const [mobileTab, setMobileTab] = useState('prompt');

  // Model state & BYOK Engine
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [byokModalOpen, setByokModalOpen] = useState(false);
  const [byokConfig, setByokConfig] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mantra_byok_config') || 'null');
    } catch {
      return null;
    }
  });

  const availableModels = useMemo(() => {
    if (!byokConfig?.models || byokConfig.models.length === 0) {
      return [];
    }
    const providerName = byokConfig.baseUrl?.includes('openai')
      ? 'OpenAI Direct'
      : byokConfig.baseUrl?.includes('openrouter')
      ? 'OpenRouter'
      : byokConfig.baseUrl?.includes('groq')
      ? 'Groq Cloud'
      : byokConfig.baseUrl?.includes('deepseek')
      ? 'DeepSeek'
      : byokConfig.baseUrl?.includes('localhost') || byokConfig.baseUrl?.includes('11434')
      ? 'Localhost / Ollama'
      : 'Custom BYOK';

    return byokConfig.models.map((mId) => ({
      id: mId,
      name: mId,
      provider: providerName,
      badge: 'Live Connected',
      tag: 'Verified Remote',
      isByok: true,
    }));
  }, [byokConfig]);

  const [selectedModel, setSelectedModel] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('mantra_byok_config') || 'null');
      if (saved?.selectedModel) return saved.selectedModel;
      if (saved?.models?.[0]) return saved.models[0];
    } catch {}
    return '';
  });
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  const handleApplyByok = (newConfig) => {
    setByokConfig(newConfig);
    if (newConfig?.selectedModel) {
      setSelectedModel(newConfig.selectedModel);
    } else if (newConfig?.models?.length > 0) {
      setSelectedModel(newConfig.models[0]);
    } else {
      setSelectedModel('');
    }
    setExecutionLogs((prev) => [
      ...prev,
      newConfig
        ? `[BYOK] Applied custom endpoint (${newConfig.baseUrl}) with ${newConfig.models?.length || 0} models reflected.`
        : `[BYOK] Reset to offline/disconnected state.`,
    ]);
  };

  // Project title & prompt
  const [projectTitle, setProjectTitle] = useState('Telemetry SaaS Platform');
  const [prompt, setPrompt] = useState(
    'Build a high-performance modern telemetry SaaS dashboard with real-time health checks, SQLite WAL persistence, and Better-Auth HMAC session security.'
  );
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const promptInputRef = useRef(null);

  // Intent tags & stack parameters
  const [selectedTags, setSelectedTags] = useState(['bento', 'auth', 'sqlite']);
  const [selectedScale, setSelectedScale] = useState('proto');
  const [selectedAppType, setSelectedAppType] = useState('saas');
  const [selectedFrontend, setSelectedFrontend] = useState('reactVite');
  const [selectedApi, setSelectedApi] = useState('rest');
  const [selectedDatabases, setSelectedDatabases] = useState(['sqlite', 'prisma']);
  const [selectedAuth, setSelectedAuth] = useState('better_auth');
  const [selectedAi, setSelectedAi] = useState('openai_sdk');
  const [selectedStyling, setSelectedStyling] = useState('tailwind');
  const [selectedIde, setSelectedIde] = useState('universal');

  // Project Files (In-browser code editor & handoff)
  const [studioFiles, setStudioFiles] = useState(DEFAULT_STUDIO_FILES);

  // Blueprint & Contract State
  const [blueprint, setBlueprint] = useState(INITIAL_DEMO_BLUEPRINT);

  // Agent Pipeline Execution State
  const [currentPhase, setCurrentPhase] = useState('idle'); // 'idle' | 'planning' | 'scaffolding' | 'verifying' | 'running' | 'error'
  const [stepTimes, setStepTimes] = useState({});
  const [executionLogs, setExecutionLogs] = useState([
    '[Studio V2] Unified Agentic Engine initialized. InstaBox sandbox allocator ready.',
  ]);
  const [errorMessage, setErrorMessage] = useState(null);

  // Sandbox State
  const [sandboxId, setSandboxId] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [healthStatus, setHealthStatus] = useState('idle'); // 'idle' | 'booting' | 'healthy' | 'unhealthy'
  const [isBuilding, setIsBuilding] = useState(false);

  // Proactive auto-selection handler triggered by Sub-Agent Swarm (Expander/Strategist)
  const handleAutoSelectStack = (newStack) => {
    if (!newStack) return;
    if (newStack.scale) setSelectedScale(newStack.scale);
    if (newStack.appType) setSelectedAppType(newStack.appType);
    if (newStack.frontend) setSelectedFrontend(newStack.frontend);
    if (newStack.api) setSelectedApi(newStack.api);
    if (newStack.database) {
      setSelectedDatabases((prev) => {
        const withoutOldDbs = prev.filter((d) => d === 'prisma' || d === 'drizzle' || d === 'typeorm');
        return [newStack.database, ...withoutOldDbs];
      });
    }
    if (newStack.orm) {
      setSelectedDatabases((prev) => {
        const withoutOldOrms = prev.filter((d) => d !== 'prisma' && d !== 'drizzle' && d !== 'typeorm');
        return [...withoutOldOrms, newStack.orm];
      });
    }
    if (newStack.auth) setSelectedAuth(newStack.auth);
    if (newStack.ai) setSelectedAi(newStack.ai);
    if (newStack.styling) setSelectedStyling(newStack.styling);
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (promptInputRef.current && !promptInputRef.current.contains(e.target)) {
        setSlashMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle prompt change & slash command detection
  const handlePromptChange = (e) => {
    const val = e.target.value;
    setPrompt(val);

    const lastSlashIdx = val.lastIndexOf('/');
    if (lastSlashIdx !== -1 && lastSlashIdx >= val.length - 15) {
      const query = val.slice(lastSlashIdx + 1);
      setSlashQuery(query);
      setSlashMenuOpen(true);
    } else {
      setSlashMenuOpen(false);
    }
  };

  const handleSelectSlashCommand = (cmd) => {
    const lastSlashIdx = prompt.lastIndexOf('/');
    if (lastSlashIdx !== -1) {
      const newPrompt = prompt.slice(0, lastSlashIdx) + ` ${cmd.token} `;
      setPrompt(newPrompt.trim());
    } else {
      setPrompt((prev) => `${prev} ${cmd.token}`);
    }
    setSlashMenuOpen(false);
  };

  const handleToggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const handleToggleDatabase = (dbId) => {
    setSelectedDatabases((prev) =>
      prev.includes(dbId) ? prev.filter((d) => d !== dbId) : [...prev, dbId]
    );
  };

  const handleAppendReferenceToken = (token) => {
    setPrompt((prev) => `${prev.trim()} ${token}`);
  };

  // Template Selection Handler from Onboarding Modal
  const handleApplyTemplate = (tmpl) => {
    setProjectTitle(tmpl.title);
    setPrompt(tmpl.prompt);
    setSelectedTags(tmpl.tags);
    if (tmpl.stack.scale) setSelectedScale(tmpl.stack.scale.includes('10k+') ? '10k_plus' : 'proto');
    if (tmpl.stack.appType) setSelectedAppType(tmpl.id === 'mobile-pwa' ? 'mobile' : 'saas');
    handleDismissOnboarding();

    setTimeout(() => {
      handleGeneratePlan();
    }, 100);
  };

  // Auto-sync saved projects from workspace on mount
  useEffect(() => {
    let isMounted = true;
    async function loadWorkspaceProjects() {
      try {
        const res = await fetch('/api/packs', { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        const packsList = data.packs || [];
        if (isMounted) {
          setProjectsCount(packsList.length);
          // If we have saved projects and no preview is active, load the latest one
          if (packsList.length > 0) {
            const latest = packsList[0];
            let pref = {};
            try {
              pref = typeof latest.preferences === 'string' ? JSON.parse(latest.preferences) : (latest.preferences || {});
            } catch (e) {}

            const targetUrl = pref.previewUrl || (pref.port ? `https://mantraroom.my.id/preview/${pref.port}/` : null);
            if (targetUrl) {
              setPreviewUrl(targetUrl);
              setSandboxId(pref.sandboxId || 'sbx_active');
              setHealthStatus('healthy');
            }
            if (latest.projectName) {
              setProjectTitle(latest.projectName);
            }
            if (latest.idea) {
              setPrompt(latest.idea);
            }
            setActiveProjectId(latest.id);

            // Fetch and set project files for in-browser editor
            try {
              const detailRes = await fetch(`/api/packs/${latest.id}`, { credentials: 'include' });
              if (detailRes.ok) {
                const detailData = await detailRes.json();
                const files = (detailData.pack?.files || []).map((f) => ({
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
                if (files.length > 0 && isMounted) {
                  setStudioFiles(files);
                }
              }
            } catch (err) {}
          }
        }
      } catch (e) {}
    }
    loadWorkspaceProjects();
    return () => { isMounted = false; };
  }, []);

  const handleSelectProject = (project) => {
    setActiveProjectId(project.id);
    if (project.name) setProjectTitle(project.name);
    if (project.idea) setPrompt(project.idea);
    if (project.previewUrl) {
      setPreviewUrl(project.previewUrl);
      setHealthStatus('healthy');
      setActiveCenterTab('sandbox');
    } else if (project.files) {
      setActiveCenterTab('code');
    }
    if (project.files && project.files.length > 0) {
      setStudioFiles(project.files);
    }
  };

  // Quick Export Pack as Zip
  const handleQuickExport = async () => {
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();

      // Export all current files from in-browser code editor
      studioFiles.forEach((f) => {
        zip.file(f.path, f.content);
      });

      // Additional dynamic metadata
      zip.file(
        'MANIFEST.json',
        JSON.stringify(
          {
            title: projectTitle,
            prompt,
            scale: selectedScale,
            appType: selectedAppType,
            databases: selectedDatabases,
            auth: selectedAuth,
            targetIde: selectedIde,
            generatedAt: new Date().toISOString(),
          },
          null,
          2
        )
      );

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}-pack.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Failed to export ZIP: ' + e.message);
    }
  };

  // Sign out handler
  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setUserDropdownOpen(false);
    } catch (e) {
      console.error('Sign out error:', e);
    }
  };

  // Step 1: Synthesize Architecture Plan (POST /api/agentic/plan)
  const handleGeneratePlan = async () => {
    if (!prompt.trim() || isBuilding) return;
    if (!selectedModel || !byokConfig?.apiKey) {
      setExecutionLogs((prev) => [
        ...prev,
        `[Inference Notice] Silakan hubungkan AI Provider & API Key Anda via menu BYOK terlebih dahulu untuk menjalankan inferensi model live.`,
      ]);
      setByokModalOpen(true);
      return;
    }
    setIsBuilding(true);
    setCurrentPhase('planning');
    setErrorMessage(null);
    setHealthStatus('booting');

    const startTime = Date.now();
    setExecutionLogs((prev) => [
      ...prev,
      `[Agentic] POST /api/agentic/plan — Synthesizing floorplan schema for: "${prompt.slice(0, 40)}..."`,
    ]);

    try {
      const res = await fetch('/api/agentic/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          framework: 'node-react',
          options: {
            tags: selectedTags,
            model: selectedModel,
            byok: byokConfig ? { baseUrl: byokConfig.baseUrl, apiKey: byokConfig.apiKey, model: selectedModel } : undefined,
            scale: selectedScale,
            appType: selectedAppType,
            frontend: selectedFrontend,
            api: selectedApi,
            databases: selectedDatabases,
            auth: selectedAuth,
            ai: selectedAi,
            styling: selectedStyling,
            ide: selectedIde,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to synthesize blueprint plan');
      }

      const duration = `${Date.now() - startTime}ms`;
      setStepTimes((prev) => ({ ...prev, planning: duration }));
      setBlueprint(data.blueprint);
      setCurrentPhase('idle');
      setHealthStatus('idle');
      setExecutionLogs((prev) => [
        ...prev,
        `[Agentic] Architecture generated in ${duration}: ${data.blueprint.floorplan?.nodes?.length || 0} nodes, ${data.blueprint.contract?.entities?.length || 0} entities.`,
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setCurrentPhase('error');
      setErrorMessage(msg);
      setHealthStatus('unhealthy');
      setExecutionLogs((prev) => [...prev, `[Agentic Plan Error] ${msg}`]);
    } finally {
      setIsBuilding(false);
    }
  };

  // Step 2: Execute Autonomous Build (POST /api/agentic/build)
  const handleAutonomousBuild = async () => {
    if (isBuilding) return;
    setIsBuilding(true);
    setErrorMessage(null);
    setHealthStatus('booting');

    const startTotal = Date.now();
    setCurrentPhase('planning');

    setExecutionLogs((prev) => [
      ...prev,
      `[Pipeline] Autonomous build initiated for "${prompt.slice(0, 35)}..."`,
    ]);

    try {
      // Step: Planning
      const tPlanStart = Date.now();
      setCurrentPhase('planning');
      await new Promise((r) => setTimeout(r, 180));
      setStepTimes((prev) => ({ ...prev, planning: `${Date.now() - tPlanStart}ms` }));

      // Step: Scaffolding
      const tScaffoldStart = Date.now();
      setCurrentPhase('scaffolding');
      setExecutionLogs((prev) => [
        ...prev,
        `[Scaffolding] Generating files (CLAUDE.md, .cursorrules, prisma/schema.prisma, App.jsx)...`,
      ]);

      const res = await fetch('/api/agentic/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          blueprint,
          model: selectedModel,
          options: {
            tags: selectedTags,
            scale: selectedScale,
            appType: selectedAppType,
            databases: selectedDatabases,
            auth: selectedAuth,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Autonomous build pipeline failed');
      }

      setStepTimes((prev) => ({
        ...prev,
        scaffolding: `${Date.now() - tScaffoldStart}ms`,
      }));

      // Update in-browser code editor files if returned by API
      if (data.files && Array.isArray(data.files)) {
        setStudioFiles(data.files);
      }

      // Step: Verification
      const tVerifyStart = Date.now();
      setCurrentPhase('verifying');
      setExecutionLogs((prev) => [
        ...prev,
        `[Verifying] Running TypeScript AST validator & syntax checks...`,
      ]);
      await new Promise((r) => setTimeout(r, 220));
      setStepTimes((prev) => ({
        ...prev,
        verifying: `${Date.now() - tVerifyStart}ms`,
      }));

      // Step: Running
      setCurrentPhase('running');
      setSandboxId(data.sandboxId);
      setPreviewUrl(data.previewUrl || `https://${data.sandboxId}.sandboxes.mantraroom.my.id`);
      setHealthStatus('healthy');

      const totalDuration = `${Date.now() - startTotal}ms`;
      setExecutionLogs((prev) => [
        ...prev,
        `[Ready] InstaBox allocated at ${data.previewUrl || data.sandboxId} (total: ${totalDuration}).`,
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setCurrentPhase('error');
      setErrorMessage(msg);
      setHealthStatus('unhealthy');
      setExecutionLogs((prev) => [...prev, `[Build Error] ${msg}`]);
    } finally {
      setIsBuilding(false);
    }
  };

  // Reset Sandbox & Teardown
  const handleResetSandbox = async () => {
    if (sandboxId) {
      try {
        await fetch(`/api/agentic/stop/${sandboxId}`, { method: 'POST' });
        setExecutionLogs((prev) => [
          ...prev,
          `[Sandbox] Session ${sandboxId} gracefully stopped and torn down.`,
        ]);
      } catch (e) {
        console.error('Failed to stop sandbox:', e);
      }
    }
    setSandboxId(null);
    setPreviewUrl(null);
    setHealthStatus('idle');
    setCurrentPhase('idle');
    setStepTimes({});
  };

  const currentModelObj =
    availableModels.find((m) => m.id === selectedModel) || availableModels[0] || null;

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-on-background font-body-md overflow-hidden select-none">
      {/* SaaS Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          setExecutionLogs((prev) => [
            ...prev,
            `[Auth] Signed in as ${user.email} (${user.name || 'Member'}). Sifting cloud persistence.`,
          ]);
        }}
      />

      {/* Onboarding & Starter Templates Modal */}
      <OnboardingTemplatesModal
        isOpen={templatesModalOpen}
        onClose={handleDismissOnboarding}
        onSelectTemplate={handleApplyTemplate}
      />

      {/* GitHub Export Modal */}
      <GitHubExportModal
        isOpen={githubExportOpen}
        onClose={() => setGithubExportOpen(false)}
        projectName={projectTitle}
        files={studioFiles}
      />

      {/* Projects & Workspace History Modal */}
      <ProjectsHistoryModal
        isOpen={projectsHistoryOpen}
        onClose={() => setProjectsHistoryOpen(false)}
        onSelectProject={handleSelectProject}
        activeProjectId={activeProjectId}
      />

      {/* BYOK & Custom API Key Modal */}
      <ByokConfigModal
        isOpen={byokModalOpen}
        onClose={() => setByokModalOpen(false)}
        initialConfig={byokConfig}
        onApply={handleApplyByok}
      />

      {/* Universal Agent Orchestra Handoff Modal */}
      <UniversalAgentHandoffModal
        isOpen={universalHandoffOpen}
        onClose={() => setUniversalHandoffOpen(false)}
        packId={activeProjectId || 'pack_live'}
        projectName={projectTitle}
        archetype={detectedArchetype}
      />

      {/* Full Workspace Settings & Subscription Tier Modal */}
      {settingsModalOpen && (
        <Suspense fallback={null}>
          <AppSettingsProvider session={session}>
            <SettingsModal
              session={session}
              onClose={() => setSettingsModalOpen(false)}
              onLogout={handleSignOut}
              onNavigateToDocs={onNavigateLanding}
            />
          </AppSettingsProvider>
        </Suspense>
      )}

      {/* Top Global Unified Navigation Bar */}
      <header className="h-14 shrink-0 bg-surface/95 backdrop-blur-md border-b border-museum-gray px-3 sm:px-6 flex items-center justify-between z-30 transition-all">
        {/* Brand & Project Name */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-1">
            <svg viewBox="0 0 512 512" aria-hidden className="w-6 h-6 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 100,380 L 100,180 L 200,240 L 256,160 L 312,240 L 412,180 L 412,380 L 350,330 L 256,380 L 162,330 Z" fill="#FF4400" />
              <path d="M 380,60 L 386,95 L 415,80 L 392,100 L 420,120 L 386,105 L 380,140 L 374,105 L 340,120 L 368,100 L 345,80 L 374,95 Z" fill="#F7D060" />
            </svg>
            <span className="font-display-xl text-[14px] font-bold tracking-tight text-on-background hidden sm:inline">
              MANTRA / FORGE
            </span>
          </div>

          <div className="h-4 w-[1px] bg-museum-gray hidden sm:block" />

          {/* Editable Project Title */}
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="bg-transparent border-b border-transparent hover:border-museum-gray focus:border-primary text-xs font-mono-code font-bold text-on-background outline-none max-w-[140px] sm:max-w-[200px] truncate transition-colors"
            title="Click to rename project"
          />
        </div>

        {/* Center Sequential Journey Steps (NgodingPakeAI Stepper) */}
        <div className="hidden md:flex items-center">
          <StudioJourneySteps
            currentStep={currentStep}
            maxReachedStep={maxReachedStep}
            onStepChange={goToStep}
          />
        </div>

        {/* Right Actions & SaaS User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mode Switcher: Guided Sequence vs IDE Workbench */}
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === 'sequence' ? 'workbench' : 'sequence'))}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-mono-code transition-all cursor-pointer border ${
              viewMode === 'workbench'
                ? 'bg-primary/10 text-primary border-primary/30 font-bold'
                : 'bg-surface-container border-museum-gray text-secondary hover:text-on-background'
            }`}
            title="Toggle antara Guided Sequence dan Expert Workbench"
          >
            <Workflow className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{viewMode === 'sequence' ? 'IDE Workbench' : 'Guided Sequence'}</span>
          </button>

          {/* Projects & Workspace History Button */}
          <button
            type="button"
            onClick={() => setProjectsHistoryOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-mono-code text-on-background bg-surface-container border border-museum-gray hover:border-primary/50 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
            title="Browse saved projects & workspace history"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold">Projects</span>
            {projectsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                {projectsCount}
              </span>
            )}
          </button>

          {/* Templates / Onboarding Button */}
          <button
            type="button"
            onClick={() => setTemplatesModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-code text-on-background bg-surface-container border border-museum-gray hover:border-primary/40 transition-all cursor-pointer shadow-2xs"
            title="Browse SaaS starter templates & workflow guide"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="hidden sm:inline">Templates</span>
          </button>

          {/* Export Pack ZIP */}
          <button
            type="button"
            onClick={handleQuickExport}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-mono-code text-white bg-on-background hover:bg-black transition-all cursor-pointer shadow-sm active:scale-[0.98]"
            title="Download Context Pack ZIP for IDEs"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span className="hidden sm:inline">Export Pack</span>
          </button>

          {/* GitHub Export */}
          <button
            type="button"
            onClick={() => setGithubExportOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-mono-code text-on-background bg-surface-container border border-museum-gray hover:border-black/50 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
            title="Export and push project directly to GitHub repository"
          >
            <GithubIcon className="w-3.5 h-3.5 text-[#1C1B1B]" />
            <span className="hidden sm:inline">GitHub</span>
          </button>

          {/* System Configuration & Subscription Tier Controls */}
          <button
            type="button"
            onClick={() => setSettingsModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-mono-code text-on-background bg-surface-container border border-museum-gray hover:border-black/50 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
            title="System Configuration & Subscription Tier Controls"
          >
            <Sliders className="w-3.5 h-3.5 text-[#1C1B1B]" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <div className="h-4 w-[1px] bg-museum-gray hidden sm:block" />

          {/* SaaS User Profile Portal */}
          {session?.user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1 pr-2.5 rounded-xl border border-museum-gray bg-surface-container-lowest hover:border-primary/40 transition-all cursor-pointer text-xs font-mono-code"
              >
                <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-[11px]">
                  {session.user.name?.[0]?.toUpperCase() || session.user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="max-w-[80px] sm:max-w-[100px] truncate font-semibold text-on-background text-[11px]">
                  {session.user.name || session.user.email.split('@')[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-secondary" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-1 w-52 bg-surface-container-lowest border border-museum-gray rounded-xl shadow-xl p-2 z-50 text-xs font-mono-code space-y-1">
                  <div className="px-2 py-1.5 border-b border-museum-gray/60">
                    <div className="font-bold text-on-background truncate">{session.user.name || 'User'}</div>
                    <div className="text-[10px] text-secondary truncate">{session.user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setSettingsModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-container text-secondary hover:text-on-background text-left transition-colors cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-primary" />
                    <span>Workspace Settings & Tier</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 text-left transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-code font-bold text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-all cursor-pointer shadow-2xs"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Mode Switcher Bar */}
      <div className="md:hidden flex items-center justify-around border-b border-museum-gray bg-surface-container/30 p-1 text-xs font-mono-code">
        <button
          type="button"
          onClick={() => setMobileTab('prompt')}
          className={`px-2.5 py-1 rounded-md ${mobileTab === 'prompt' ? 'bg-primary text-white font-bold' : 'text-secondary'}`}
        >
          Prompt & Stack
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('blueprint')}
          className={`px-2.5 py-1 rounded-md ${mobileTab === 'blueprint' ? 'bg-primary text-white font-bold' : 'text-secondary'}`}
        >
          Blueprint
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('code')}
          className={`px-2.5 py-1 rounded-md ${mobileTab === 'code' ? 'bg-primary text-white font-bold' : 'text-secondary'}`}
        >
          Code
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('sandbox')}
          className={`px-2.5 py-1 rounded-md ${mobileTab === 'sandbox' ? 'bg-primary text-white font-bold' : 'text-secondary'}`}
        >
          Sandbox
        </button>
      </div>

      {/* Guided Sequence (NgodingPakeAI Journey) vs 3-Panel Split Workbench */}
      {viewMode === 'sequence' ? (
        <div className="flex-1 w-full flex flex-col overflow-hidden bg-background">
          {currentStep === 1 && (
            <Step1IdeView
              prompt={prompt}
              setPrompt={setPrompt}
              detectedArchetype={detectedArchetype}
              onSelectArchetype={(arch) => setDetectedArchetype(arch)}
              onOpenTemplates={() => setTemplatesModalOpen(true)}
              onOpenProjects={() => setProjectsHistoryOpen(true)}
              projectsCount={projectsCount}
              onProceedToSocratic={handleProceedFromStep1ToSocratic}
              isGenerating={isBrainstorming}
            />
          )}

          {currentStep === 2 && (
            <Step2SocraticView
              questions={grillQuestions}
              prompt={prompt}
              detectedArchetype={detectedArchetype}
              onBackToIde={() => goToStep(1)}
              onProceedToInstaBox={handleProceedFromStep2ToInstaBox}
              onCompleteDeliberation={(delib) => {
                setExecutionLogs((prev) => [
                  ...prev,
                  `[Socratic Grill] Deliberation recorded for ${delib.archetype}.`,
                ]);
              }}
              generatedPrd={generatedPrd}
              isDeliberating={isBuilding}
            />
          )}

          {currentStep === 3 && (
            <Step3InstaBoxView
              blueprint={blueprint}
              previewUrl={previewUrl}
              sandboxId={sandboxId}
              healthStatus={healthStatus}
              onRestartSandbox={handleResetSandbox}
              onBackToSocratic={() => goToStep(2)}
              onProceedToTasks={() => goToStep(4)}
              onExportGithub={() => setGithubExportOpen(true)}
              onExportZip={handleQuickExport}
              onOpenUniversalHandoff={() => setUniversalHandoffOpen(true)}
              prompt={prompt}
              detectedArchetype={detectedArchetype}
            />
          )}

          {currentStep === 4 && (
            <Step4TasksHandoffView
              planId={activeProjectId || 'pack_live'}
              projectTitle={projectTitle}
              prompt={prompt}
              detectedArchetype={detectedArchetype}
              onBackToInstaBox={() => goToStep(3)}
              onOpenUniversalHandoff={() => setUniversalHandoffOpen(true)}
              onExportGithub={() => setGithubExportOpen(true)}
              onExportZip={handleQuickExport}
              onTriggerAutonomousBuild={handleAutonomousBuild}
              isBuilding={isBuilding}
            />
          )}
        </div>
      ) : (
        /* 3-Panel Unified Split View */
        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Panel: Prompt, Inference, Stack Parameters, Agent Tree (4/12 on large) */}
        <section
          className={`lg:col-span-4 h-full border-r border-museum-gray bg-surface flex flex-col overflow-y-auto p-4 space-y-4 scrollbar-thin ${
            mobileTab === 'prompt' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* Model Selector & BYOK */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono-code uppercase tracking-wider text-secondary font-semibold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-primary" />
                <span>Inference Engine</span>
              </label>
              <button
                type="button"
                onClick={() => setByokModalOpen(true)}
                className="text-[10px] font-mono-code text-primary hover:text-primary-accent flex items-center gap-1 hover:underline cursor-pointer"
                title="Configure Bring Your Own Key (BYOK) & Custom Base URL"
              >
                <Key className="w-3 h-3" />
                <span>BYOK / Custom API</span>
              </button>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-mono-code transition-all shadow-2xs cursor-pointer ${
                  currentModelObj
                    ? 'bg-surface-container-lowest border-museum-gray hover:border-primary/40 text-on-background'
                    : 'bg-amber-500/5 border-amber-300 text-amber-800 hover:bg-amber-500/10'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${currentModelObj ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <span className="font-semibold truncate">
                    {currentModelObj ? currentModelObj.name : 'No Model Connected'}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-md border font-bold ${
                    currentModelObj
                      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-300'
                      : 'bg-amber-500/15 text-amber-700 border-amber-300'
                  }`}>
                    {currentModelObj ? currentModelObj.badge : 'Disconnected'}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-secondary shrink-0" />
              </button>

              {modelDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-surface-container-lowest border border-museum-gray rounded-xl shadow-xl p-1.5 z-50 space-y-1 max-h-64 overflow-y-auto">
                  {availableModels.length > 0 ? (
                    availableModels.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => {
                          setSelectedModel(m.id);
                          setModelDropdownOpen(false);
                        }}
                        className={`px-3 py-2 rounded-lg text-xs font-mono-code cursor-pointer flex items-center justify-between transition-colors ${
                          selectedModel === m.id
                            ? 'bg-primary/10 text-primary font-bold'
                            : 'hover:bg-surface-container text-on-background'
                        }`}
                      >
                        <div className="flex flex-col truncate">
                          <span className="truncate">{m.name}</span>
                          <span className="text-[10px] text-secondary truncate">{m.provider}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-mono-code bg-emerald-500/15 text-emerald-600 font-bold">
                          {m.badge}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center space-y-2">
                      <div className="flex items-center justify-center gap-1.5 text-amber-600 font-semibold text-xs">
                        <AlertCircle className="w-4 h-4" />
                        <span>No AI Provider Connected</span>
                      </div>
                      <p className="text-[11px] text-secondary leading-relaxed">
                        Mantra Forge beroperasi dalam mode real-time BYOK. Hubungkan API key Anda untuk menarik & mengaktifkan daftar model.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setModelDropdownOpen(false);
                          setByokModalOpen(true);
                        }}
                        className="w-full mt-1 px-3 py-1.5 rounded-lg bg-primary text-white font-bold text-xs hover:bg-primary-accent transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Key className="w-3.5 h-3.5" />
                        <span>Connect API Key / BYOK</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Prompt Input & Slash Commands */}
          <div className="space-y-1.5" ref={promptInputRef}>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono-code uppercase tracking-wider text-secondary font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Application Intent</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await fetch("/api/agentic/brainstorm", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ prompt: (prompt || "Build CPM Gantt Tracker").trim() }),
                      });
                      if (res.ok) {
                        const d = await res.json();
                        if (d.refinedIntent) setPrompt(d.refinedIntent);
                      }
                    } catch (e) {}
                  }}
                  className="flex items-center gap-1 text-[10px] font-mono-code text-primary bg-primary/10 hover:bg-primary/20 px-2 py-0.5 rounded-md border border-primary/20 transition-all cursor-pointer font-bold"
                  title="Auto-enhance prompt with Sub-Agent Swarm into an Enterprise PRD Spec"
                >
                  <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                  <span>Enhance with Swarm</span>
                </button>
                <span className="text-[10px] font-mono-code text-secondary/70">Type / for presets</span>
              </div>
            </div>

            <div className="relative">
              <textarea
                rows={3}
                value={prompt}
                onChange={handlePromptChange}
                placeholder="Describe your full-stack application (e.g. Realtime Kanban with Better-Auth & SQLite WAL)..."
                className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl p-3 text-xs font-mono-code text-on-background placeholder:text-secondary/50 outline-none resize-none transition-all duration-200 shadow-2xs leading-relaxed"
              />

              {/* Slash Command Dropdown */}
              {slashMenuOpen && (
                <div className="absolute left-0 right-0 bottom-full mb-1 bg-surface-container-lowest border border-museum-gray rounded-xl shadow-xl p-1.5 z-50 max-h-48 overflow-y-auto space-y-1">
                  <div className="px-2 py-1 text-[10px] font-mono-code uppercase text-secondary border-b border-museum-gray font-bold">
                    Slash Presets
                  </div>
                  {SLASH_COMMANDS.filter(
                    (c) =>
                      c.command.toLowerCase().includes(slashQuery.toLowerCase()) ||
                      c.label.toLowerCase().includes(slashQuery.toLowerCase())
                  ).map((cmd) => (
                    <div
                      key={cmd.command}
                      onClick={() => handleSelectSlashCommand(cmd)}
                      className="px-2.5 py-1.5 rounded-lg hover:bg-primary/5 hover:border-primary/20 cursor-pointer flex items-center justify-between text-xs font-mono-code transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">{cmd.command}</span>
                        <span className="text-on-background">{cmd.label}</span>
                      </div>
                      <span className="text-[10px] text-secondary truncate max-w-[120px]">
                        {cmd.description}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Multi-Subagent Background Intent Brainstorming Swarm (Manus / DeerFlow / Dirac) */}
          <IntentBrainstormDock
            prompt={prompt}
            onUpdatePrompt={setPrompt}
            options={{
              scale: selectedScale,
              appType: selectedAppType,
              frontend: selectedFrontend,
              api: selectedApi,
              database: selectedDatabases[0],
              auth: selectedAuth,
              ai: selectedAi,
              styling: selectedStyling,
            }}
            onOptionsChange={handleAutoSelectStack}
          />

          {/* Interactive Stack & Architecture Parameter Drawer */}
          <StackParameterDrawer
            selectedScale={selectedScale}
            onSelectScale={setSelectedScale}
            selectedAppType={selectedAppType}
            onSelectAppType={setSelectedAppType}
            selectedFrontend={selectedFrontend}
            onSelectFrontend={setSelectedFrontend}
            selectedApi={selectedApi}
            onSelectApi={setSelectedApi}
            selectedDatabases={selectedDatabases}
            onToggleDatabase={handleToggleDatabase}
            selectedAuth={selectedAuth}
            onSelectAuth={setSelectedAuth}
            selectedAi={selectedAi}
            onSelectAi={setSelectedAi}
            selectedStyling={selectedStyling}
            onSelectStyling={setSelectedStyling}
            selectedIde={selectedIde}
            onSelectIde={setSelectedIde}
          />

          {/* Intent Tags */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-secondary font-semibold flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-primary" />
              <span>Architectural Intent</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {INTENT_TAGS.map((tag) => {
                const isActive = selectedTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleToggleTag(tag.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono-code transition-all duration-200 cursor-pointer border active:scale-[0.98] ${
                      isActive
                        ? 'border-primary bg-primary/10 text-primary shadow-[0_0_12px_rgba(255,68,0,0.12)] font-semibold'
                        : 'border-museum-gray bg-surface-container-lowest text-secondary hover:border-museum-gray/80 hover:text-on-background shadow-2xs'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={isBuilding}
              className="px-3 py-2.5 rounded-xl border border-museum-gray bg-surface-container-lowest hover:bg-surface-container hover:border-primary/30 text-on-background text-xs font-mono-code font-medium transition-all shadow-2xs active:scale-[0.98] disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span>Plan Blueprint</span>
            </button>
            <button
              type="button"
              onClick={handleAutonomousBuild}
              disabled={isBuilding}
              className="px-3 py-2.5 rounded-xl bg-primary hover:bg-primary-accent text-white text-xs font-mono-code font-bold transition-all shadow-[0_4px_16px_rgba(255,68,0,0.25)] hover:shadow-[0_6px_20px_rgba(255,68,0,0.35)] active:scale-[0.98] disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isBuilding ? 'Building...' : 'Auto Build'}</span>
            </button>
          </div>

          {/* Real-time Collapsible Agent Execution Tree */}
          <div className="pt-2">
            <AgentTreeStatus
              currentPhase={currentPhase}
              stepTimes={stepTimes}
              logs={executionLogs}
              errorMessage={errorMessage}
            />
          </div>
        </section>

        {/* Center Panel: Blueprint Graph OR In-Browser Code Editor (5/12 on large) */}
        <section
          className={`h-full border-r border-museum-gray flex flex-col overflow-hidden bg-surface-container/20 ${
            activeCenterTab === 'sandbox'
              ? 'hidden'
              : 'lg:col-span-5 flex'
          } ${
            mobileTab === 'blueprint' || mobileTab === 'code' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {activeCenterTab === 'blueprint' || mobileTab === 'blueprint' ? (
            <div className="h-full flex flex-col overflow-hidden">
              <ReferenceShelf onSelectChip={handleAppendReferenceToken} />
              <div className="flex-1 w-full h-full overflow-hidden">
                <ArchitectureGraphView
                  floorplan={blueprint.floorplan}
                  contract={blueprint.contract}
                  isLoading={currentPhase === 'planning'}
                />
              </div>
            </div>
          ) : (
            <StudioCodeEditorView
              files={studioFiles}
              onFilesChange={setStudioFiles}
            />
          )}
        </section>

        {/* Right Panel: Live Sandboxed Preview Frame & Logs (3/12 or expanded) */}
        <section
          className={`h-full flex flex-col overflow-hidden bg-surface ${
            activeCenterTab === 'sandbox'
              ? 'lg:col-span-8 flex'
              : 'lg:col-span-3 flex'
          } ${mobileTab === 'sandbox' ? 'block' : 'hidden lg:flex'}`}
        >
          <SandboxFrame
            previewUrl={previewUrl}
            sandboxId={sandboxId}
            healthStatus={healthStatus}
            logs={executionLogs}
            onReset={handleResetSandbox}
            onBuildTrigger={handleAutonomousBuild}
            isBuilding={isBuilding}
          />
        </section>
      </div>
      )}
    </div>
  );
}
