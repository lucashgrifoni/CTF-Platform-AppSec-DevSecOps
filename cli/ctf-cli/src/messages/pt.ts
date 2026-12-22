/**
 * European Portuguese locale (`CTF_LANG=pt`).
 *
 * Post-1990 orthography: "ativo", "projeto", "registada", "aceite".
 * Keep every key in sync with `en.ts` — `messages/locale.test.ts` fails the
 * build if a key is missing, and if this file ever becomes a copy of `en.ts`
 * again (which is how the locale silently stopped translating anything).
 */
export const PT = {
  // Profile
  NO_ACTIVE_PROFILE: 'Nenhum perfil ativo. Execute: ctf profile set "O Seu Nome"',
  PROFILE_ACTIVE: (name: string, id: string) => `Perfil ativo: ${name} (${id})`,
  PROFILE_NAME: (name: string, id: string) => `Perfil: ${name} (${id})`,
  PROFILE_LEVEL: (level: number, title: string) => `Nível ${level} · ${title}`,
  PROFILE_XP: (xp: number, toNext: number, nextTitle: string) => `XP: ${xp} | faltam ${toNext} XP para ${nextTitle}`,
  PROFILE_XP_MAX: (xp: number) => `XP: ${xp} | nível máximo atingido`,
  PROFILE_MISSIONS: (cleared: number, total: number) => `Missões concluídas: ${cleared}/${total}`,
  PROFILE_BADGES: (unlocked: number, locked: number) => `Insígnias: ${unlocked} desbloqueadas, ${locked} bloqueadas`,

  // Relatório
  REPORT_WRITTEN: (path: string) => `Relatório gravado: ${path}`,
  REPORT_HINT: "Abra-o num navegador; para guardar em PDF, imprima-o (Ctrl+P) e escolha Guardar como PDF.",

  // Challenge lifecycle
  WORKSPACE_READY: (path: string) => `Área de trabalho pronta: ${path}`,
  WORKSPACE_KEPT: (id: string) =>
    `  → Já iniciado: os seus ficheiros e o progresso foram preservados. Para recomeçar do zero: ctf challenge reset ${id}`,
  NEXT_EDIT: (path: string) => `  → Edite os ficheiros em: ${path}`,
  NEXT_VALIDATE: (id: string) => `  → Depois valide: ctf challenge validate ${id}`,
  CHALLENGE_NOT_FOUND: (id: string) => `Desafio não encontrado: ${id}`,

  OPERATION_STAGES_REQUIRED: "Registre todas as etapas da operação antes de enviar a flag.",
  EXPERT_LOCKED: (n: number) => `O nível expert exige aprovação em três desafios avançados distintos. Este perfil tem ${n}/3.`,
  OPERATION_STAGE_OPTION: "Número da etapa da operação",
  OPERATION_PROGRESS_HELP: "Mostrar o estado e as tentativas de cada etapa",
  OPERATION_STAGE_HELP: "Executar uma etapa da operação contra o laboratório original",
  OPERATION_PREVIOUS_MISSING: (previous: number) => `Resolva primeiro a etapa ${previous}.`,
  OPERATION_STAGE_SOLVED: (stage: number, receipt: string) => `Etapa ${stage} resolvida. Recibo: ${receipt}`,
  OPERATION_STAGE_NOT_SOLVED: "Ainda não resolvida.",
  OPERATION_STAGE_INVALID: () => "Escolha uma etapa listada na operação.",
  OPERATION_WRITEUP_LOCKED: () => "Conclua todas as etapas, capture a flag e passe na validação para ler a explicação.",
  OPERATION_REQUIRED: (id: string) => `${id} não é uma operação.`,
  OPERATION_NOT_STARTED: (id: string) => `Inicie a operação: ctf challenge start ${id}`,
  OPERATION_STAGE_STATUS: (solved: boolean, runs: number) => `${solved ? "resolvida" : "pendente"} | tentativas: ${runs}`,
  MISSION_ONLY: (id: string) => `${id} é um conceito. Escolha uma missão para consultar pistas e explicações.`,
  HINT_NUMBER_INVALID: () => "Escolha uma pista de 1 a 3.",
  HINT_MISSING: (id: string, n: number) => `A missão ${id} não inclui a pista ${n}.`,
  WRITEUP_LOCKED: (id: string) =>
    `Primeiro, passe na validação com o perfil ativo (nas missões Hunt, capture também a flag): ctf challenge validate ${id}`,
  WRITEUP_MISSING: (id: string) => `A missão ${id} não inclui a explicação.`,

  // Hunt step
  HUNT_INPUT_NOT_FOUND: (file: string) => `Ficheiro de entrada não encontrado: ${file}`,
  HUNT_NOT_STARTED: (id: string) => `Inicie primeiro a missão: ctf challenge start ${id}`,
  HUNT_INPUT_TOO_LARGE: () => "O ficheiro de entrada tem mais de 8 KB.",
  HUNT_INPUT_HAS_TOKEN: () => "A entrada já contém uma flag. Envie o pedido, não a flag.",
  HUNT_TIMEOUT: () => "O módulo da missão não respondeu em 3 segundos.",
  HUNT_HARNESS_ERROR: () => "O módulo da missão não conseguiu tratar essa entrada. Confira o formato no briefing.",
  FLAG_CAPTURED: (id: string) => `Flag capturada. Agora corrija o código e execute: ctf challenge validate ${id}`,
  FLAG_MISS: () => "Essa não é a flag desta missão para este perfil.",
  FLAG_INPUT_REQUIRED: (id: string) => `Execute primeiro a etapa de caça, para registar o pedido que encontrou a flag: ctf challenge hunt ${id} --input <ficheiro>`,

  // Validation
  ATTEMPTS: (n: number) => `tentativa n.º ${n}`,
  NEXT_CREATE_BUNDLE: (id: string) =>
    `  → Criar pacote: ctf submission init --challenge ${id} --out ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_SUBMIT: (id: string) =>
    `  → Submeter:     ctf challenge submit ${id} --evidence ~/.appsec-ctf/bundles/${id}.json`,
  NEXT_FIX: "  → Corrija os problemas abaixo e valide novamente",

  // Submission
  EVIDENCE_NOT_FOUND: (path: string) => `Pacote de evidências não encontrado: ${path}`,
  SUBMISSION_RECORDED: "Submissão registada.",
  SUBMISSION_NOT_CLEARED: (id: string) =>
    `  → A última validação falhou, por isso esta submissão não conta. Corrija o código, execute ctf challenge validate ${id} até passar e crie um novo pacote.`,
  NEXT_LEADERBOARD: "  → Ver classificação: ctf leaderboard show",
  SUBMIT_PROGRESSION: (level: number, title: string, xp: number) => `Nível ${level} ${title} | XP ${xp}`,
  SUBMIT_LEVEL_UP: "SUBIU DE NÍVEL",
  SUBMIT_NEW_BADGE: (name: string) => `Nova insígnia: ${name}`,
  DRY_RUN_SCORE: (pts: number) => `[dry-run] Pontuação calculada: ${pts} pts`,
  DRY_RUN_HINT: "  → Execute sem --dry-run para submeter e registar na classificação.",
  BUNDLE_INVALID: "Pacote inválido — a submissão não seria aceite.",

  // Reset
  WORKSPACE_RESET: (path: string) => `Área de trabalho reposta: ${path}`,
  PROGRESS_KEPT: "  → Progresso mantido (--keep-progress ativo)",
  PROGRESS_RESET: "  → Progresso reposto",
  NEXT_VALIDATE_AFTER_RESET: (id: string) => `  → Valide com: ctf challenge validate ${id}`,

  // Legacy deprecation
  DEPRECATED: (canonical: string) =>
    `[OBSOLETO] Este comando será removido numa versão principal futura. Utilize: ${canonical}`,

  // Catalog
  CATALOG_HEADER: (projects: number, challenges: number) => `Projetos: ${projects} | Desafios: ${challenges}`,
  CATALOG_ID_NOT_FOUND: (id: string) => `ID não encontrado no catálogo: ${id}`,
  CATALOG_PROJECT_LABEL: "Projeto",
  CATALOG_CHALLENGE_LABEL: "Desafio",
  CATALOG_TAGS_NONE: "(nenhuma)",

  // Progress
  PROGRESS_NONE: "Sem registos de progresso.",
  PROGRESS_ROW: (id: string, step: string, attempts: number, last: string) =>
    `${id}: etapa=${step} tentativas=${attempts} última=${last}`,
  PROGRESS_NO_VALIDATION: "(não validado)",

  // Workshop
  WORKSHOP_INIT_OK: (path: string) => `Workshop iniciado. Área de trabalho: ${path}`,
  WORKSHOP_NO_SESSIONS: "Sem sessões de workshop registadas.",
  WORKSHOP_NO_PROGRESS_FOR: (id: string) => `Sem progresso para ${id}.`,
  WORKSHOP_SESSION_ROW: (id: string, step: string, attempts: number) =>
    `${id}: etapa=${step} tentativas=${attempts}`,
  WORKSHOP_TRACK_HEADER: (count: number, active: string) => `Percursos: ${count} | ativo=${active}`,
  WORKSHOP_TRACK_NONE: "(nenhum)",
  WORKSHOP_TRACK_CREATED: "Percurso criado:",
  WORKSHOP_TRACK_ACTIVE: "Percurso ativo:",
  WORKSHOP_PROJECT_STARTED: (id: string) => `Workshop iniciado para o projeto: ${id}`,
  WORKSHOP_CHECKPOINT: (pos: number, total: number, id: string) => `Ponto de controlo ${pos}/${total}: ${id}`,
  WORKSHOP_NEXT_HINT: (id: string) => `  → Utilize "ctf challenge start ${id}" para preparar a área de trabalho.`,
  WORKSHOP_PROJECT_DONE: (n: number) => `Projeto concluído: os ${n} pontos de controlo estão terminados!`,
  WORKSHOP_NO_ACTIVE_SESSION: "Sem sessão de workshop ativa. Utilize: ctf workshop start <projectId>",
  WORKSHOP_MULTI_ACTIVE: (ids: string) => `Várias sessões ativas (${ids}). Indique o projectId.`,
  WORKSHOP_NO_PROJECT_SESSION: (id: string) =>
    `Sem sessão ativa para ${id}. Utilize "ctf workshop start ${id}" para iniciar.`,
  WORKSHOP_PROJECT_STATUS_LINE: (
    projectId: string,
    pos: number,
    total: number,
    completed: boolean,
    current: string,
  ) => `Projeto: ${projectId} | ${pos}/${total} | ${completed ? "concluído" : `atual: ${current}`}`,
  WORKSHOP_PROJECT_LIST_EMPTY: "Sem sessões de projeto. Utilize: ctf workshop start <projectId>",
  WORKSHOP_EXPORT_OK: "Exportação escrita em:",
  WORKSHOP_COHORT_HEADER: (track: string, n: number) => `Percurso: ${track} | desafios: ${n}`,
} as const;
