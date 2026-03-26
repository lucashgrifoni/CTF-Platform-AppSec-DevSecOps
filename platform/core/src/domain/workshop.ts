/**
 * Regras puras do fluxo de workshop (sem IO).
 * Mantém alinhamento com o campo workshopStep em contracts, sem acoplar o domínio ao zod.
 */
export const WORKSHOP_STEPS = ["plan", "workspace", "validate", "submit"] as const;

export type WorkshopStep = (typeof WORKSHOP_STEPS)[number];

export function isValidWorkshopStep(value: string): value is WorkshopStep {
  return (WORKSHOP_STEPS as readonly string[]).includes(value);
}
