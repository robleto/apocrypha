'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { DecadeData } from '@/app/timeline/page';

const COLORS = {
  Good:      '#D4AF37', // divine gold
  Evil:      '#C0392B', // infernal
  Neutral:   '#3B82C4', // ethereal
  Ambiguous: '#9333EA', // arcane
  Unknown:   '#8B7D6B', // parchment muted
};

const ERA_LINES = [
  { decade: '1960s', label: 'D&D / Tolkien' },
  { decade: '1980s', label: 'Comics & Games' },
  { decade: '2000s', label: 'Franchise Gods' },
];

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; fill: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + p.value, 0);

  return (
    <div className="bg-void-800 border border-void-600 rounded-lg p-4 shadow-xl text-sm font-body min-w-[160px]">
      <p className="font-display text-parchment-light mb-2 text-base">{label}</p>
      {payload.map(p => p.value > 0 && (
        <div key={p.name} className="flex justify-between gap-4 text-parchment-dark">
          <span style={{ color: p.fill }}>{p.name}</span>
          <span className="font-mono text-parchment">{p.value}</span>
        </div>
      ))}
      <div className="mt-2 pt-2 border-t border-void-600 flex justify-between text-parchment-muted">
        <span>Total</span>
        <span className="font-mono text-parchment">{total}</span>
      </div>
    </div>
  );
}

function CustomLegend() {
  return (
    <div className="flex flex-wrap justify-center gap-4 mt-4 font-body text-sm">
      {Object.entries(COLORS).map(([name, color]) => (
        <div key={name} className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm inline-block" style={{ background: color }} />
          <span style={{ color }} className="opacity-90">{name}</span>
        </div>
      ))}
    </div>
  );
}

export default function DivineTimeline({ data }: { data: DecadeData[] }) {
  return (
    <div>
      {/* Main stacked bar chart */}
      <div className="bg-void-900/60 border border-void-700/50 rounded-xl p-6 mb-6">
        <div className="mb-4">
          <h2 className="font-display text-parchment-light text-xl mb-1">Gods Introduced by Decade</h2>
          <p className="text-parchment-muted font-body text-sm">Colored by alignment — watch Good peak in the 70s, Ambiguous rise through the 2010s.</p>
        </div>

        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="decade"
              tick={{ fill: '#8B7D6B', fontSize: 12, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#8B7D6B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />

            {ERA_LINES.map(({ decade, label }) => (
              <ReferenceLine
                key={decade}
                x={decade}
                stroke="rgba(212,175,55,0.2)"
                strokeDasharray="4 4"
                label={{ value: label, position: 'insideTopLeft', fill: '#8B7D6B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              />
            ))}

            <Bar dataKey="Good"      stackId="a" fill={COLORS.Good}      radius={[0,0,0,0]} maxBarSize={56} />
            <Bar dataKey="Evil"      stackId="a" fill={COLORS.Evil}      radius={[0,0,0,0]} maxBarSize={56} />
            <Bar dataKey="Neutral"   stackId="a" fill={COLORS.Neutral}   radius={[0,0,0,0]} maxBarSize={56} />
            <Bar dataKey="Ambiguous" stackId="a" fill={COLORS.Ambiguous} radius={[0,0,0,0]} maxBarSize={56} />
            <Bar dataKey="Unknown"   stackId="a" fill={COLORS.Unknown}   radius={[2,2,0,0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>

        <CustomLegend />
      </div>

      {/* Cosmic scale % callout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {data.filter(d => ['1920s','1960s','1990s','2010s'].includes(d.decade)).map(d => (
          <div key={d.decade} className="bg-void-900/60 border border-void-700/40 rounded-lg p-4 text-center">
            <p className="font-mono text-xs text-parchment-muted mb-1">{d.decade}</p>
            <p className="font-display text-2xl text-divine mb-0.5">{d.cosmicPct}%</p>
            <p className="font-body text-xs text-parchment-muted">cosmic scale</p>
          </div>
        ))}
      </div>

      {/* Total count insight */}
      <div className="bg-void-900/40 border border-void-700/30 rounded-lg p-5 text-center">
        <p className="font-body text-parchment-dark text-sm leading-relaxed max-w-2xl mx-auto">
          <span className="text-parchment font-medium">72 fictional deities were introduced in the 2010s alone</span>
          {' '}— more than the entire period from the 1910s through the 1970s combined.
          The same decade saw{' '}
          <span className="text-parchment font-medium">record lows in Western church attendance</span>.
        </p>
      </div>
    </div>
  );
}
