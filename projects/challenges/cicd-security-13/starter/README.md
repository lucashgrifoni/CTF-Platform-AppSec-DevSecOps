# Keep issue triage working

Opening an issue adds the existing `triage` label and appends its title and body to the job summary. Issue authors control both fields. Make sure their words reach the summary as data, even when they contain spaces, quotes or multiple lines.

Edit `.github/workflows/triage.yml`. Keep the opened-issue trigger, the runner, the issue label and the summary format. Preserve the two commands and their order. The grader recognizes the starter's two-space YAML mappings, step list, literal script blocks and environment mappings at workflow, job or step scope. Choose names for the two inputs that leave the runner, shell and CLI settings intact. Use the same fixed command format for every issue.

Run `ctf challenge validate cicd-security-13` in your workspace. The grader reads the file locally. It never dispatches a workflow or runs its commands.
