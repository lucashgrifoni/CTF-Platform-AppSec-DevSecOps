import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { ChallengeManifestInputSchema, ProjectManifestSchema } from "./challenge-metadata";

export const MasterChallengeMatrixSchema = z.object({
  schemaVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  version: z.number().int().min(1),
  generatedAt: z.string().min(1).optional(),
  projects: z.array(ProjectManifestSchema),
  challenges: z.array(ChallengeManifestInputSchema),
});

export type MasterChallengeMatrix = z.infer<typeof MasterChallengeMatrixSchema>;
export type MasterChallengeMatrixParsed = MasterChallengeMatrix;

export function parseMasterChallengeMatrix(raw: unknown): MasterChallengeMatrixParsed {
  return MasterChallengeMatrixSchema.parse(raw);
}
