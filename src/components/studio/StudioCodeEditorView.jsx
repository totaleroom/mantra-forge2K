import React, { useState, Suspense, lazy } from 'react';
import {
  FileCode,
  FileText,
  Folder,
  Check,
  Copy,
  Save,
  Search,
  Sparkles,
  Send,
  Wand2,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  Layers
} from 'lucide-react';

const CodeEditor = lazy(() => import('../CodeEditor'));

export const DEFAULT_STUDIO_FILES = [
  {
    path: 'CLAUDE.md',
    name: 'CLAUDE.md',
    type: 'markdown',
    content: `# Architecture Directives & Agent Execution Guidelines

## System Role
You are the lead full-stack engineer and autonomous architect for this project.

## Architecture Guidelines
- Runtime: Node.js 22 LTS / Vite / Hono
- Database: SQLite in WAL mode with Prisma ORM
- Authentication: Better-Auth HMAC signed session cookies
- Styling: Tailwind CSS with Warm Modernist design tokens

## Testing & Quality Gates
- Run test suite: \`npm test\`
- Build verification: \`npm run build\`
`
  },
  {
    path: '.cursorrules',
    name: '.cursorrules',
    type: 'config',
    content: `# Cursor IDE Project Rules
- Always preserve type safety across Hono routes and frontend fetchers.
- Use explicit error boundaries around asynchronous operations.
- Ensure all mutations are atomic and logged.
`
  },
  {
    path: '.agent/INDEX.md',
    name: '.agent/INDEX.md',
    type: 'markdown',
    content: `# Autonomous Agent Execution Index

## Project Topology
- Frontend: Single Page Application with React 19 and Tailwind Bento Layout
- Backend: High-concurrency Hono API service with strict request schema validation
- Persistence: SQLite with write-ahead logging (dev.db)

## Active State
- Status: READY
- Verification Hash: mantra-forge-engine-pass
`
  },
  {
    path: 'prisma/schema.prisma',
    name: 'schema.prisma',
    type: 'code',
    content: `datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  sessions  Session[]
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
}
`
  },
  {
    path: 'src/App.jsx',
    name: 'App.jsx',
    type: 'javascript',
    content: `import React, { useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('Online');

  return (
    <div className="min-h-screen bg-[#FCF9F8] text-[#1C1B1B] p-8 font-sans">
      <header className="max-w-4xl mx-auto border-b border-[#E2DCD5] pb-4 mb-8 flex justify-between items-center">
        <h1 className="text-xl font-bold tracking-tight">MANTRA / APPLICATION</h1>
        <span className="px-2.5 py-1 text-xs font-mono bg-emerald-100 text-emerald-800 rounded-full font-semibold">
          {status}
        </span>
      </header>
      <main className="max-w-4xl mx-auto">
        <div className="p-6 rounded-2xl bg-white border border-[#E2DCD5] shadow-sm">
          <h2 className="text-lg font-semibold mb-2">Autonomous Agentic Workspace</h2>
          <p className="text-sm text-gray-600">Your application stack is fully wired and running live in sandbox.</p>
        </div>
      </main>
    </div>
  );
}
`
  },
  {
    path: 'README.md',
    name: 'README.md',
    type: 'markdown',
    content: `# Mantra Forge Project Pack

Generated autonomously via Mantra Forge Studio V2.

## Quick Start
1. Install dependencies: \`npm install\`
2. Run database migration: \`npx prisma db push\`
3. Start dev server: \`npm run dev\`
`
  }
];

export default function StudioCodeEditorView({
  files = DEFAULT_STUDIO_FILES,
  onFilesChange,
}) {
  const [activeFilePath, setActiveFilePath] = useState(files[0]?.path || 'CLAUDE.md');
  const [filterQuery, setFilterQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [localFiles, setLocalFiles] = useState(files);

  // Chat-to-Patch state
  const [patchInstruction, setPatchInstruction] = useState('');
  const [patchLoading, setPatchLoading] = useState(false);
  const [patchFeedback, setPatchFeedback] = useState(null);
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'agent',
      text: 'Mantra Agent ready. Type an instruction to add Prisma models, routes, or refactor components.'
    }
  ]);
  const [showHistory, setShowHistory] = useState(false);

  const activeFile = localFiles.find((f) => f.path === activeFilePath) || localFiles[0];

  const handleContentChange = (newContent) => {
    const updated = localFiles.map((f) =>
      f.path === activeFilePath ? { ...f, content: newContent } : f
    );
    setLocalFiles(updated);
    if (onFilesChange) onFilesChange(updated);
  };

  const handleCopyContent = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Execute Conversational Patch via POST /api/agentic/patch
  const handleExecutePatch = async (instructionToRun) => {
    const text = (instructionToRun || patchInstruction).trim();
    if (!text || patchLoading) return;

    setPatchLoading(true);
    setPatchFeedback(null);

    const userTurn = { role: 'user', text };
    setChatHistory((prev) => [...prev, userTurn]);
    setPatchInstruction('');

    try {
      const res = await fetch('/api/agentic/patch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: text,
          files: localFiles,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Patch execution failed');
      }

      setLocalFiles(data.updatedFiles);
      if (onFilesChange) onFilesChange(data.updatedFiles);

      const agentTurn = {
        role: 'agent',
        text: data.reply,
        patchesCount: data.patches?.length || 0,
      };
      setChatHistory((prev) => [...prev, agentTurn]);

      setPatchFeedback({
        type: 'success',
        message: data.reply,
        count: data.patches?.length || 0,
      });

      // If the currently viewed file was patched, keep focus; otherwise if prisma was touched, switch to it
      if (data.patches && data.patches.length > 0) {
        const touched = data.patches[0].path;
        if (data.updatedFiles.some((f) => f.path === touched)) {
          setActiveFilePath(touched);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setPatchFeedback({ type: 'error', message: msg });
      setChatHistory((prev) => [...prev, { role: 'agent', text: `Error: ${msg}`, isError: true }]);
    } finally {
      setPatchLoading(false);
    }
  };

  const filteredFiles = localFiles.filter((f) =>
    f.path.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="flex h-full w-full bg-surface overflow-hidden select-none border-t border-museum-gray/40">
      {/* Left File Tree Sidebar */}
      <div className="w-56 shrink-0 border-r border-museum-gray bg-surface-container/20 flex flex-col overflow-hidden">
        {/* Search Input */}
        <div className="p-2 border-b border-museum-gray/60">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-secondary absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search files..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full bg-surface-container-lowest border border-museum-gray rounded-lg pl-8 pr-2 py-1 text-[11px] font-mono-code text-on-background outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* File List */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          <div className="px-2 py-1 text-[10px] font-mono-code uppercase tracking-wider text-secondary font-bold flex items-center justify-between">
            <span>Project Files</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-surface-container">
              {filteredFiles.length}
            </span>
          </div>

          {filteredFiles.map((f) => {
            const isActive = f.path === activeFilePath;
            return (
              <button
                key={f.path}
                type="button"
                onClick={() => setActiveFilePath(f.path)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-mono-code text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary/10 text-primary font-bold border border-primary/20 shadow-2xs'
                    : 'text-secondary hover:text-on-background hover:bg-surface-container/50 border border-transparent'
                }`}
              >
                {f.type === 'markdown' ? (
                  <FileText className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                ) : (
                  <FileCode className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                )}
                <span className="truncate">{f.path}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Code Editor Panel */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#1e1e1e]">
        {/* File Tab Header */}
        <div className="h-9 shrink-0 bg-[#181818] border-b border-[#2d2d2d] px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-code text-gray-300 font-semibold flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-primary" />
              <span>{activeFile?.path}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyContent}
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-code text-gray-300 hover:text-white bg-[#252525] hover:bg-[#333] transition-colors cursor-pointer"
              title="Copy file content"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-hidden relative">
          <Suspense
            fallback={
              <div className="p-4 text-xs font-mono-code text-gray-400">
                Loading editor...
              </div>
            }
          >
            <CodeEditor
              content={activeFile?.content || ''}
              filename={activeFile?.path}
              onChange={handleContentChange}
            />
          </Suspense>
        </div>

        {/* Bottom Multi-Turn Chat-to-Patch Dock */}
        <div className="shrink-0 border-t border-[#2d2d2d] bg-[#141414] p-2.5 space-y-2">
          {/* Quick preset chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 text-[10px] font-mono-code">
            <span className="text-gray-400 font-semibold shrink-0 flex items-center gap-1">
              <Wand2 className="w-3 h-3 text-primary" />
              Patch Presets:
            </span>
            <button
              type="button"
              onClick={() => handleExecutePatch('Tambahkan model WebhookLog di schema.prisma dan route POST /api/webhooks')}
              className="px-2 py-0.5 rounded-md bg-[#222] hover:bg-[#333] text-gray-300 border border-[#333] hover:border-primary/40 transition-colors shrink-0 cursor-pointer"
            >
              + Webhook Model & Route
            </button>
            <button
              type="button"
              onClick={() => handleExecutePatch('Tambahkan model AuditLog dengan timestamp dan actor di schema.prisma')}
              className="px-2 py-0.5 rounded-md bg-[#222] hover:bg-[#333] text-gray-300 border border-[#333] hover:border-primary/40 transition-colors shrink-0 cursor-pointer"
            >
              + Prisma AuditLog
            </button>
            <button
              type="button"
              onClick={() => handleExecutePatch('Ubah tema styling di App.jsx menjadi Dark Theme')}
              className="px-2 py-0.5 rounded-md bg-[#222] hover:bg-[#333] text-gray-300 border border-[#333] hover:border-primary/40 transition-colors shrink-0 cursor-pointer"
            >
              + Dark Theme Tokens
            </button>
            <button
              type="button"
              onClick={() => handleExecutePatch('Tambahkan file src/components/DashboardMetrics.jsx')}
              className="px-2 py-0.5 rounded-md bg-[#222] hover:bg-[#333] text-gray-300 border border-[#333] hover:border-primary/40 transition-colors shrink-0 cursor-pointer"
            >
              + New Metrics Component
            </button>
          </div>

          {/* Feedback banner */}
          {patchFeedback && (
            <div
              className={`p-2 rounded-lg text-xs font-mono-code flex items-center justify-between ${
                patchFeedback.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-800 text-emerald-300'
                  : 'bg-red-950/60 border border-red-800 text-red-300'
              }`}
            >
              <div className="flex items-center gap-1.5 truncate">
                {patchFeedback.type === 'success' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                )}
                <span className="truncate">{patchFeedback.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setPatchFeedback(null)}
                className="text-[10px] text-gray-400 hover:text-white px-1"
              >
                ✕
              </button>
            </div>
          )}

          {/* Chat Turn History (Collapsible) */}
          {showHistory && (
            <div className="max-h-32 overflow-y-auto space-y-1.5 p-2 rounded-lg bg-[#1c1c1c] border border-[#2e2e2e] text-xs font-mono-code">
              {chatHistory.map((msg, i) => (
                <div key={i} className="flex gap-2 leading-relaxed">
                  <span className={`font-bold shrink-0 ${msg.role === 'user' ? 'text-primary' : 'text-emerald-400'}`}>
                    {msg.role === 'user' ? 'User:' : 'Agent:'}
                  </span>
                  <span className="text-gray-300">{msg.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleExecutePatch();
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={patchInstruction}
                onChange={(e) => setPatchInstruction(e.target.value)}
                placeholder="Ask agent to patch files (e.g. 'Add WebhookLog model', 'Add dark mode to App.jsx')..."
                className="w-full bg-[#1e1e1e] border border-[#333] focus:border-primary rounded-xl pl-3 pr-8 py-2 text-xs font-mono-code text-gray-200 outline-none placeholder:text-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 p-0.5"
                title="Toggle Turn History"
              >
                {showHistory ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={patchLoading || !patchInstruction.trim()}
              className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-accent text-white text-xs font-mono-code font-bold transition-all shadow-sm active:scale-[0.98] disabled:opacity-40 cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{patchLoading ? 'Patching...' : 'Patch'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
