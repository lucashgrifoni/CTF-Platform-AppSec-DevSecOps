# Snapshot and machine image shared with everyone

The orders database snapshot carried a `Group: all` create-volume permission and was not encrypted, so any account could create a volume from it and read the database files. The web base image was public too, next to the dev account entry it actually needed, and both account-level public sharing blocks were off.

The reference shares the snapshot only with the backup account `222233334444` and marks it encrypted. It shares the image only with the dev account `555566667777`. It sets snapshot block public access to `block-all-sharing` and image block public access to `block-new-sharing`.

The lab simulates volume creation and launches. Unrelated accounts, the dev account on the snapshot and the backup account on the image must all be refused. No `Group` entry may remain anywhere, the share lists must name only the right account, and the block settings and encryption must be set. The backup restore and the dev launch must still work on the same resource ids. Residual risk: anyone who copied the public snapshot before the fix still has the data, so treat its contents as exposed, and in a real account the backup account also needs use of the customer-managed key that encrypts the snapshot.
