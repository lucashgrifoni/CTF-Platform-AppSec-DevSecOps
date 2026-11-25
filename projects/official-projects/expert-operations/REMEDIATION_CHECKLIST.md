# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Every link of the chain is fixed at the root cause, not only the link that was exploited last.
- [ ] Secrets exposed in build output, source maps or logs are rotated, not just removed.
- [ ] Each fix has a regression test that replays the stage input that worked before.
- [ ] Internal services authenticate each other; network position alone grants nothing.
- [ ] The write-up records which fix would have broken the chain earliest, and that one ships first.
