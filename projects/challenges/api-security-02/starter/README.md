# Protect profile edits

Members may change their display name. Their ID, role and any fields introduced by another feature belong to the server. The current profile editor merges more of the submitted patch than the form allows.

Edit `writable-fields.json`, the field policy used by `profile.cjs`. Accept nonblank text names, preserve their spelling and leave the original profile untouched. A patch containing any other field must return `null` as a whole, even if it also contains a valid name.

Validate your workspace with `ctf challenge validate api-security-02`.
