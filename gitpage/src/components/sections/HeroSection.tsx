import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookMarked } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { hero, repoUrl } from '../../content/copy';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
const HeroScene3D = lazy(() =>
  import('../effects/HeroScene3D').then((m) => ({ default: m.HeroScene3D })),
);

function HeroFallback() {
  return (
    <div
      className="relative flex h-full min-h-[280px] items-center justify-center"
      aria-hidden
    >
      <div className="absolute h-48 w-48 rounded-full bg-accent/20 blur-[80px]" />
      <div className="relative font-mono text-6xl text-accent/40 sm:text-7xl">◇</div>
    </div>
  );
}

export function HeroSection() {
  const reduce = useReducedMotion();
  const prefersReduced = usePrefersReducedMotion();
  const pause3d = reduce || prefersReduced;

  return (
    <div id="top" className="relative min-h-[100svh] overflow-hidden">
      <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 pb-24 pt-32 sm:px-6 lg:flex-row lg:items-center lg:gap-16 lg:pt-36">
        <div className="flex-1">
          <motion.p
            className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.5 }}
          >
            {hero.kicker}
          </motion.p>
          <motion.h1
            className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-mist sm:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.6, delay: reduce ? 0 : 0.08 }}
          >
            {hero.title}
          </motion.h1>
          <motion.p
            className="mt-6 max-w-xl text-lg leading-relaxed text-slate lg:text-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.6, delay: reduce ? 0 : 0.16 }}
          >
            {hero.subtitle}
          </motion.p>
          <motion.div
            className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.55, delay: reduce ? 0 : 0.22 }}
          >
            <a
              href={repoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-deep shadow-glow transition hover:brightness-110"
            >
              {hero.ctaPrimary}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </a>
            <a
              href="#platform"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.03] px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-mist backdrop-blur transition hover:border-accent/40 hover:text-accent"
            >
              <BookMarked className="h-4 w-4 text-accent" />
              {hero.ctaSecondary}
            </a>
          </motion.div>
        </div>

        <motion.div
          className="relative flex-1 lg:max-w-lg"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0.01 : 0.75, delay: reduce ? 0 : 0.12 }}
        >
          <div className="glass-panel relative overflow-hidden rounded-3xl shadow-card ring-1 ring-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-slate/10" />
            <div className="relative aspect-[4/3] w-full sm:aspect-[5/4] lg:min-h-[360px]">
              {prefersReduced ? (
                <HeroFallback />
              ) : (
                <Suspense fallback={<HeroFallback />}>
                  <HeroScene3D paused={pause3d} className="h-full w-full" />
                </Suspense>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-steel">
              <span>Live preview · WebGL</span>
              <span className="text-accent/90">AppSec control plane</span>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 sm:block"
        animate={reduce ? {} : { y: [0, 6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      >
        <div className="h-10 w-6 rounded-full border border-white/20 p-1">
          <div className="mx-auto mt-1 h-2 w-1 rounded-full bg-accent/80" />
        </div>
      </motion.div>
    </div>
  );
}
