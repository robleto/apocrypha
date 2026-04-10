import type { Deity } from '@/lib/types';
import {
  buildSigilConfig,
  starPoints,
  polygonPoints,
} from '@/lib/sigil';

interface Props {
  deity: Deity;
  size?: number;
  className?: string;
}

export default function DeitySignil({ deity, size = 80, className = '' }: Props) {
  const cfg = buildSigilConfig(deity);
  const { color, points, centerStyle, dots, innerRotation, hasDoubleRing } = cfg;

  // All coordinates in a 100x100 viewBox, scaled via size prop
  const cx = 50;
  const cy = 50;

  const outerStarR  = 34;
  const innerStarR  = outerStarR * 0.52;
  const innerPolyR  = 13;
  const ringR       = 42;
  const ring2R      = 46;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${deity.slug}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`bg-${deity.slug}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#14101e" stopOpacity="1" />
          <stop offset="100%" stopColor="#06030a" stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* Background */}
      <circle cx={cx} cy={cy} r={49} fill={`url(#bg-${deity.slug})`} />

      {/* Ambient glow */}
      <circle cx={cx} cy={cy} r={48} fill={`url(#glow-${deity.slug})`} />

      {/* Outer rings */}
      {hasDoubleRing && (
        <circle cx={cx} cy={cy} r={ring2R} fill="none"
          stroke={color} strokeWidth={0.5} strokeOpacity={0.2}
          strokeDasharray="2 4" />
      )}
      <circle cx={cx} cy={cy} r={ringR} fill="none"
        stroke={color} strokeWidth={0.75} strokeOpacity={0.45} />

      {/* Tick marks around the ring */}
      {Array.from({ length: points * 2 }).map((_, i) => {
        const angle = (i * Math.PI / points) - Math.PI / 2;
        const x1 = cx + ringR * Math.cos(angle);
        const y1 = cy + ringR * Math.sin(angle);
        const x2 = cx + (ringR - (i % 2 === 0 ? 4 : 2)) * Math.cos(angle);
        const y2 = cy + (ringR - (i % 2 === 0 ? 4 : 2)) * Math.sin(angle);
        return (
          <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)}
            x2={x2.toFixed(2)} y2={y2.toFixed(2)}
            stroke={color} strokeWidth={i % 2 === 0 ? 1 : 0.5}
            strokeOpacity={i % 2 === 0 ? 0.6 : 0.3} />
        );
      })}

      {/* Main star */}
      <polygon
        points={starPoints(cx, cy, outerStarR, innerStarR, points)}
        fill={color} fillOpacity={0.08}
        stroke={color} strokeWidth={0.75} strokeOpacity={0.7}
        strokeLinejoin="round"
      />

      {/* Scattered dots */}
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x} cy={dot.y} r={dot.r}
          fill={color} fillOpacity={0.5} />
      ))}

      {/* Inner polygon (rotated for tension) */}
      <polygon
        points={polygonPoints(cx, cy, innerPolyR, points - 1, innerRotation + Math.PI / (points - 1))}
        fill="none"
        stroke={color} strokeWidth={0.6} strokeOpacity={0.45}
        strokeLinejoin="round"
      />

      {/* Center mark — domain-driven */}
      {centerStyle === 'cross' && (
        <g stroke={color} strokeWidth={1.2} strokeOpacity={0.85} strokeLinecap="round">
          <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} />
          <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} />
          <line x1={cx - 3.5} y1={cy - 3.5} x2={cx + 3.5} y2={cy + 3.5} />
          <line x1={cx + 3.5} y1={cy - 3.5} x2={cx - 3.5} y2={cy + 3.5} />
        </g>
      )}
      {centerStyle === 'ring' && (
        <>
          <circle cx={cx} cy={cy} r={5} fill="none"
            stroke={color} strokeWidth={1} strokeOpacity={0.8} />
          <circle cx={cx} cy={cy} r={1.5}
            fill={color} fillOpacity={0.6} />
        </>
      )}
      {centerStyle === 'radiate' && (
        <g stroke={color} strokeWidth={0.8} strokeOpacity={0.7} strokeLinecap="round">
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI / 4);
            return (
              <line key={i}
                x1={(cx + 2.5 * Math.cos(a)).toFixed(2)}
                y1={(cy + 2.5 * Math.sin(a)).toFixed(2)}
                x2={(cx + 6 * Math.cos(a)).toFixed(2)}
                y2={(cy + 6 * Math.sin(a)).toFixed(2)}
              />
            );
          })}
          <circle cx={cx} cy={cy} r={2} fill={color} fillOpacity={0.9} />
        </g>
      )}
      {centerStyle === 'dot' && (
        <circle cx={cx} cy={cy} r={3}
          fill={color} fillOpacity={0.8} />
      )}

      {/* Outer clip circle to keep everything tidy */}
      <circle cx={cx} cy={cy} r={49} fill="none"
        stroke={color} strokeWidth={0.5} strokeOpacity={0.15} />
    </svg>
  );
}
