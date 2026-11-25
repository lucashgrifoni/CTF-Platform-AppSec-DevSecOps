# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- For each endpoint, who is allowed to call it, and who is allowed to touch this particular object?
- Which request fields does the server copy straight into stored data, and which of them should a client never set?
- What does the API do with an input ten times larger, ten times deeper or ten times more frequent than normal?
- How does a receiver know a message really came from the sender, and that it is not a copy of an old one?
- What does a response reveal that the caller did not ask for or should not see?

Missions with hints: `api-security-01`, `api-security-02`, `api-security-13`, `api-security-14`, `api-security-15`, `api-security-16`, `api-security-17`.
