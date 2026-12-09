# A control plane that checks who is asking

## Root cause

An anonymous kubelet with `AlwaysAllow` lets anyone who reaches port 10250 run commands in any pod on the node, and port 10255 leaks pod specs without authentication. On the API server, anonymous auth with `AlwaysAllow` makes every unauthenticated request an administrator. There was no audit log to show what happened.

## Fix and rationale

The reference turns off anonymous access on both, delegates kubelet authorization to the API server (`Webhook`), closes the read-only port, uses `Node,RBAC` authorization with the `NodeRestriction` admission plugin so a stolen kubelet credential only affects its own node, disables profiling and enables an audit log. These match CIS Kubernetes Benchmark sections 1.2 and 4.2. Managed clusters set most of them already. Tools like kube-bench check them on self-managed nodes.

## Regression checks

The lab checks each kubelet and API server setting from the files, with the last value of a repeated flag winning, and that certificates and the image stay unchanged.
