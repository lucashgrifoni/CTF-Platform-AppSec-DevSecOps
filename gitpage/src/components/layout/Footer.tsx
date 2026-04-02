import { repoUrl, docsHint } from '../../content/copy';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/20 px-4 py-12 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            CTF Platform
          </p>
          <p className="mt-2 max-w-md text-sm text-slate">
            AppSec & DevSecOps — local labs, automated validation, track-based growth.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-slate sm:items-end">
          <a
            href={repoUrl}
            className="font-mono text-mist underline-offset-4 hover:text-accent hover:underline"
            target="_blank"
            rel="noreferrer noopener"
          >
            Repository
          </a>
          <p className="max-w-xs text-right text-xs text-steel">{docsHint}</p>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl text-center font-mono text-[11px] text-steel">
        © {new Date().getFullYear()} CTF Platform — AppSec & DevSecOps. Static showcase for GitHub
        Pages.
      </p>
    </footer>
  );
}
