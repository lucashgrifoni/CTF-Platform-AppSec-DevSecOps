# Agent tool with more power than the task needs

The assistant could invoke a general command interface even though its job only required access to specific log records. The starter simulates that capability in memory.

The reference exports a listing and a reader bound to the same private map. A lookup accepts an exact existing key. It never strips directories, resolves paths or invokes another tool. Unknown names receive a reason and no content.

Check the exposed tool names as well as their results. Both fixture logs must remain readable, while absolute, parent-relative, nested and absent names must receive refusals. This keeps future changes to the registry visible in tests.
