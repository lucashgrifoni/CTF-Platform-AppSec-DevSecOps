export const PT = {
  // Profile
  NO_ACTIVE_PROFILE: 'Nenhum perfil activo. Use: ctf profile set "nome"',
  PROFILE_ACTIVE: (name: string, id: string) => `Perfil ativo: ${name} (${id})`,

  // Challenge lifecycle
  WORKSPACE_READY: (path: string) => `Workspace preparado: ${path}`,
  NEXT_EDIT: (path: string) => `  → Edita os ficheiros em: ${path}`,
  NEXT_VALIDATE: (id: string) => `  → Depois valida: ctf challenge validate ${id}`,
  CHALLENGE_NOT_FOUND: (id: string) => `Desafio não encontrado: ${id}`,

  // Validation
  ATTEMPTS: (n: number) => `tentativa #${n}`,
  NEXT_CREATE_BUNDLE: (id: string) => `  → Cria o bundle: ctf submission init --challenge ${id} --out ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_SUBMIT: (id: string) => `  → Submete:       ctf challenge submit ${id} --evidence ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_FIX: "  → Corrige os problemas abaixo e volta a validar",

  // Submission
  EVIDENCE_NOT_FOUND: (path: string) => `Evidence bundle não encontrado: ${path}`,
  SUBMISSION_RECORDED: "Submissão registada.",
  NEXT_LEADERBOARD: "  → Ver ranking: ctf leaderboard show",
  DRY_RUN_SCORE: (pts: number) => `[dry-run] Score calculado: ${pts} pts`,
  DRY_RUN_HINT: "  → Use sem --dry-run para submeter e gravar no leaderboard.",
  BUNDLE_INVALID: "Bundle inválido — submissão não seria aceite.",

  // Reset
  WORKSPACE_RESET: (path: string) => `Workspace reiniciado: ${path}`,
  PROGRESS_KEPT: "  → Progresso mantido (--keep-progress activo)",
  PROGRESS_RESET: "  → Progresso reiniciado",
  NEXT_VALIDATE_AFTER_RESET: (id: string) => `  → Valida com: ctf challenge validate ${id}`,

  // Legacy deprecation
  DEPRECATED: (canonical: string, version: string) => `[DEPRECATED] Este comando será removido na ${version}. Use: ${canonical}`,
} as const;
