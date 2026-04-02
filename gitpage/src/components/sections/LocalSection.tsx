import { motion, useReducedMotion } from 'framer-motion';
import { Laptop, MonitorDot, Terminal } from 'lucide-react';
import { localHighlights } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

const icons = [MonitorDot, Laptop, Terminal, Laptop];

export function LocalSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="local"
      kicker="Local-first"
      title="On your machine"
      description="No mandatory remote mock: the participant keeps control of the workspace, with documented paths for supported operating systems."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-accent/10 via-deep to-deep p-8 shadow-card"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: reduce ? 0.01 : 0.5 }}
        >
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
          <h3 className="text-xl font-semibold text-mist">Explicitly local execution</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate">
            Labs and validators run in the context of the repository and lab targets — you see logs,
            artifacts, and failures like an internal pipeline, without production-grade credentials.
          </p>
          <ul className="mt-8 space-y-4">
            {localHighlights.map((h, i) => {
              const Icon = icons[i] ?? Laptop;
              return (
                <li key={h.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-mono text-sm font-semibold text-mist">{h.title}</p>
                    <p className="mt-1 text-sm text-slate">{h.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </motion.div>

        <motion.div
          className="glass-panel flex flex-col justify-center rounded-3xl p-8 shadow-card"
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: reduce ? 0.01 : 0.5 }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Surfaces</p>
          <h3 className="mt-2 text-xl font-semibold text-mist">CLI and visual UI</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate">
            The CLI stays ideal for automation, workshop scripts, and developer workflow integration.
            The localhost UI offers readable panels for progress, submission, and catalog exploration
            — both talk to the same application layer.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {['Matrix & catalog', 'Doctor & health', 'Leaderboard', 'Workshop'].map((label) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-center font-mono text-[11px] text-slate"
              >
                {label}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </SectionShell>
  );
}
