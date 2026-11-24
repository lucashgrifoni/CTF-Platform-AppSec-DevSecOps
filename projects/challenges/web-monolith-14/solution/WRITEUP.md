# Every archive entry must land inside the destination

## Root cause

`importBackup` joined each entry name onto the destination and wrote the result. Archive formats store names as text chosen by whoever built the archive, so a name such as `../../../../etc/cron.d/backup` or `/srv/app/config.js` resolves outside the customer's folder and overwrites whatever is there. This is the "Zip Slip" form of path traversal (CWE-22), which has affected many archive libraries and import features.

## Fix and rationale

The reference fix checks every entry before writing anything:

- names with backslashes, NUL characters, absolute paths or drive letters are refused outright;
- the target is resolved against the destination, and `path.relative(root, target)` must not start with `..` or be empty. This is a structural check: a string prefix test such as `target.startsWith(root)` wrongly accepts a sibling folder like `c-1042-old`;
- if any entry fails, the archive is refused and nothing is written, so a restore never leaves a half-imported state.

Names like `..notes.txt` or `docs/../readme.txt` stay valid because they resolve inside the folder.

## Keeping it fixed

- Use an extraction library that validates paths, and still check the resolved targets yourself.
- Also refuse symbolic and hard links in archives, which can point outside the folder after extraction.
- Limit the number of entries and the total uncompressed size to stop archive bombs.
