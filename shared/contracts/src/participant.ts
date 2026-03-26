import { z } from "zod";

export const ProfileSchema = z.object({
  profileId: z.string().min(1).max(96),
  displayName: z.string().min(1).max(96),
  updatedAt: z.string().min(1),
});

export type Profile = z.infer<typeof ProfileSchema>;
