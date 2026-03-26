import { z } from "zod";

/**
 * ID estruturado: segmentos kebab-case, começa com letra, sem consecutivos.
 * Forma: prefixo-[segmentos]-… (mín. um hífen), 5–64 caracteres.
 * Ex.: `fix-path-traversal-01`, `proj-foo-bar-02`
 */
export const ChallengeIdSchema = z
  .string()
  .min(5)
  .max(64)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/);

export const ProjectIdSchema = z
  .string()
  .min(2)
  .max(48)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);

export type ChallengeId = z.infer<typeof ChallengeIdSchema>;
export type ProjectId = z.infer<typeof ProjectIdSchema>;
