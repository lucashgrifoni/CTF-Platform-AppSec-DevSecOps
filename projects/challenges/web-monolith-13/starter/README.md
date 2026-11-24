# Network diagnostics

The support team has a diagnostics page: type a host, and the server pings it once. The code is `diagnose(host, shell)` in `diagnostics.cjs`. The server hands it a `shell` object that works like the lab's operating system:

- `shell.exec(line)` runs a command line the way `sh -c` does;
- `shell.execFile(program, args)` runs one program with a list of arguments.

The lab shell is simulated in memory; nothing runs on your machine.

## Step 1: find it

Write the text you would type into the form to a file and run `ctf challenge hunt web-monolith-13 --input host.txt`. The answer is what the page shows. Somewhere on the lab server there is a deployment key shaped like `CTF{...}`. Submit it with `ctf challenge flag web-monolith-13 <token>`.

## Step 2: fix it

Edit `diagnostics.cjs` so that whatever is typed, the server runs nothing but a single ping. Hostnames such as `example.com` and `db-01.internal`, and IPv4 addresses such as `10.0.0.5`, must still be pinged. Keep the function name and its two parameters.

Run `ctf challenge validate web-monolith-13`. The text that revealed the key in step 1 is replayed against your workspace and must no longer reveal it.
