import type { Deity } from '@/lib/types';

const ALIGNMENT_STYLES: Record<string, { border: string; glow: string; badge: string; dot: string }> = {
  Good: {
    border: 'border-divine/50 hover:border-divine',
    glow: 'hover:glow-good',
    badge: 'bg-divine/15 text-divine border border-divine/30',
    dot: 'bg-divine',
  },
  Evil: {
    border: 'border-infernal/50 hover:border-infernal-light',
    glow: 'hover:glow-evil',
    badge: 'bg-infernal/20 text-infernal-light border border-infernal/30',
    dot: 'bg-infernal-light',
  },
  Neutral: {
    border: 'border-ethereal/50 hover:border-ethereal-light',
    glow: 'hover:glow-neutral',
    badge: 'bg-ethereal/20 text-ethereal-light border border-ethereal/30',
    dot: 'bg-ethereal-light',
  },
  Ambiguous: {
    border: 'border-arcane/50 hover:border-arcane-light',
    glow: 'hover:glow-ambiguous',
    badge: 'bg-arcane/20 text-arcane-light border border-arcane/30',
    dot: 'bg-arcane-light',
  },
  Unknown: {
    border: 'border-parchment-muted/30 hover:border-parchment-muted',
    glow: 'hover:glow-unknown',
    badge: 'bg-parchment-muted/15 text-parchment-muted border border-parchment-muted/30',
    dot: 'bg-parchment-muted',
  },
};

const STATUS_STYLES: Record<string, string> = {
  Active: 'text-emerald-400',
  Dormant: 'text-amber-400',
  Dead: 'text-red-500',
  Imprisoned: 'text-orange-400',
  Departed: 'text-sky-400',
  Unknown: 'text-parchment-muted',
};

const STATUS_ICONS: Record<string, string> = {
  Active: '◉',
  Dormant: '◎',
  Dead: '✦',
  Imprisoned: '◈',
  Departed: '◌',
  Unknown: '○',
};

export default function DeityCard({
  deity,
  onClick,
}: {
  deity: Deity;
  onClick: () => void;
}) {
  const alignment = deity.alignmentNorm;
  const styles = ALIGNMENT_STYLES[alignment] || ALIGNMENT_STYLES.Unknown;
  const statusStyle = STATUS_STYLES[deity.statusNorm] || STATUS_STYLES.Unknown;
  const statusIcon = STATUS_ICONS[deity.statusNorm] || '○';

  return (
    <button
      onClick={onClick}
      className={`deity-card w-full text-left bg-void-900/80 border ${styles.border} ${styles.glow} rounded-lg p-5 cursor-pointer group relative overflow-hidden`}
      aria-label={`View ${deity.name}`}
    >
      {/* Subtle alignment-tinted background */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: alignment === 'Good'
            ? 'radial-gradient(ellipse at top right, rgba(212,175,55,0.06) 0%, transparent 60%)'
            : alignment === 'Evil'
            ? 'radial-gradient(ellipse at top right, rgba(139,26,26,0.1) 0%, transparent 60%)'
            : alignment === 'Neutral'
            ? 'radial-gradient(ellipse at top right, rgba(30,58,95,0.08) 0%, transparent 60%)'
            : alignment === 'Ambiguous'
            ? 'radial-gradient(ellipse at top right, rgba(74,29,110,0.08) 0%, transparent 60%)'
            : 'transparent'
        }}
      />

      {/* Top row: tier + franchise */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded ${styles.badge} shrink-0`}>
          {deity.tier}
        </span>
        <span className="text-xs text-parchment-muted truncate text-right font-body italic">
          {deity.franchise}
        </span>
      </div>

      {/* Name */}
      <h3 className="font-display text-parchment-light text-lg leading-tight mb-1 group-hover:text-white transition-colors line-clamp-2">
        {deity.name}
      </h3>

      {/* Aliases */}
      {deity.aliases && (
        <p className="text-xs text-parchment-muted italic mb-3 line-clamp-1">
          {deity.aliases}
        </p>
      )}

      {/* Domain */}
      {deity.domain && (
        <p className="text-sm text-parchment-dark mb-3 line-clamp-1">
          <span className="text-parchment-muted text-xs uppercase tracking-wider">Domain: </span>
          {deity.domain}
        </p>
      )}

      {/* Divider */}
      <div className="divider-divine mb-3" />

      {/* Description */}
      <p className="text-sm text-parchment-dark leading-relaxed line-clamp-3 mb-4">
        {deity.description}
      </p>

      {/* Footer: alignment + status + year */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${styles.dot} shrink-0`} />
          <span className="text-xs text-parchment-muted">{deity.alignment}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs ${statusStyle}`}>
            {statusIcon} {deity.statusNorm}
          </span>
          {deity.yearIntroduced && (
            <span className="text-xs text-parchment-muted font-mono">{deity.yearIntroduced}</span>
          )}
        </div>
      </div>
    </button>
  );
}
