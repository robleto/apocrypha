'use client';

import type { Deity } from '@/lib/types';
import DeitySignil from './DeitySignil';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good:      '#D4AF37',
  Evil:      '#C0392B',
  Neutral:   '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown:   '#8B7D6B',
};

const STATUS_ICONS: Record<string, string> = {
  Active:     '◉',
  Dormant:    '◎',
  Dead:       '✦',
  Imprisoned: '◈',
  Departed:   '◌',
  Unknown:    '○',
};

export default function DeityCard({
  deity,
  onClick,
  collected,
  onToggleCollect,
}: {
  deity: Deity;
  onClick: () => void;
  collected?: boolean;
  onToggleCollect?: (e: React.MouseEvent) => void;
}) {
  const color = ALIGNMENT_COLOR[deity.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
  const statusIcon = STATUS_ICONS[deity.statusNorm] ?? '○';

  return (
    <div className="group relative flex flex-col" style={{ fontFamily: 'inherit' }}>
      {/* Card */}
      <button
        onClick={onClick}
        className="deity-card flex-1 text-left w-full rounded-xl overflow-hidden cursor-pointer relative flex flex-col"
        style={{
          background: 'linear-gradient(160deg, #14101e 0%, #0c0812 100%)',
          border: `1px solid ${color}30`,
          boxShadow: `0 2px 20px rgba(0,0,0,0.5)`,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.borderColor = `${color}70`;
          (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px rgba(0,0,0,0.7), 0 0 30px ${color}18`;
          (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.borderColor = `${color}30`;
          (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 20px rgba(0,0,0,0.5)';
          (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
        }}
        aria-label={`View ${deity.name}`}
      >
        {/* Sigil area */}
        <div className="flex items-center justify-center pt-6 pb-3 px-4"
          style={{ background: `radial-gradient(ellipse at center, ${color}0a 0%, transparent 70%)` }}
        >
          <DeitySignil deity={deity} size={88} />
        </div>

        {/* Tier + alignment */}
        <div className="flex items-center justify-center gap-2 px-4 mb-2">
          <span className="text-xs font-mono uppercase tracking-widest"
            style={{ color: `${color}cc` }}>
            {deity.tier}
          </span>
        </div>

        {/* Name */}
        <div className="px-5 text-center mb-1">
          <h3 className="font-display text-parchment-light leading-tight"
            style={{ fontSize: 'clamp(0.95rem, 2vw, 1.15rem)' }}>
            {deity.name}
          </h3>
        </div>

        {/* Aliases */}
        {deity.aliases && (
          <p className="text-xs text-parchment-muted italic text-center px-5 mb-3 line-clamp-1 font-body">
            {deity.aliases.split(',')[0].trim()}
          </p>
        )}

        {/* Divider */}
        <div className="mx-5 mb-3" style={{
          height: '1px',
          background: `linear-gradient(90deg, transparent, ${color}40, transparent)`,
        }} />

        {/* Domain */}
        {deity.domain && (
          <p className="text-xs text-parchment-muted text-center px-5 mb-2 line-clamp-1 font-mono uppercase tracking-wide">
            {deity.domain.split(',')[0].trim()}
          </p>
        )}

        {/* Description */}
        <p className="text-xs text-parchment-dark leading-relaxed px-5 mb-4 line-clamp-3 font-body flex-1">
          {deity.description}
        </p>

        {/* Footer */}
        <div className="px-5 pb-4 flex items-center justify-between">
          <span className="text-xs font-mono" style={{ color: `${color}99` }}>
            {statusIcon} {deity.statusNorm}
          </span>
          {deity.yearIntroduced && (
            <span className="text-xs text-parchment-muted font-mono">{deity.yearIntroduced}</span>
          )}
        </div>
      </button>

      {/* Collect button — outside the card button to avoid nesting */}
      {onToggleCollect && (
        <button
          onClick={onToggleCollect}
          className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 font-mono text-sm"
          style={{
            background: collected ? color : 'rgba(20,16,30,0.9)',
            border: `1px solid ${collected ? color : color + '50'}`,
            color: collected ? '#06030a' : color,
            boxShadow: collected ? `0 0 12px ${color}60` : 'none',
          }}
          aria-label={collected ? `Remove ${deity.name} from pantheon` : `Add ${deity.name} to pantheon`}
          title={collected ? 'Remove from pantheon' : 'Add to pantheon'}
        >
          {collected ? '✓' : '+'}
        </button>
      )}
    </div>
  );
}
