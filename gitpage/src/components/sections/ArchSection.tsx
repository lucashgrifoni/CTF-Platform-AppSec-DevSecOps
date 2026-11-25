import { motion, useReducedMotion } from 'framer-motion';
import { architectureNodes } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function ArchSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="architecture"
      kicker="Systems view"
      title="Architecture at a glance"
      description="Participant, lab, validation, scoring, and dashboards form a closed loop — workshop taps the same engine without forking business logic."
    >
      <motion.div
        className="glass-panel relative overflow-hidden rounded-3xl p-6 shadow-card sm:p-10"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: reduce ? 0.01 : 0.55 }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--color-accent-solid-rgb)/0.06),transparent_65%)]" />

        <div className="relative flex flex-col gap-8">
          <motion.div
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-40px' }}
            variants={{
              hidden: {},
              show: {
                transition: { staggerChildren: reduce ? 0 : 0.06 },
              },
            }}
          >
            {architectureNodes.map((node) => (
              <motion.div
                key={node.id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={{ duration: reduce ? 0.01 : 0.4 }}
                className="group w-[140px] sm:w-[150px]"
              >
                <div className="rounded-2xl border border-white/15 bg-deep/85 p-4 text-center shadow-glow-sm backdrop-blur-md transition duration-300 group-hover:border-accent/35 group-hover:shadow-glow-sm">
                  <p className="font-mono text-[9px] font-semibold uppercase leading-tight tracking-wider text-accent">
                    {node.label}
                  </p>
                  <p className="mt-2 text-[10px] leading-snug text-slate">{node.sub}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-steel"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: reduce ? 0 : 0.3 }}
          >
            CLI ↔ UI · same contract · local state
          </motion.p>
        </div>
      </motion.div>
    </SectionShell>
  );
}
