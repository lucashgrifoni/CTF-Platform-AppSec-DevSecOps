# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- What can this container do on the node that its workload never needs?
- Which identity does the pod run as, and what can that identity do in the cluster?
- Where can a pod send traffic, and what stops it from reaching the cloud metadata endpoint?
- If you export every layer of this image, what do you find that the final filesystem no longer shows?
- Which image will actually run: the tag you wrote, or the digest someone pushed under that tag later?

Missions with hints: `k8s-container-01`, `k8s-container-13`.
