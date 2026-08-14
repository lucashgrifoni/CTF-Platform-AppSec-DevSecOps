import { motion, useReducedMotion } from 'framer-motion';
import { features } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function FeaturesSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="capabilities"
      kicker="Engineering surface"
      title="Capabilities that back the training"
      description="Everything below reflects architectural choices: shared contracts, layered validation, and local-first UX — not cosmetic features."
    >
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={f.title}
              className="group relative"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: reduce ? 0.01 : 0.45, delay: reduce ? 0 : (i % 6) * 0.04 }}
            >
              <div
                className="glass-panel relative h-full overflow-hidden rounded-2xl p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-accent/25 hover:shadow-glow-sm"
                style={{ transformStyle: 'preserve-3d' }}
                onMouseMove={(e) => {
                  const el = e.currentTarget;
                  const r = el.getBoundingClientRect();
                  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                  el.style.setProperty('--my', `${e.clientY - r.top}px`);
                }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgb(var(--color-accent-solid-rgb) / 0.12), transparent 45%)',
                  }}
                />
                <div className="mb-4 inline-flex rounded-xl border border-accent/30 bg-accent/10 p-3 text-accent shadow-glow-sm transition group-hover:scale-105 group-hover:rotate-3">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="text-lg font-semibold text-mist">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">{f.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </SectionShell>
  );
}
