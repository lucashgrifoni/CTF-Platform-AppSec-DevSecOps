import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 },
};

type SectionShellProps = {
  id: string;
  kicker?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function SectionShell({
  id,
  kicker,
  title,
  description,
  children,
  className = '',
}: SectionShellProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id={id}
      className={`relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28 ${className}`}
    >
      <div className="mx-auto max-w-6xl">
        <motion.header
          className="mb-12 max-w-3xl lg:mb-16"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
          transition={{ duration: reduce ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {kicker ? (
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">
              {kicker}
            </p>
          ) : null}
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-mist sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-4 text-lg leading-relaxed text-slate">{description}</p>
          ) : null}
        </motion.header>
        {children}
      </div>
    </section>
  );
}
