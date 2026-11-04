import React, { useState } from 'react';
import {
  LayoutGrid,
  Navigation,
  Zap,
  Terminal,
  ShieldCheck,
  Sparkles,
  Check,
  Plus
} from 'lucide-react';
import { REFERENCE_SHELF_ITEMS } from '../../data/studioV2Constants';

const iconMap = {
  'layout-grid': LayoutGrid,
  'navigation': Navigation,
  'zap': Zap,
  'terminal': Terminal,
  'shield-check': ShieldCheck,
};

export default function ReferenceShelf({ onSelectChip }) {
  const [copiedId, setCopiedId] = useState(null);

  const handleChipClick = (item) => {
    try {
      window.__MantraAudio?.playSound?.('click');
    } catch {}
    if (onSelectChip) {
      onSelectChip(item.token);
    }
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 1500);
  };

  return (
    <div className="w-full bg-surface-container-lowest/90 border-b border-museum-gray px-4 py-3 backdrop-blur-md transition-all duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span className="text-[11px] font-mono-code uppercase tracking-wider text-on-background font-semibold">
            Reference Shelf
          </span>
          <span className="text-[10px] text-secondary font-mono-code hidden sm:inline">
            — Click to inject architectural patterns
          </span>
        </div>
        <span className="text-[10px] font-mono-code text-secondary/70 self-start sm:self-auto">
          5 Architectural Blueprints
        </span>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {REFERENCE_SHELF_ITEMS.map((item) => {
          const IconComp = iconMap[item.icon] || Sparkles;
          const isJustAdded = copiedId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleChipClick(item)}
              title={item.description}
              className={`group shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-mono-code font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                isJustAdded
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-700 shadow-xs ring-1 ring-emerald-200'
                  : 'border-museum-gray bg-surface-container-lowest hover:border-primary/50 hover:bg-surface-container/60 hover:shadow-[0_2px_12px_rgba(255,68,0,0.08)] text-on-background hover:text-primary shadow-2xs'
              }`}
            >
              <IconComp
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isJustAdded ? 'text-emerald-600' : 'text-secondary group-hover:text-primary'
                }`}
              />
              <span className="whitespace-nowrap">{item.title}</span>
              {isJustAdded ? (
                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
              ) : (
                <Plus className="w-3 h-3 text-secondary/40 group-hover:text-primary shrink-0 transition-transform duration-200 group-hover:rotate-90" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
