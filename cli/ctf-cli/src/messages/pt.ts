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

  // Catalog
  CATALOG_HEADER: (projects: number, challenges: number) => `Projetos: ${projects} | Desafios: ${challenges}`,
  CATALOG_ID_NOT_FOUND: (id: string) => `ID não encontrado no catálogo: ${id}`,
  CATALOG_PROJECT_LABEL: "Projecto",
  CATALOG_CHALLENGE_LABEL: "Desafio",
  CATALOG_TAGS_NONE: "(nenhuma)",

  // Progress
  PROGRESS_NONE: "Sem registos de progresso.",
  PROGRESS_ROW: (id: string, step: string, attempts: number, last: string) =>
    `${id}: passo=${step} tentativas=${attempts} última=${last}`,
  PROGRESS_NO_VALIDATION: "(sem validação)",

  // Workshop
  WORKSHOP_INIT_OK: (path: string) => `Workshop iniciado. Workspace: ${path}`,
  WORKSHOP_NO_SESSIONS: "Sem sessões de workshop registadas.",
  WORKSHOP_NO_PROGRESS_FOR: (id: string) => `Sem progresso para ${id}.`,
  WORKSHOP_SESSION_ROW: (id: string, step: string, attempts: number) =>
    `${id}: passo=${step} tentativas=${attempts}`,
  WORKSHOP_TRACK_HEADER: (count: number, active: string) => `Tracks: ${count} | activo=${active}`,
  WORKSHOP_TRACK_NONE: "(nenhum)",
  WORKSHOP_TRACK_CREATED: "Track criado:",
  WORKSHOP_TRACK_ACTIVE: "Track activo:",
  WORKSHOP_PROJECT_STARTED: (id: string) => `Workshop iniciado para projecto: ${id}`,
  WORKSHOP_CHECKPOINT: (pos: number, total: number, id: string) => `Checkpoint ${pos}/${total}: ${id}`,
  WORKSHOP_NEXT_HINT: (id: string) => `  → Use "ctf challenge start ${id}" para preparar o workspace.`,
  WORKSHOP_PROJECT_DONE: (n: number) => `Projecto concluído: todos os ${n} checkpoints completados!`,
  WORKSHOP_NO_ACTIVE_SESSION: "Sem sessão de workshop activa. Use: ctf workshop start <projectId>",
  WORKSHOP_MULTI_ACTIVE: (ids: string) => `Múltiplas sessões activas (${ids}). Especifique projectId.`,
  WORKSHOP_NO_PROJECT_SESSION: (id: string) =>
    `Sem sessão activa para ${id}. Use "ctf workshop start ${id}" para iniciar.`,
  WORKSHOP_PROJECT_STATUS_LINE: (
    projectId: string,
    pos: number,
    total: number,
    completed: boolean,
    current: string,
  ) =>
    `Projecto: ${projectId} | ${pos}/${total} | ${completed ? "concluído" : `actual: ${current}`}`,
  WORKSHOP_PROJECT_LIST_EMPTY: "Sem sessões de projecto. Use: ctf workshop start <projectId>",
  WORKSHOP_EXPORT_OK: "Export escrito em:",
  WORKSHOP_COHORT_HEADER: (track: string, n: number) => `Track: ${track} | desafios: ${n}`,
} as const;
