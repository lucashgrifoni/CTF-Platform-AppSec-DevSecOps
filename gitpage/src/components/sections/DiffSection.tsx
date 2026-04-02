import { motion, useReducedMotion } from 'framer-motion';
import { differentiators } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function DiffSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="differentiators"
      kicker="Positioning"
      title="Why this project is different"
      description="Generic CTFs test riddles. This platform tests applied security engineering — with validation that behaves like a product contract."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {differentiators.map((d, i) => (
          <motion.div
            key={d.title}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: reduce ? 0.01 : 0.5, delay: reduce ? 0 : i * 0.06 }}
          >
            <div
              className="absolute -right-6 -top-6 h-24 w-24 rounded-full border border-accent/20"
              aria-hidden
            />
            <h3 className="text-lg font-semibold text-mist">{d.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate">{d.body}</p>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  );
}
