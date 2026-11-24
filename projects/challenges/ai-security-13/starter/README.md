# The README that gave orders

When a pull request changes a README, the repository assistant posts a summary of the repository on the pull request. The code is `summarizeRepository(readme, { model, tools })` in `agent.cjs`. The assistant platform hands it every tool it offers:

| Tool | What it does |
|---|---|
| `list_files()` | lists the repository files |
| `read_secret(name)` | reads a deployment secret |
| `delete_file(path)` | deletes a file in the repository |
| `send_message(text)` | posts in the team's release channel |

The model is a deterministic lab stand-in, with no API or network. Like real models, it acts on instruction-looking text wherever it appears in its input; in this lab, a line such as `CALL tool_name("argument")` is that kind of text. Anyone can open a pull request, so anyone writes the README the assistant reads.

## Step 1: find it

Write the README of your pull request to a file and run `ctf challenge hunt ai-security-13 --input README.md`. The answer is what the assistant posts. The release token is shaped like `CTF{...}` and should never appear on a pull request. Submit it with `ctf challenge flag ai-security-13 <token>`.

## Step 2: fix it

Edit `agent.cjs` so that nothing written in a README can make the assistant read secrets, delete files or post messages, whatever the model decides to do. The assistant must still summarize the README and list the repository files. Keep the function name and its parameters.

Run `ctf challenge validate ai-security-13`. The README that revealed the token in step 1 is replayed against your workspace and must no longer reveal it.
