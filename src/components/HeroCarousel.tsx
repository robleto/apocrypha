'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Hook =
  | { kind: 'number'; value: string; label?: string }
  | { kind: 'range'; from: string; to: string; label?: string }
  | { kind: 'contrast'; a: string; b: string };

type Slide = {
  href: string;
  overline: string;
  headline: string;
  tease: string;
  cta: string;
  accent: string;
  hook: Hook;
};

const SLIDES: Slide[] = [
  {
    href: '/pantheon',
    overline: 'The Council',
    headline: 'Do your gods know you exist?',
    tease:
      "The Greeks had twelve who knew your name. Most modern fictional gods don't bother. Choose your twelve and see which kind of pantheon you actually believe in.",
    cta: 'Choose your twelve',
    accent: '#D4AF37',
    hook: { kind: 'number', value: '12', label: 'seats' },
  },
  {
    href: '/timeline',
    overline: 'The Timeline',
    headline: 'When did the gods stop noticing us?',
    tease:
      'Watch how god-making shifted from interventionist to indifferent across a century of fiction. Each year, the divine pulled further away.',
    cta: 'See the shift',
    accent: '#3B82C4',
    hook: { kind: 'range', from: '1920', to: '2025', label: 'a century later' },
  },
  {
    href: '/rankings',
    overline: 'The Rankings',
    headline: 'Who would actually win?',
    tease:
      "316 gods sorted by who'd take the fight and who's actually feared in the room. Notoriety against raw power, ranked.",
    cta: 'Rank them',
    accent: '#C0392B',
    hook: { kind: 'number', value: '316', label: 'ranked' },
  },
  {
    href: '/contrast',
    overline: 'Then & Now',
    headline: 'Zeus had affairs. Cthulhu has no opinion.',
    tease:
      'The ancient pantheons we inherited and the modern fictional ones that replaced them. Same archetypes, completely different theology.',
    cta: 'See the contrast',
    accent: '#9333EA',
    hook: { kind: 'contrast', a: 'Then', b: 'Now' },
  },
  {
    href: '/archetypes',
    overline: 'The Archetypes',
    headline: 'The five shapes divinity takes.',
    tease:
      'Tyrant. Absent Creator. Broken God. Trickster. Devourer. Every fictional pantheon sorts into the same five corners.',
    cta: 'Find the patterns',
    accent: '#C4B89A',
    hook: { kind: 'number', value: '05', label: 'shapes' },
  },
];

const AUTOPLAY_MS = 12000;
const TRANSITION_MS = 720;

// Track is [last_clone, ...SLIDES, first_clone]. Step 0 = last clone, 1..n = real, n+1 = first clone.
export default function HeroCarousel() {
  const total = SLIDES.length;
  const trackSlides = [SLIDES[total - 1], ...SLIDES, SLIDES[0]];

  const [step, setStep] = useState(1);
  const [animating, setAnimating] = useState(true);
  const [paused, setPaused] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const realIndex = (step - 1 + total) % total;
  const currentAccent = SLIDES[realIndex].accent;

  const next = useCallback(() => {
    setStep(s => {
      if (s >= total + 1) return s;
      setAnimating(true);
      return s + 1;
    });
  }, [total]);

  const prev = useCallback(() => {
    setStep(s => {
      if (s <= 0) return s;
      setAnimating(true);
      return s - 1;
    });
  }, []);

  const go = useCallback((i: number) => {
    setAnimating(true);
    setStep(i + 1);
  }, []);

  // Snap back to real slide after landing on a clone
  useEffect(() => {
    if (step !== 0 && step !== total + 1) return;
    const t = setTimeout(() => {
      setAnimating(false);
      setStep(step === 0 ? total : 1);
    }, TRANSITION_MS);
    return () => clearTimeout(t);
  }, [step, total]);

  // Re-enable transitions after instant-snap
  useEffect(() => {
    if (animating) return;
    const r = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimating(true));
    });
    return () => cancelAnimationFrame(r);
  }, [animating]);

  // Auto-advance
  useEffect(() => {
    if (paused || !animating) return;
    if (step === 0 || step === total + 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [step, paused, animating, next, total]);

  // Pause when any focusable in the carousel has focus
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onFocusIn = () => setPaused(true);
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) setPaused(false);
    };
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Keyboard nav
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) {
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  const trackWidthPercent = trackSlides.length * 100;
  const slideWidthPercent = 100 / trackSlides.length;

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured editorial reports"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative w-full h-[55vh] min-h-[440px] max-h-[640px] overflow-hidden border-2 border-divine/30 rounded-2xl focus:outline-none"
    >
      {/* Decorative inner frame — gold rule outside, parchment hairline inset */}
      <div className="absolute inset-1.5 rounded-[10px] border border-parchment-muted/20 z-30 pointer-events-none" />

      {/* Sliding track */}
      <div
        className="flex h-full"
        style={{
          width: `${trackWidthPercent}%`,
          transform: `translateX(-${step * slideWidthPercent}%)`,
          transition: animating
            ? `transform ${TRANSITION_MS}ms cubic-bezier(0.32, 0.72, 0.32, 0.98)`
            : 'none',
        }}
      >
        {trackSlides.map((s, trackIdx) => {
          const isActive = trackIdx === step;
          return (
            <article
              key={trackIdx}
              aria-hidden={!isActive}
              aria-labelledby={isActive ? `hero-headline-${trackIdx}` : undefined}
              className="relative h-full shrink-0 overflow-hidden"
              style={{ width: `${slideWidthPercent}%` }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 80% 70% at 78% 50%, ${s.accent}26 0%, transparent 70%), linear-gradient(to right, rgba(12,8,18,0.97) 0%, rgba(12,8,18,0.88) 38%, rgba(12,8,18,0.55) 100%)`,
                }}
              />

              <div className="relative h-full px-6 sm:px-10 lg:px-14 flex items-center">
                <div className="flex w-full items-center justify-between gap-6 lg:gap-16">
                  <div className="max-w-2xl">
                    <p
                      className="text-xs uppercase tracking-[0.3em] font-mono mb-5"
                      style={{ color: `${s.accent}dd` }}
                    >
                      {s.overline}
                    </p>
                    <h2
                      id={`hero-headline-${trackIdx}`}
                      className="font-display text-3xl sm:text-5xl lg:text-6xl text-parchment-light leading-[1.05] mb-5 sm:mb-6"
                    >
                      {s.headline}
                    </h2>
                    <p className="font-body text-base sm:text-lg text-parchment-dark leading-relaxed mb-7 sm:mb-8 max-w-xl">
                      {s.tease}
                    </p>
                    <Link
                      href={s.href}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-mono uppercase tracking-widest transition-colors"
                      style={{
                        background: `${s.accent}1f`,
                        border: `1px solid ${s.accent}55`,
                        color: s.accent,
                      }}
                    >
                      {s.cta} <span aria-hidden>→</span>
                    </Link>
                  </div>

                  <div className="hidden md:flex shrink-0">
                    <HookVisual hook={s.hook} accent={s.accent} />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Prev / Next */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-void-900/60 hover:bg-void-800/80 text-parchment-muted hover:text-parchment focus-visible:text-parchment backdrop-blur-sm transition-colors"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-void-900/60 hover:bg-void-800/80 text-parchment-muted hover:text-parchment focus-visible:text-parchment backdrop-blur-sm transition-colors"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dot nav */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.href}
            onClick={() => go(i)}
            aria-label={`Go to ${s.overline}`}
            aria-current={i === realIndex}
            className="group p-2 -m-2"
          >
            <span
              className="block h-1.5 rounded-full transition-all duration-500 ease-out motion-reduce:transition-none"
              style={{
                width: i === realIndex ? 32 : 8,
                background: i === realIndex ? currentAccent : 'rgba(232,220,200,0.25)',
              }}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

function HookVisual({ hook, accent }: { hook: Hook; accent: string }) {
  if (hook.kind === 'number') {
    return (
      <div className="text-right select-none" aria-hidden>
        <div
          className="font-display text-[8rem] lg:text-[12rem] leading-none tabular-nums"
          style={{ color: accent, opacity: 0.22 }}
        >
          {hook.value}
        </div>
        {hook.label && (
          <p
            className="font-body italic text-sm text-parchment-muted text-right -mt-1"
            style={{ opacity: 0.7 }}
          >
            {hook.label}
          </p>
        )}
      </div>
    );
  }

  if (hook.kind === 'range') {
    return (
      <div className="text-right select-none" aria-hidden>
        <div
          className="font-display text-6xl lg:text-7xl tabular-nums leading-none"
          style={{ color: accent, opacity: 0.55 }}
        >
          {hook.from}
        </div>
        {hook.label && (
          <p className="font-body italic text-sm text-parchment-muted my-2 text-right">
            ↓ {hook.label}
          </p>
        )}
        <div
          className="font-display text-6xl lg:text-7xl tabular-nums leading-none"
          style={{ color: accent, opacity: 0.55 }}
        >
          {hook.to}
        </div>
      </div>
    );
  }

  return (
    <div className="text-right select-none" aria-hidden>
      <div
        className="font-display text-5xl lg:text-6xl leading-none"
        style={{ color: accent, opacity: 0.55 }}
      >
        {hook.a}
      </div>
      <div className="font-display text-2xl text-parchment-muted my-1 opacity-50">⇄</div>
      <div
        className="font-display text-5xl lg:text-6xl leading-none"
        style={{ color: accent, opacity: 0.55 }}
      >
        {hook.b}
      </div>
    </div>
  );
}
