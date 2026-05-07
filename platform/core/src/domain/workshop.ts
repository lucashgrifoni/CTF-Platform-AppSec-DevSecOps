/**
 * Pure workshop-flow rules (no IO).
 * Stays aligned with the workshopStep field in contracts, without coupling the domain to zod.
 */
export const WORKSHOP_STEPS = ["plan", "workspace", "validate", "submit"] as const;

export type WorkshopStep = (typeof WORKSHOP_STEPS)[number];

export function isValidWorkshopStep(value: string): value is WorkshopStep {
  return (WORKSHOP_STEPS as readonly string[]).includes(value);
}
