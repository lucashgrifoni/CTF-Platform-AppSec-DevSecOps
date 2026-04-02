import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, FileText } from 'lucide-react';
import { cta, repoUrl } from '../../content/copy';

export function CtaSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="cta-final"
      className="relative scroll-mt-24 px-4 py-24 sm:px-6 lg:py-32"
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-4xl text-center">
        <motion.h2
          id="cta-heading"
          className="text-balance text-3xl font-bold tracking-tight text-mist sm:text-4xl lg:text-5xl"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0.01 : 0.55 }}
        >
          {cta.title}
        </motion.h2>
        <motion.p
          className="mx-auto mt-6 max-w-2xl text-lg text-slate"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0.01 : 0.5, delay: reduce ? 0 : 0.08 }}
        >
          {cta.subtitle}
        </motion.p>
        <motion.div
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0.01 : 0.45, delay: reduce ? 0 : 0.14 }}
        >
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 rounded-2xl bg-accent px-8 py-4 font-mono text-sm font-bold uppercase tracking-wider text-deep shadow-glow transition hover:brightness-110"
          >
            {cta.repo}
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-8 py-4 font-mono text-sm font-semibold uppercase tracking-wider text-mist backdrop-blur transition hover:border-accent/40 hover:text-accent"
          >
            <FileText className="h-4 w-4 text-accent" />
            {cta.docs}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
