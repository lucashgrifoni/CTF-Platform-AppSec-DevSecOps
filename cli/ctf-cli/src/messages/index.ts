import { EN } from "./en.js";
import { PT } from "./pt.js";

function resolveLang(): string {
  const explicit = process.env.CTF_LANG;
  if (explicit) return explicit.toLowerCase().slice(0, 2);
  const systemLang = process.env.LANG?.split("_")[0]?.toLowerCase();
  if (systemLang) return systemLang;
  return "en";
}

export const msg: typeof EN = resolveLang() === "pt" ? (PT as unknown as typeof EN) : EN;
