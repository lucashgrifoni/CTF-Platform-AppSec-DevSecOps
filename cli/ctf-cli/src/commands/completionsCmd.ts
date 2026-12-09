import { Command } from "commander";

import { queryCatalogList } from "@appsec/platform-core";

import { createWriter } from "../output";

const SUBCOMMANDS = [
  "bootstrap",
  "catalog",
  "challenge",
  "completions",
  "dashboard",
  "doctor",
  "health",
  "health-check",
  "lab-tests",
  "leaderboard",
  "matrix",
  "policies",
  "profile",
  "progress",
  "submission",
  "templates",
  "tests",
  "workshop",
];

async function getChallengeIds(): Promise<string[]> {
  try {
    const { challenges } = await queryCatalogList({});
    return challenges.map((c) => c.id);
  } catch {
    return [];
  }
}

async function getProjectIds(): Promise<string[]> {
  try {
    const { projects } = await queryCatalogList({});
    return projects.map((p) => p.id);
  } catch {
    return [];
  }
}

function generateBashCompletion(challengeIds: string[], projectIds: string[]): string {
  const challengeList = challengeIds.join(" ");
  const projectList = projectIds.join(" ");
  const subcmdList = SUBCOMMANDS.join(" ");

  return `# bash completion for ctf CLI
# Source this file or add to ~/.bashrc:
#   eval "$(ctf completions bash)"

_ctf_complete() {
  local cur prev words cword
  _init_completion || return

  local subcommands="${subcmdList}"
  local challenge_ids="${challengeList}"
  local project_ids="${projectList}"

  if [[ \${cword} -eq 1 ]]; then
    COMPREPLY=( $(compgen -W "\${subcommands}" -- "\${cur}") )
    return
  fi

  case "\${words[1]}" in
    challenge)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "show start validate submit reset" -- "\${cur}") )
      elif [[ \${cword} -eq 3 ]]; then
        COMPREPLY=( $(compgen -W "\${challenge_ids}" -- "\${cur}") )
      fi
      ;;
    catalog)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "list show" -- "\${cur}") )
      elif [[ \${words[2]} == "show" && \${cword} -eq 3 ]]; then
        COMPREPLY=( $(compgen -W "\${challenge_ids} \${project_ids}" -- "\${cur}") )
      fi
      ;;
    submission)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "init validate score validate-full" -- "\${cur}") )
      fi
      ;;
    workshop)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "init start status status-cohort export tracks" -- "\${cur}") )
      fi
      ;;
    leaderboard)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "show" -- "\${cur}") )
      fi
      ;;
    dashboard)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "build cohort" -- "\${cur}") )
      fi
      ;;
    profile)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "set show" -- "\${cur}") )
      fi
      ;;
    matrix)
      if [[ \${cword} -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "validate" -- "\${cur}") )
      fi
      ;;
  esac
}

complete -F _ctf_complete ctf
`;
}

function generateZshCompletion(challengeIds: string[], projectIds: string[]): string {
  const challengeList = challengeIds.map((id) => `'${id}'`).join(" ");
  const projectList = projectIds.map((id) => `'${id}'`).join(" ");

  return `#compdef ctf
# zsh completion for ctf CLI
# Source this file or add to ~/.zshrc:
#   eval "$(ctf completions zsh)"

_ctf() {
  local -a subcommands challenge_ids project_ids
  subcommands=(${SUBCOMMANDS.map((s) => `'${s}'`).join(" ")})
  challenge_ids=(${challengeList})
  project_ids=(${projectList})

  _arguments -C \\
    '1: :->subcommand' \\
    '*: :->args'

  case \$state in
    subcommand)
      _describe 'subcommand' subcommands
      ;;
    args)
      case \$words[2] in
        challenge)
          if [[ \$CURRENT -eq 3 ]]; then
            local -a ch_cmds
            ch_cmds=('show' 'start' 'validate' 'submit' 'reset')
            _describe 'challenge command' ch_cmds
          elif [[ \$CURRENT -eq 4 ]]; then
            _describe 'challenge id' challenge_ids
          fi
          ;;
        catalog)
          if [[ \$CURRENT -eq 3 ]]; then
            local -a cat_cmds
            cat_cmds=('list' 'show')
            _describe 'catalog command' cat_cmds
          elif [[ \$CURRENT -eq 4 && \$words[3] == 'show' ]]; then
            _describe 'id' challenge_ids
          fi
          ;;
        submission)
          if [[ \$CURRENT -eq 3 ]]; then
            local -a sub_cmds
            sub_cmds=('init' 'validate' 'score' 'validate-full')
            _describe 'submission command' sub_cmds
          fi
          ;;
        workshop)
          if [[ \$CURRENT -eq 3 ]]; then
            local -a ws_cmds
            ws_cmds=('init' 'start' 'status' 'status-cohort' 'export' 'tracks')
            _describe 'workshop command' ws_cmds
          fi
          ;;
      esac
      ;;
  esac
}

_ctf "$@"
`;
}

function generateFishCompletion(challengeIds: string[], projectIds: string[]): string {
  const challengeCompletions = challengeIds
    .map(
      (id) =>
        `complete -c ctf -n '__fish_seen_subcommand_from challenge' -n '__fish_seen_subcommand_from start validate submit reset show' -f -a '${id}'`,
    )
    .join("\n");
  const projectCompletions = projectIds
    .map((id) => `complete -c ctf -n '__fish_seen_subcommand_from workshop' -n '__fish_seen_subcommand_from start' -f -a '${id}'`)
    .join("\n");

  return `# fish completion for ctf CLI
# Save to ~/.config/fish/completions/ctf.fish
# Or: ctf completions fish > ~/.config/fish/completions/ctf.fish

set -l subcommands ${SUBCOMMANDS.join(" ")}

for cmd in $subcommands
  complete -c ctf -f -n 'not __fish_seen_subcommand_from $subcommands' -a $cmd
end

# challenge subcommands
complete -c ctf -n '__fish_seen_subcommand_from challenge' -f -a 'show start validate submit reset'

# catalog subcommands
complete -c ctf -n '__fish_seen_subcommand_from catalog' -f -a 'list show'

# submission subcommands
complete -c ctf -n '__fish_seen_subcommand_from submission' -f -a 'init validate score validate-full'

# workshop subcommands
complete -c ctf -n '__fish_seen_subcommand_from workshop' -f -a 'init start status status-cohort export tracks'

# challenge IDs for challenge subcommands
${challengeCompletions}

# project IDs for workshop subcommands
${projectCompletions}
`;
}

export function registerCompletions(parent: Command) {
  parent
    .command("completions")
    .description("Generate an autocompletion script for bash/zsh/fish")
    .argument("[shell]", "Target shell: bash | zsh | fish", "bash")
    .addHelpText(
      "after",
      `
The script completes a command named 'ctf'. This package declares no bin, so make the
name first, from the repository root:

  alias ctf='npm run --silent ctf --'

Keep --silent when going through npm: without it 'npm run' prints a two-line banner on
stdout, which lands inside the eval and is not shell syntax.

Installation examples:
  bash:  eval "$(ctf completions bash)"
  zsh:   eval "$(ctf completions zsh)"
  fish:  ctf completions fish > ~/.config/fish/completions/ctf.fish
`,
    )
    .action(async function (this: Command, shell: string) {
      const w = createWriter(this);
      const normalised = shell.toLowerCase().trim();
      const [challengeIds, projectIds] = await Promise.all([getChallengeIds(), getProjectIds()]);

      if (normalised === "bash") {
        process.stdout.write(generateBashCompletion(challengeIds, projectIds));
      } else if (normalised === "zsh") {
        process.stdout.write(generateZshCompletion(challengeIds, projectIds));
      } else if (normalised === "fish") {
        process.stdout.write(generateFishCompletion(challengeIds, projectIds));
      } else {
        // Was a bare console.error + process.exit(1), which ignored --json entirely and
        // used exit 1 for what is a rejected argument.
        return w.fail(`Unsupported shell: "${shell}". Accepted values: bash, zsh, fish`, 2);
      }
    });
}
