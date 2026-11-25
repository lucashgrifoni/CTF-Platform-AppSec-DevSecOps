import { motion, useReducedMotion } from 'framer-motion';

export function GridBackdrop() {
  const reduce = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-deep" />
      <div className="absolute inset-0 bg-mesh-gradient opacity-90" />
      <div className="absolute inset-0 bg-radial-glow" />
      <motion.div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(rgb(var(--color-border-subtle-rgb) / 0.35) 1px, transparent 1px),
            linear-gradient(90deg, rgb(var(--color-border-subtle-rgb) / 0.35) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
        animate={
          reduce
            ? {}
            : {
                backgroundPosition: ['0px 0px', '48px 48px'],
              }
        }
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      />
      <div className="absolute -left-1/4 top-1/4 h-[520px] w-[520px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="absolute -right-1/4 bottom-0 h-[420px] w-[420px] rounded-full bg-slate/20 blur-[100px]" />
    </div>
  );
}
