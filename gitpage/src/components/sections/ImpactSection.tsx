import { motion, useReducedMotion } from 'framer-motion';
import { impactCards } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function ImpactSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="impact"
      kicker="Who benefits"
      title="Impact and benefits"
      description="From learning to platform teams: the same foundation supports deep study, scaled enablement, and credible technical storytelling."
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {impactCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.article
              key={card.title}
              className="glass-panel group relative overflow-hidden rounded-2xl p-8 shadow-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: reduce ? 0.01 : 0.45, delay: reduce ? 0 : i * 0.06 }}
              whileHover={reduce ? {} : { y: -4 }}
            >
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/5 blur-2xl transition group-hover:bg-accent/10" />
              <Icon className="relative h-8 w-8 text-accent" aria-hidden />
              <h3 className="relative mt-4 text-lg font-semibold text-mist">{card.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-slate">{card.body}</p>
            </motion.article>
          );
        })}
      </div>
    </SectionShell>
  );
}
