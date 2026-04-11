import Link from 'next/link';

const REPORTS = [
  {
    href: '/timeline',
    label: 'Divine Timeline',
    desc: 'Watch how god-making shifted from interventionist to indifferent across a century of fiction.',
    accent: '#D4AF37',
  },
  {
    href: '/rankings',
    label: 'Power Rankings',
    desc: 'Who wins in a fight? Who is most feared? Notoriety vs. raw power, ranked.',
    accent: '#C0392B',
  },
  {
    href: '/contrast',
    label: 'Then & Now',
    desc: 'Ancient gods had affairs and grudges. Modern gods don\'t know we exist.',
    accent: '#3B82C4',
  },
  {
    href: '/archetypes',
    label: 'Archetypes',
    desc: 'The five shapes divinity takes: Tyrant, Absent Creator, Broken God, Trickster, Devourer.',
    accent: '#9333EA',
  },
];

export default function HeroPanel() {
  return (
    <div className="mb-10 grid grid-cols-1 md:grid-cols-5 gap-4">

      {/* Collect mechanic explainer */}
      <div className="md:col-span-3 rounded-xl border border-void-700/60 bg-void-900/60 p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-parchment-muted mb-4">
            Build Your Pantheon
          </p>
          <h2 className="font-display text-2xl sm:text-3xl text-parchment-light leading-tight mb-4">
            Collect your gods.
          </h2>
          <p className="font-body text-base text-parchment-dark leading-relaxed max-w-lg">
            Every deity below can be claimed. Tap{' '}
            <span
              className="inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-xs align-middle mx-0.5"
              style={{
                border: '1px solid rgba(212,175,55,0.5)',
                color: '#D4AF37',
                background: 'rgba(20,16,30,0.9)',
              }}
            >
              +
            </span>
            {' '}to add them to your council. Assemble up to twelve.
            When you're ready,{' '}
            <Link
              href="/pantheon"
              className="text-parchment border-b border-parchment-muted/30 hover:border-parchment-muted/70 transition-colors"
            >
              your pantheon will be read back to you
            </Link>
            {' '}— alignment, domain, the shape of what you value in a god.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <div className="flex gap-1.5">
            {['#D4AF37', '#C0392B', '#9333EA', '#3B82C4', '#8B7D6B'].map(c => (
              <span key={c} className="w-2.5 h-2.5 rounded-full opacity-70" style={{ background: c }} />
            ))}
          </div>
          <p className="text-xs font-mono text-parchment-muted">
            316 entities · 239 franchises
          </p>
        </div>
      </div>

      {/* Editorial reports */}
      <div className="md:col-span-2 grid grid-cols-2 gap-3">
        {REPORTS.map(({ href, label, desc, accent }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col rounded-xl border bg-void-900/60 p-4 transition-colors hover:bg-void-800/60"
            style={{ borderColor: `${accent}20` }}
          >
            <p
              className="text-xs font-mono uppercase tracking-widest mb-2 transition-colors"
              style={{ color: `${accent}99` }}
            >
              {label}
            </p>
            <p className="font-body text-xs text-parchment-dark leading-relaxed group-hover:text-parchment transition-colors">
              {desc}
            </p>
          </Link>
        ))}
      </div>

    </div>
  );
}
