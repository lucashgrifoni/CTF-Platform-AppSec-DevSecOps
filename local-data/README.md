# local-data (optional)

By default, participant state does **not** live inside the repository clone:

- `~/.appsec-ctf` (Linux / macOS)
- `%USERPROFILE%\.appsec-ctf` (Windows)
- Or `APPSEC_CTF_HOME` if you set it

You can point `APPSEC_CTF_HOME` to a subdirectory **inside** `./local-data/` during development. Do not commit personal data or generated workspaces.

## .gitignore

The `.gitignore` file in this folder ignores generated content, keeping only documentation.
