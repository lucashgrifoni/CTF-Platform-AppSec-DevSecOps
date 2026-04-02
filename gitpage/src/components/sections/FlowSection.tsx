import { motion, useReducedMotion } from 'framer-motion';
import { flowSteps } from '../../content/copy';
import { SectionShell } from '../ui/SectionShell';

export function FlowSection() {
  const reduce = useReducedMotion();

  return (
    <SectionShell
      id="flow"
      kicker="Journey"
      title="Platform flow"
      description="From your machine to the dashboard: each step reuses the same core services — CLI and UI are adapters, not parallel silos."
    >
      <div className="relative">
        <div
          className="absolute left-[18px] top-0 hidden h-full w-px bg-gradient-to-b from-accent/50 via-slate/40 to-transparent md:block lg:left-1/2 lg:-ml-px"
          aria-hidden
        />
        <ul className="space-y-10 md:space-y-14">
          {flowSteps.map((step, i) => (
            <motion.li
              key={step.step}
              className={`relative flex flex-col gap-4 md:flex-row md:items-center ${
                i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
              }`}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: reduce ? 0.01 : 0.5 }}
            >
              <div className="flex flex-1 lg:justify-end lg:pr-12">
                <div
                  className={`glass-panel w-full max-w-md rounded-2xl p-6 shadow-card md:ml-10 lg:ml-0 ${
                    i % 2 === 0 ? 'lg:mr-auto' : 'lg:ml-auto'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-accent">{step.step}</span>
                  <h3 className="mt-2 text-xl font-semibold text-mist">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{step.body}</p>
                </div>
              </div>
              <div
                className="absolute left-0 top-6 hidden h-3 w-3 -translate-x-[5px] rounded-full border-2 border-deep bg-accent shadow-glow-sm md:block lg:left-1/2 lg:-translate-x-1/2"
                aria-hidden
              />
              <div className="hidden flex-1 lg:block" aria-hidden />
            </motion.li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
