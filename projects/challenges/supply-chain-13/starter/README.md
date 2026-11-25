# The commit that "removed" the key

The checkout service talks to the payments sandbox. Its current `config.cjs` reads the API key from the environment, and the last commit message says the security review is done. The repository history was exported with `git format-patch` for you under `history/` (one file per commit, oldest first). Nothing here needs git.

## Step 1: find it

Read the history. If you find an API key, write it to a file and run `ctf challenge hunt supply-chain-13 --input key.txt`; the lab sandbox answers as it would to anyone with a clone. If it accepts the key, its answer holds a settlement secret shaped like `CTF{...}`. Submit it with `ctf challenge flag supply-chain-13 <token>`.

## Step 2: fix it

Removing a line in a new commit leaves it in every clone and fork of the old ones. Respond to the leak and prevent the next one:

- in `rotation.json`, revoke the leaked key by its id and point `active` at its replacement, `payments-key-2026-11`. Never write a key value in this file;
- in `secret-scan.json`, add a rule (a JavaScript regular expression) that catches keys of this provider's format in future commits, without flagging code that reads the key from the environment. Keep the existing rule.

Run `ctf challenge validate supply-chain-13`. The key you found in step 1 is offered to the sandbox again, using your workspace, and must be refused.
