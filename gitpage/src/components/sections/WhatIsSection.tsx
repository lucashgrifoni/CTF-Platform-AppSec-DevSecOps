import { motion, useReducedMotion } from 'framer-motion';
import { SectionShell } from '../ui/SectionShell';
import { whatIs } from '../../content/copy';

export function WhatIsSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="platform"
      kicker="Product vision"
      title={whatIs.title}
      description={whatIs.lead}
    >
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {whatIs.paragraphs.map((p, i) => (
          <motion.article
            key={i}
            className="glass-panel relative overflow-hidden rounded-2xl p-8 shadow-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: reduce ? 0.01 : 0.5, delay: reduce ? 0 : i * 0.08 }}
          >
            <div
              className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-2xl"
              aria-hidden
            />
            <p className="relative text-base leading-relaxed text-mist/95">{p}</p>
          </motion.article>
        ))}
      </div>
    </SectionShell>
  );
}
