'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Deity } from '@/lib/types';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good: 'text-divine',
  Evil: 'text-infernal-light',
  Neutral: 'text-ethereal-light',
  Ambiguous: 'text-arcane-light',
  Unknown: 'text-parchment-muted',
};

const ALIGNMENT_BORDER: Record<string, string> = {
  Good: 'border-divine/40',
  Evil: 'border-infernal/40',
  Neutral: 'border-ethereal/40',
  Ambiguous: 'border-arcane/40',
  Unknown: 'border-parchment-muted/20',
};

const ALIGNMENT_TOP: Record<string, string> = {
  Good: 'from-divine/30 via-divine/5 to-transparent',
  Evil: 'from-infernal-light/20 via-infernal/5 to-transparent',
  Neutral: 'from-ethereal-light/20 via-ethereal/5 to-transparent',
  Ambiguous: 'from-arcane-light/20 via-arcane/5 to-transparent',
  Unknown: 'from-parchment-muted/10 to-transparent',
};

const STATUS_STYLE: Record<string, string> = {
  Active: 'text-emerald-400 bg-emerald-900/30 border-emerald-700/30',
  Dormant: 'text-amber-400 bg-amber-900/30 border-amber-700/30',
  Dead: 'text-red-400 bg-red-900/30 border-red-700/30',
  Imprisoned: 'text-orange-400 bg-orange-900/30 border-orange-700/30',
  Departed: 'text-sky-400 bg-sky-900/30 border-sky-700/30',
  Unknown: 'text-parchment-muted bg-void-700/30 border-parchment-muted/20',
};

function MetaRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs uppercase tracking-widest text-parchment-muted font-mono">{label}</span>
      <span className="text-sm text-parchment font-body">{value}</span>
    </div>
  );
}

export default function DeityModal({ deity, onClose }: { deity: Deity; onClose: () => void }) {
  const alignment = deity.alignmentNorm;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-8 modal-backdrop bg-void-950/80 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`relative w-full max-w-2xl bg-void-900 border ${ALIGNMENT_BORDER[alignment]} rounded-xl shadow-2xl my-4 overflow-hidden`}
      >
        {/* Top accent gradient */}
        <div className={`absolute top-0 left-0 right-0 h-32 bg-gradient-to-b ${ALIGNMENT_TOP[alignment]} pointer-events-none`} />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-void-800/80 text-parchment-muted hover:text-parchment hover:bg-void-700 transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="relative p-6 sm:p-8">
          {/* Tier + Franchise header */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className={`text-xs font-mono px-2.5 py-1 rounded border ${ALIGNMENT_BORDER[alignment]} ${ALIGNMENT_COLOR[alignment]} bg-void-800/60`}>
              {deity.tier}
            </span>
            <span className="text-sm text-parchment-muted italic font-body">{deity.franchise}</span>
            {deity.subFranchise && (
              <span className="text-xs text-parchment-muted/60">· {deity.subFranchise}</span>
            )}
          </div>

          {/* Name */}
          <h2 className="font-display text-3xl sm:text-4xl text-parchment-light mb-2 leading-tight">
            {deity.name}
          </h2>

          {/* Aliases */}
          {deity.aliases && (
            <p className="text-base italic text-parchment-muted mb-5 font-body">
              "{deity.aliases}"
            </p>
          )}

          {/* Status + Alignment chips */}
          <div className="flex flex-wrap gap-2 mb-6">
            <span className={`text-xs px-3 py-1 rounded-full border ${STATUS_STYLE[deity.statusNorm]}`}>
              {deity.status || deity.statusNorm}
            </span>
            <span className={`text-xs px-3 py-1 rounded-full border ${ALIGNMENT_BORDER[alignment]} ${ALIGNMENT_COLOR[alignment]} bg-void-800/40`}>
              {deity.alignment}
            </span>
            {deity.scale && (
              <span className="text-xs px-3 py-1 rounded-full border border-parchment-muted/20 text-parchment-muted bg-void-800/40">
                {deity.scale} Scale
              </span>
            )}
          </div>

          {/* Divider */}
          <div className="divider-divine mb-6" />

          {/* Description */}
          <p className="text-base sm:text-lg text-parchment leading-relaxed mb-6 font-body">
            {deity.description}
          </p>

          {/* Metadata grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 mb-6">
            <MetaRow label="Domain" value={deity.domain} />
            <MetaRow label="Pantheon" value={deity.pantheonName} />
            <MetaRow label="Physical Form" value={deity.physicalForm} />
            <MetaRow label="Medium" value={deity.mediumOrigin} />
            <MetaRow label="Creator" value={deity.creator} />
            <MetaRow label="Year" value={deity.yearIntroduced} />
            <MetaRow label="First Appearance" value={deity.firstAppearance} />
            <MetaRow label="Genre" value={deity.genre} />
            <MetaRow label="Confidence" value={deity.confidence} />
          </div>

          {/* Religion / Worshippers */}
          {(deity.religionName || deity.worshippers) && (
            <div className="bg-void-800/60 rounded-lg p-4 mb-5 border border-void-600/40">
              {deity.religionName && (
                <p className="text-sm mb-1">
                  <span className="text-xs uppercase tracking-wider text-parchment-muted font-mono">Religion: </span>
                  <span className="text-parchment">{deity.religionName}</span>
                </p>
              )}
              {deity.worshippers && (
                <p className="text-sm">
                  <span className="text-xs uppercase tracking-wider text-parchment-muted font-mono">Worshippers: </span>
                  <span className="text-parchment">{deity.worshippers}</span>
                </p>
              )}
            </div>
          )}

          {/* Notes */}
          {deity.notes && (
            <div className="mb-5">
              <p className="text-xs uppercase tracking-widest text-parchment-muted font-mono mb-2">Lore Notes</p>
              <p className="text-sm text-parchment-dark leading-relaxed italic font-body border-l-2 border-parchment-muted/20 pl-4">
                {deity.notes}
              </p>
            </div>
          )}

          {/* Tags */}
          {deity.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {deity.tags.map(tag => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded bg-void-700/60 text-parchment-muted border border-void-600/40 font-mono"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
