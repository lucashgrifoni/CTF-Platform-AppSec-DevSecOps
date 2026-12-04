import { EN } from "./en.js";
import { PT } from "./pt.js";

/**
 * Resolves the interface language from `CTF_LANG` alone.
 *
 * This deliberately ignores the ambient `LANG`/`LC_ALL`. README.md, QUICKSTART.md and
 * the guides all promise an unconditional English default, and the CLI's output is a
 * declared public contract (exit codes plus `--json` documents). Sniffing the system
 * locale made that contract machine-dependent: on a `LANG=pt_BR.UTF-8` host the CLI
 * answered in Portuguese to a user who had asked for nothing, and the smoke suite
 * passed or failed according to the developer's locale rather than the code.
 */
export function resolveLang(env: NodeJS.ProcessEnv = process.env): string {
  const explicit = env.CTF_LANG?.trim();
  if (explicit) return explicit.toLowerCase().slice(0, 2);
  return "en";
}

export const msg: typeof EN = resolveLang() === "pt" ? (PT as unknown as typeof EN) : EN;
