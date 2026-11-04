import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  Terminal,
  ExternalLink,
  X,
  Sparkles,
  Bot,
  Zap,
  Code2
} from 'lucide-react';

const AGENTS = [
  {
    id: 'hermes',
    name: 'Hermes Agent',
    badge: 'Co-Hosted VPS',
    desc: 'Autonomous Nous Research agent with Kali MCP, tool execution & SSH bridge.',
    command: (packId) => `npx mantra link --agent hermes ${packId ? `--pack ${packId}` : ''}`,
  },
  {
    id: 'dirac',
    name: 'Dirac CLI',
    badge: 'Dual-Mode Engine',
    desc: 'Continuous non-destructive steering and AST-based safe file patching.',
    command: (packId) => `npx mantra link --agent dirac ${packId ? `--pack ${packId}` : ''}`,
  },
  {
    id: 'orca',
    name: 'Orca Harness',
    badge: 'Supervised DAG',
    desc: 'Worktree orchestrator and multi-worker supervised task DAG execution.',
    command: (packId) => `npx mantra link --agent orca ${packId ? `--pack ${packId}` : ''}`,
  },
  {
    id: 'claude',
    name: 'Claude Code',
    badge: 'Anthropic CLI',
    desc: 'Full repository terminal agent utilizing CLAUDE.md and sub-agent memory.',
    command: (packId) => `npx mantra link --agent claude ${packId ? `--pack ${packId}` : ''}`,
  },
  {
    id: 'cursor',
    name: 'Cursor IDE',
    badge: '.cursorrules',
    desc: 'Deep IDE context injection with .cursor/rules and indexed project graph.',
    command: (packId) => `npx mantra link --agent cursor ${packId ? `--pack ${packId}` : ''}`,
  },
];

export default function UniversalAgentHandoffModal({
  isOpen,
  onClose,
  packId = 'mantra_active_pack',
  projectName = 'Mantra Live Project'
}) {
  const [selectedAgentId, setSelectedAgentId] = useState('hermes');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentAgent = AGENTS.find((a) => a.id === selectedAgentId) || AGENTS[0];
  const activeCommand = currentAgent.command(packId);

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#0F1117] border border-[#272A34] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#eae7e7]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232734] bg-[#161922]/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#AB2F00]/20 text-[#FF5500] border border-[#FF5500]/30 shadow-sm">
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Universal Agent Handoff
                </h3>
                <span className="rounded-full bg-[#FF5500]/15 text-[#FF5500] px-2 py-0.5 text-[10px] font-mono-code font-bold border border-[#FF5500]/30">
                  npx mantra link
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Instant bidirectional bridge to Hermes, Dirac, Orca, Claude, and Cursor
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Target Agent Selector */}
          <div>
            <label className="text-xs font-semibold text-neutral-300 mb-2 block">
              Select Destination Agent Harness:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AGENTS.map((agent) => {
                const isSelected = agent.id === selectedAgentId;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FF5500]/10 border-[#FF5500] text-white shadow-[0_0_12px_rgba(255,85,0,0.2)]'
                        : 'bg-[#161922] border-[#272A34] text-neutral-300 hover:border-neutral-500/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold">{agent.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#FF5500]" />}
                    </div>
                    <span className="text-[10px] font-mono-code text-[#FF5500] bg-[#FF5500]/10 px-1.5 py-0.5 rounded border border-[#FF5500]/20 block w-max">
                      {agent.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Agent Description */}
          <div className="bg-[#161922] border border-[#272A34] rounded-xl p-3 text-xs text-neutral-300 flex items-start gap-2.5">
            <Bot className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">{currentAgent.name}</p>
              <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">{currentAgent.desc}</p>
            </div>
          </div>

          {/* Command Terminal Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-mono-code text-neutral-400 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#FF5500]" />
                Run in target repository terminal:
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[11px] font-mono-code text-[#FF5500] hover:text-[#FF5500]/80 flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied Command!' : 'Copy Command'}</span>
              </button>
            </div>

            <div className="relative bg-[#0A0C10] border border-[#232734] rounded-xl p-3 font-mono-code text-xs text-[#00FF88] flex items-center justify-between overflow-x-auto shadow-inner">
              <span className="select-all">{activeCommand}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="ml-3 p-1.5 rounded-lg bg-[#1E222E] hover:bg-[#2B3040] text-neutral-300 transition-colors"
                title="Copy Command"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Protocol Highlights */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-400 font-mono-code">
            <div className="bg-[#161922] p-2 rounded-lg border border-[#232734] flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Zero credential leaks</span>
            </div>
            <div className="bg-[#161922] p-2 rounded-lg border border-[#232734] flex items-center gap-1.5">
              <Code2 className="w-3 h-3 text-emerald-400" />
              <span>Live AST diff sync</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#232734] bg-[#161922]/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#272A34] hover:bg-[#323644] text-white text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
