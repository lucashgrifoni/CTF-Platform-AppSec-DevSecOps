import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  BookOpen,
  Boxes,
  Cpu,
  Gauge,
  LayoutDashboard,
  MonitorSmartphone,
  Route,
  Scale,
  ScrollText,
  Server,
  ShieldCheck,
  Tags,
  TestTube2,
  Trophy,
  Users,
  Workflow,
} from 'lucide-react';

export const navLinks = [
  { id: 'platform', label: 'Platform' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'flow', label: 'Flow' },
  { id: 'differentiators', label: 'Differentiators' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'local', label: 'Local run' },
  { id: 'impact', label: 'Impact' },
] as const;

export const hero = {
  kicker: 'Local-first · Lab-only · AppSec & DevSecOps',
  title: 'A CTF with real validation and track-based growth.',
  subtitle:
    'A hands-on platform for AppSec and DevSecOps challenges: labs that run on your machine, automated policies and tests, local scoring, and dashboards that reflect actual progress — not a generic puzzle room, but architecture built to scale.',
  ctaPrimary: 'Explore the repository',
  ctaSecondary: 'Read the docs',
};

/** Replace with the public URL of the main project repository. */
export const repoUrl = 'https://github.com/YOUR_USER/YOUR_REPO';
export const docsHint = 'In the main repository, see docs/ (README, ARCHITECTURE, ROADMAP).';

export const whatIs = {
  title: 'What the platform is',
  lead:
    'A core of technical challenges with layered validation and shared contracts across CLI, UI, and the validation engine — so you train like you would in a serious engineering environment.',
  paragraphs: [
    'Each challenge lives in a coherent package: metadata, lab target, executable policies, and lab tests that only run in the local context. Scoring and the leaderboard consume normalized outputs — not UI guesswork.',
    'Use it for self-study, internal workshops, or technical demos: everything stays on your machine, with explicit support for Windows, Linux, and Ubuntu through both CLI and a localhost UI.',
  ],
};

export type FeatureItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const features: FeatureItem[] = [
  {
    title: 'Repo-aware setup',
    description:
      'Flows that respect monorepo structure and reduce friction to bring the environment up and start the lab.',
    icon: Cpu,
  },
  {
    title: 'Challenge order under your control',
    description:
      'Pick tracks and sequencing by role — the matrix and tags guide you without locking exploration.',
    icon: Route,
  },
  {
    title: 'Automated validation per challenge',
    description:
      'A reusable, explainable validation engine aligned with the platform’s shared contracts.',
    icon: BadgeCheck,
  },
  {
    title: 'Executable policies',
    description:
      'Versionable rules the validation pipeline applies consistently for every participant.',
    icon: ScrollText,
  },
  {
    title: 'Lab-only tests',
    description:
      'Suites that run against the lab target, honoring local-first and safe-by-default design.',
    icon: TestTube2,
  },
  {
    title: 'Local leaderboard',
    description:
      'Persistent ranking in your environment, fed by evidence and normalized scoring.',
    icon: Trophy,
  },
  {
    title: 'Workshop mode',
    description:
      'Orchestration that reuses the same core services — no duplicated business logic in the UI.',
    icon: Users,
  },
  {
    title: 'Tags by technical profile',
    description:
      'Secure code review, pipeline, API, cloud, and more — navigation for heterogeneous teams.',
    icon: Tags,
  },
  {
    title: 'Progress dashboards',
    description:
      'Evolution and cohort views from real local state — not cosmetic mocks.',
    icon: LayoutDashboard,
  },
  {
    title: 'CLI + localhost UI',
    description:
      'From terminal to local web UI: thin adapters over the same use cases.',
    icon: MonitorSmartphone,
  },
  {
    title: 'Linux · Ubuntu · Windows',
    description:
      'Deterministic behavior where possible; documented limits when platforms diverge.',
    icon: Server,
  },
  {
    title: 'Evidence and local scoring',
    description:
      'Submissions and validations leave an auditable trail in your sandbox for study and review.',
    icon: Gauge,
  },
  {
    title: 'Modular, clean architecture',
    description:
      'Domain, application, and interfaces stay separated — ready to grow without god modules.',
    icon: Boxes,
  },
];

export const flowSteps = [
  {
    step: '01',
    title: 'Bring up the local environment',
    body: 'Installation and tooling aligned with the repository; everything runs on the participant’s machine.',
  },
  {
    step: '02',
    title: 'Choose a track or challenge',
    body: 'Matrix, tags, and metadata guide order without rigidifying learning.',
  },
  {
    step: '03',
    title: 'Run the lab',
    body: 'Lab targets and challenge artifacts stay in a local, controlled context.',
  },
  {
    step: '04',
    title: 'Submit or validate evidence',
    body: 'CLI or UI trigger the same validation flow over shared contracts.',
  },
  {
    step: '05',
    title: 'Automated verification',
    body: 'Policies and tests produce normalized, explainable, reproducible results.',
  },
  {
    step: '06',
    title: 'Progress and ranking',
    body: 'Score and leaderboard update from persisted local state.',
  },
  {
    step: '07',
    title: 'Evolution dashboard',
    body: 'See track, gaps, and pace — data that matches what actually happened in the lab.',
  },
];

export const differentiators = [
  {
    title: 'Real AppSec and DevSecOps',
    body: 'Challenges and narratives close to flaws and controls you see in product engineering — not only generic puzzles.',
  },
  {
    title: 'Practice before hollow theory',
    body: 'Executable labs with validation that demands clarity: either you meet the criteria, or you know exactly what failed.',
  },
  {
    title: 'Validation as contract',
    body: 'The same logic powers CLI, UI, and reports; less drift, more trust in outcomes.',
  },
  {
    title: 'Local by design',
    body: 'No dependency on real credentials or external estates — focus on the exercise and your workspace safety.',
  },
  {
    title: 'Workshop-ready',
    body: 'Workshop mode reuses core services — facilitators and participants share the same technical floor.',
  },
  {
    title: 'Modular scale',
    body: 'New challenges and tracks enter as packages and contracts — the base does not need a rewrite every cycle.',
  },
];

export const domains = [
  'Secure Code Review',
  'CI/CD Security',
  'SAST / SCA / Secrets',
  'IaC Security',
  'Container / Kubernetes Security',
  'API Security',
  'Cloud Security',
  'Threat Modeling',
  'Detection / Telemetry',
  'Policy as Code',
];

export const architectureNodes = [
  { id: 'participant', label: 'Participant machine', sub: 'CLI · localhost UI' },
  { id: 'labs', label: 'Local labs', sub: 'Challenge targets & artifacts' },
  { id: 'validation', label: 'Validation engine', sub: 'Policies · lab-only tests' },
  { id: 'scoring', label: 'Normalized scoring', sub: 'Evidence · results' },
  { id: 'dashboard', label: 'Dashboards', sub: 'Progress · cohorts' },
  { id: 'workshop', label: 'Workshop mode', sub: 'Shared orchestration' },
];

export const localHighlights = [
  { title: 'Windows', detail: 'Documented flows for typical local setups.' },
  { title: 'Linux / Ubuntu', detail: 'Striving for parity in scripts and repeatable checks.' },
  { title: 'CLI', detail: 'Lean commands over reusable application services.' },
  { title: 'Localhost UI', detail: 'UI bound to the local host; same source of truth.' },
];

export const impactCards = [
  {
    title: 'Students',
    body: 'Technical tracks with objective feedback and a portfolio of criterion-backed labs.',
    icon: BookOpen,
  },
  {
    title: 'AppSec engineers',
    body: 'Review, policy, and validation close to day-to-day platform security work.',
    icon: ShieldCheck,
  },
  {
    title: 'DevSecOps teams',
    body: 'Workshops with leaderboard and dashboards to measure adoption and internal proficiency.',
    icon: Workflow,
  },
  {
    title: 'Instructors',
    body: 'One shared floor of contracts and validation — less firefighting, more consistency.',
    icon: Scale,
  },
];

export const cta = {
  title: 'Ready to train at the pace of a real security product?',
  subtitle:
    'Clone the repository, bring up the local environment, and walk challenges with automated validation — serious architecture, memorable experience.',
  repo: 'Open repository',
  docs: 'Documentation in repo',
};
