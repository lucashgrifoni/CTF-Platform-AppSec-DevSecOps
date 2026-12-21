import { z } from "zod";
import { CONTRACT_SCHEMA_VERSION } from "./constants";
import { BadgeIdSchema } from "./progression";

/**
 * Player activity: a timeline of what the player did, newest first.
 *
 * Like progression, it is derived only from data the platform already stores: when a
 * mission was started, its latest validation, a Hunt + Fix or operation flag capture,
 * the best passing submission per challenge, and badge unlock times. A mission that was
 * validated several times shows only its latest validation, because only that one is kept.
 */
export const ActivityEventSchema = z.object({
  type: z.enum(["started", "validated", "flag", "cleared", "badge"]),
  /** ISO timestamp of the event. */
  at: z.string().min(1),
  challengeId: z.string().min(1).max(120).optional(),
  title: z.string().min(1).max(200).optional(),
  /** For "validated": whether the latest validation passed. */
  passed: z.boolean().optional(),
  /** For "cleared": the best points of the passing submission. */
  points: z.number().optional(),
  badgeId: BadgeIdSchema.optional(),
  badgeName: z.string().min(1).max(48).optional(),
});

export const PlayerActivitySchema = z.object({
  contractVersion: z.literal(CONTRACT_SCHEMA_VERSION),
  profileId: z.string().min(1).max(96),
  events: z.array(ActivityEventSchema),
});

export type ActivityEvent = z.infer<typeof ActivityEventSchema>;
export type PlayerActivity = z.infer<typeof PlayerActivitySchema>;
