export const EN = {
  // Profile
  NO_ACTIVE_PROFILE: 'No active profile. Run: ctf profile set "Your Name"',
  PROFILE_ACTIVE: (name: string, id: string) => `Active profile: ${name} (${id})`,

  // Challenge lifecycle
  WORKSPACE_READY: (path: string) => `Workspace ready: ${path}`,
  NEXT_EDIT: (path: string) => `  → Edit files in: ${path}`,
  NEXT_VALIDATE: (id: string) => `  → Then validate: ctf challenge validate ${id}`,
  CHALLENGE_NOT_FOUND: (id: string) => `Challenge not found: ${id}`,

  // Validation
  ATTEMPTS: (n: number) => `attempt #${n}`,
  NEXT_CREATE_BUNDLE: (id: string) => `  → Create bundle: ctf submission init --challenge ${id} --out ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_SUBMIT: (id: string) => `  → Submit:         ctf challenge submit ${id} --evidence ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_FIX: "  → Fix the issues below and validate again",

  // Submission
  EVIDENCE_NOT_FOUND: (path: string) => `Evidence bundle not found: ${path}`,
  SUBMISSION_RECORDED: "Submission recorded.",
  NEXT_LEADERBOARD: "  → View ranking: ctf leaderboard show",
  DRY_RUN_SCORE: (pts: number) => `[dry-run] Score calculated: ${pts} pts`,
  DRY_RUN_HINT: "  → Run without --dry-run to submit and record to leaderboard.",
  BUNDLE_INVALID: "Invalid bundle — submission would not be accepted.",

  // Reset
  WORKSPACE_RESET: (path: string) => `Workspace reset: ${path}`,
  PROGRESS_KEPT: "  → Progress kept (--keep-progress active)",
  PROGRESS_RESET: "  → Progress reset",
  NEXT_VALIDATE_AFTER_RESET: (id: string) => `  → Validate with: ctf challenge validate ${id}`,

  // Legacy deprecation
  DEPRECATED: (canonical: string, version: string) => `[DEPRECATED] This command will be removed in ${version}. Use: ${canonical}`,
} as const;
