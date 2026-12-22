export const EN = {
  // Profile
  NO_ACTIVE_PROFILE: 'No active profile. Run: ctf profile set "Your Name"',
  PROFILE_ACTIVE: (name: string, id: string) => `Active profile: ${name} (${id})`,
  PROFILE_NAME: (name: string, id: string) => `Profile: ${name} (${id})`,
  PROFILE_LEVEL: (level: number, title: string) => `Level ${level} · ${title}`,
  PROFILE_XP: (xp: number, toNext: number, nextTitle: string) => `XP: ${xp} | ${toNext} XP to ${nextTitle}`,
  PROFILE_XP_MAX: (xp: number) => `XP: ${xp} | top level reached`,
  PROFILE_MISSIONS: (cleared: number, total: number) => `Missions cleared: ${cleared}/${total}`,
  PROFILE_BADGES: (unlocked: number, locked: number) => `Badges: ${unlocked} unlocked, ${locked} locked`,

  // Report
  REPORT_WRITTEN: (path: string) => `Report written: ${path}`,
  REPORT_HINT: "Open it in a browser; to save as PDF, print it (Ctrl+P) and choose Save as PDF.",

  // Challenge lifecycle
  WORKSPACE_READY: (path: string) => `Workspace ready: ${path}`,
  WORKSPACE_KEPT: (id: string) =>
    `  → Already started: your existing files and progress were kept. To start over from the starter: ctf challenge reset ${id}`,
  NEXT_EDIT: (path: string) => `  → Edit files in: ${path}`,
  NEXT_VALIDATE: (id: string) => `  → Then validate: ctf challenge validate ${id}`,
  CHALLENGE_NOT_FOUND: (id: string) => `Challenge not found: ${id}`,

  OPERATION_STAGES_REQUIRED: "Record every operation stage before submitting the flag.",
  EXPERT_LOCKED: (n: number) => `Expert challenges require three distinct advanced passes. This profile has ${n}/3.`,
  OPERATION_STAGE_OPTION: "Stage number for an operation",
  OPERATION_PROGRESS_HELP: "Show stage status and run counts",
  OPERATION_STAGE_HELP: "Run one stage of an operation against its original lab",
  OPERATION_PREVIOUS_MISSING: (previous: number) => `Solve stage ${previous} first.`,
  OPERATION_STAGE_SOLVED: (stage: number, receipt: string) => `Stage ${stage} solved. Receipt: ${receipt}`,
  OPERATION_STAGE_NOT_SOLVED: "Not solved yet.",
  OPERATION_STAGE_INVALID: () => "Choose a stage listed in the operation.",
  OPERATION_WRITEUP_LOCKED: () => "Complete every stage, capture the flag and pass validation to read the write-up.",
  OPERATION_REQUIRED: (id: string) => `${id} is not an operation.`,
  OPERATION_NOT_STARTED: (id: string) => `Start the operation first: ctf challenge start ${id}`,
  OPERATION_STAGE_STATUS: (solved: boolean, runs: number) => `${solved ? "solved" : "not solved"} | runs: ${runs}`,
  MISSION_ONLY: (id: string) => `${id} is a concept. Choose a mission to use hints and write-ups.`,
  HINT_NUMBER_INVALID: () => "Choose a hint number from 1 to 3.",
  HINT_MISSING: (id: string, n: number) => `Hint ${n} is missing from mission ${id}.`,
  WRITEUP_LOCKED: (id: string) =>
    `Pass validation with your active profile first (Hunt missions also need the captured flag): ctf challenge validate ${id}`,
  WRITEUP_MISSING: (id: string) => `The write-up is missing from mission ${id}.`,

  // Hunt step
  HUNT_INPUT_NOT_FOUND: (file: string) => `Input file not found: ${file}`,
  HUNT_NOT_STARTED: (id: string) => `Start the mission first: ctf challenge start ${id}`,
  HUNT_INPUT_TOO_LARGE: () => "The input file is larger than 8 KB.",
  HUNT_INPUT_HAS_TOKEN: () => "The input already contains a flag. Send the request itself, not the flag.",
  HUNT_TIMEOUT: () => "The mission module did not answer within 3 seconds.",
  HUNT_HARNESS_ERROR: () => "The mission module could not handle that input. Check its format in the briefing.",
  FLAG_CAPTURED: (id: string) => `Flag captured. Now fix the code and run: ctf challenge validate ${id}`,
  FLAG_MISS: () => "That is not the flag for this mission and profile.",
  FLAG_INPUT_REQUIRED: (id: string) => `Run the hunt step first so the request that found the flag is recorded: ctf challenge hunt ${id} --input <file>`,

  // Validation
  ATTEMPTS: (n: number) => `attempt #${n}`,
  NEXT_CREATE_BUNDLE: (id: string) => `  → Create bundle: ctf submission init --challenge ${id} --out ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_SUBMIT: (id: string) => `  → Submit:         ctf challenge submit ${id} --evidence ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_FIX: "  → Fix the issues below and validate again",

  // Submission
  EVIDENCE_NOT_FOUND: (path: string) => `Evidence bundle not found: ${path}`,
  SUBMISSION_RECORDED: "Submission recorded.",
  SUBMISSION_NOT_CLEARED: (id: string) =>
    `  → The last validation failed, so this submission does not count. Fix the code, run ctf challenge validate ${id} until it passes, then create a new bundle.`,
  NEXT_LEADERBOARD: "  → View ranking: ctf leaderboard show",
  SUBMIT_PROGRESSION: (level: number, title: string, xp: number) => `Level ${level} ${title} | XP ${xp}`,
  SUBMIT_LEVEL_UP: "LEVEL UP",
  SUBMIT_NEW_BADGE: (name: string) => `New badge: ${name}`,
  DRY_RUN_SCORE: (pts: number) => `[dry-run] Score calculated: ${pts} pts`,
  DRY_RUN_HINT: "  → Run without --dry-run to submit and record to leaderboard.",
  BUNDLE_INVALID: "Invalid bundle — submission would not be accepted.",

  // Reset
  WORKSPACE_RESET: (path: string) => `Workspace reset: ${path}`,
  PROGRESS_KEPT: "  → Progress kept (--keep-progress active)",
  PROGRESS_RESET: "  → Progress reset",
  NEXT_VALIDATE_AFTER_RESET: (id: string) => `  → Validate with: ctf challenge validate ${id}`,

  // Legacy deprecation
  DEPRECATED: (canonical: string) => `[DEPRECATED] This command will be removed in a future major version. Use: ${canonical}`,

  // Catalog
  CATALOG_HEADER: (projects: number, challenges: number) => `Projects: ${projects} | Challenges: ${challenges}`,
  CATALOG_ID_NOT_FOUND: (id: string) => `ID not found in catalog: ${id}`,
  CATALOG_PROJECT_LABEL: "Project",
  CATALOG_CHALLENGE_LABEL: "Challenge",
  CATALOG_TAGS_NONE: "(none)",

  // Progress
  PROGRESS_NONE: "No progress records.",
  PROGRESS_ROW: (id: string, step: string, attempts: number, last: string) =>
    `${id}: step=${step} attempts=${attempts} last=${last}`,
  PROGRESS_NO_VALIDATION: "(not validated)",

  // Workshop
  WORKSHOP_INIT_OK: (path: string) => `Workshop started. Workspace: ${path}`,
  WORKSHOP_NO_SESSIONS: "No workshop sessions recorded.",
  WORKSHOP_NO_PROGRESS_FOR: (id: string) => `No progress for ${id}.`,
  WORKSHOP_SESSION_ROW: (id: string, step: string, attempts: number) =>
    `${id}: step=${step} attempts=${attempts}`,
  WORKSHOP_TRACK_HEADER: (count: number, active: string) => `Tracks: ${count} | active=${active}`,
  WORKSHOP_TRACK_NONE: "(none)",
  WORKSHOP_TRACK_CREATED: "Track created:",
  WORKSHOP_TRACK_ACTIVE: "Active track:",
  WORKSHOP_PROJECT_STARTED: (id: string) => `Workshop started for project: ${id}`,
  WORKSHOP_CHECKPOINT: (pos: number, total: number, id: string) => `Checkpoint ${pos}/${total}: ${id}`,
  WORKSHOP_NEXT_HINT: (id: string) => `  → Use "ctf challenge start ${id}" to prepare the workspace.`,
  WORKSHOP_PROJECT_DONE: (n: number) => `Project completed: all ${n} checkpoints done!`,
  WORKSHOP_NO_ACTIVE_SESSION: "No active workshop session. Use: ctf workshop start <projectId>",
  WORKSHOP_MULTI_ACTIVE: (ids: string) => `Multiple active sessions (${ids}). Specify projectId.`,
  WORKSHOP_NO_PROJECT_SESSION: (id: string) =>
    `No active session for ${id}. Use "ctf workshop start ${id}" to start.`,
  WORKSHOP_PROJECT_STATUS_LINE: (
    projectId: string,
    pos: number,
    total: number,
    completed: boolean,
    current: string,
  ) =>
    `Project: ${projectId} | ${pos}/${total} | ${completed ? "completed" : `current: ${current}`}`,
  WORKSHOP_PROJECT_LIST_EMPTY: "No project sessions. Use: ctf workshop start <projectId>",
  WORKSHOP_EXPORT_OK: "Export written to:",
  WORKSHOP_COHORT_HEADER: (track: string, n: number) => `Track: ${track} | challenges: ${n}`,
} as const;
