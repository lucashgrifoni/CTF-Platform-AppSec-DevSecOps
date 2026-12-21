# Snapshot and machine image shared with everyone

`sharing.json` describes the sharing state of a fictional account, `111122223333`: account-level settings, one disk snapshot of the orders database and one machine image for the web tier. There is no real cloud account; the lab simulates who can create a volume from the snapshot and who can launch the image.

Required state:

- The snapshot `snap-orders-2026-11` can be restored only by the backup account `222233334444`, and it is encrypted (`"encrypted": true`; in a real account you would share an encrypted copy, which the lab treats as the same record).
- The image `ami-lab-web-base` is shared only with the dev account `555566667777`.
- `accountSettings.snapshotBlockPublicAccess` is `block-all-sharing` and `accountSettings.imageBlockPublicAccess` is `block-new-sharing`, with no other settings.
- The file keeps exactly that one snapshot and that one image, with the same ids, and only the fields the simulator models: `accountSettings`, `snapshots` and `images` at the top, `id`, `encrypted` and `createVolumePermission` on a snapshot, `id` and `launchPermission` on an image. Every permission entry is `{ "UserId": "<12-digit account>" }` and nothing else; no `Group` entry may remain anywhere.

The simulator's rules:

- The owner account can always use its own resources.
- A `UserId` entry grants that one account.
- Any `Group` entry makes the resource public to every account. Entry keys are read case-insensitively.
- With snapshot block public access set to `block-all-sharing`, a public snapshot entry stops working. With image block public access set to `block-new-sharing`, only new public sharing is blocked, so an image that is already public stays public.
- Key permissions for encrypted snapshots are not modeled.

Run `ctf challenge validate cloud-security-08`.
