import { z } from "zod";

/**
 * Structured ID: kebab-case segments, starts with a letter, no consecutive separators.
 * Form: prefix-[segments]-... (min. one hyphen), 5-64 characters.
 * E.g. `fix-path-traversal-01`, `proj-foo-bar-02`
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
