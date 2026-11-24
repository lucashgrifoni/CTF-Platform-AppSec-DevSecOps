# Operation Glass Bank

Glass Bank is a fictional retail bank with four agencies: north, south, east and west. Somewhere in it there is a vault called **GB-7**, and in GB-7's records there is a release code shaped like `CTF{...}`. Your job has two halves: walk the chain of small weaknesses that leads to that code, then fix every one of them.

Everything runs in memory on your machine; no real bank, network or credential is involved. This folder is the bank's code (`src/`, `public/`, `build.json`). The briefings for each stage are in `briefings/`.

Only stage 1 is open at first. Each later stage's briefing and the part of the bank's code it involves are kept encrypted here (files ending in `.locked`) and open in this folder when you solve the stage before it.

## How an operation works

- There are eight stages. Run one with `ctf challenge stage glass-bank <n> --input <file>`: the file holds what you send, in the format the stage's briefing describes.
- A solved stage prints a **receipt** and opens the next stage. Stage `n` needs stage `n - 1` solved.
- If you go back and solve an earlier stage again, every stage after it is cleared and must be solved again. Some things you learn late in the chain may send you back.
- `ctf challenge progress glass-bank` shows where you are. `ctf challenge hint glass-bank 1 --stage <n>` gives a free hint, phrased as a question.
- The last stage shows the release code. Submit it with `ctf challenge flag glass-bank <code>`.
- Then fix the bank in this folder and run `ctf challenge validate glass-bank`. Every input you used in the stages is replayed against your fixed code, and none of them may work any more; ordinary banking must keep working.

The scenario (which agency holds the vault, and which kind of credential it trusts) is drawn when you start and again on every reset, so another player's answers will not fit yours.

Start with `briefings/s1.md`.
