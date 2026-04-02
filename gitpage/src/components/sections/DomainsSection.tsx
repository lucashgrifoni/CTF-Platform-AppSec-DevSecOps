import { motion, useReducedMotion } from 'framer-motion';
import { domains } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function DomainsSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="tracks"
      kicker="Conceptual coverage"
      title="Domains and tracks"
      description="A map of areas the challenge matrix can cover — from code to runtime, from the pipeline to threat modeling. This showcase reflects the catalog’s technical ambition."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((d, i) => (
          <motion.div
            key={d}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-deep/60 px-5 py-4 font-mono text-sm text-mist/90 transition hover:border-accent/35 hover:text-mist"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: reduce ? 0.01 : 0.35, delay: reduce ? 0 : (i % 9) * 0.03 }}
            whileHover={reduce ? {} : { y: -3 }}
          >
            <span className="absolute right-3 top-3 text-[10px] text-steel opacity-0 transition group-hover:opacity-100">
              ◈
            </span>
            {d}
          </motion.div>
        ))}
      </div>
    </SectionShell>
  );
}
