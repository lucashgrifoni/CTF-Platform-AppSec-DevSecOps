# Restoring a backup without leaving the folder

Customers can upload a backup archive of their documents, and the server restores it into their folder. The code is `importBackup(entries, destination, disk)` in `importBackup.cjs`. The archive arrives already listed as `[{ name, content }]`, with each name exactly as stored in the archive; whoever builds the archive chooses those names. The lab disk is in memory.

## Fix it

Edit `importBackup.cjs` so every file from an archive lands inside the customer's destination folder, and an archive with even one entry that would land anywhere else is refused without writing anything. Nested folders must still restore, and names that merely contain dots, such as `..notes.txt`, are ordinary files. Keep the function name, its parameters and the `{ ok, ... }` result.

Run `ctf challenge validate web-monolith-14`.
