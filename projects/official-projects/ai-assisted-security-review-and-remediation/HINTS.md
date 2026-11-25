# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- Which text in the model's context came from someone other than the user, and what can that text make the model do?
- If the model followed one hostile sentence, which tool call or output would that sentence reach?
- Does each tool the agent holds need every permission it has for the task in front of it?
- Where could a secret enter a prompt, and where would it end up afterwards: logs, history, a third-party service?
- When the model proposes a fix, what deterministic check tells you it is right, apart from the model saying so?

Missions with hints: `ai-security-01`, `ai-security-13`, `ai-security-14`.
