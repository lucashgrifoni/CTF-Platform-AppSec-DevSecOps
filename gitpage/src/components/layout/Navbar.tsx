import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { navLinks } from '../../content/copy';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/10 bg-deep/70 px-4 py-3 shadow-card backdrop-blur-xl sm:px-6">
        <a
          href="#top"
          className="group flex items-center gap-2 font-mono text-sm font-semibold tracking-tight text-mist"
        >
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-accent shadow-glow-sm transition group-hover:border-accent/60"
            aria-hidden
          >
            ◈
          </span>
          <span className="hidden sm:inline">CTF Platform</span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="rounded-lg px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-slate transition hover:bg-white/5 hover:text-mist"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#cta-final"
            className="hidden rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent shadow-glow-sm transition hover:bg-accent/20 sm:inline-block"
          >
            Get started
          </a>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-mist lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0.01 : 0.2 }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/10 bg-deep/95 p-4 shadow-card backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="rounded-xl px-3 py-3 font-mono text-xs font-medium uppercase tracking-wider text-slate hover:bg-white/5 hover:text-mist"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#cta-final"
                className="mt-2 rounded-xl border border-accent/40 bg-accent/10 px-3 py-3 text-center font-mono text-xs font-semibold uppercase tracking-wider text-accent"
                onClick={() => setOpen(false)}
              >
                Get started
              </a>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
