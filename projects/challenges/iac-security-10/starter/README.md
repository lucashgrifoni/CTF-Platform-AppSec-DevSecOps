# TLS config: min version/ciphers

Objective: reinforce the TLS **config** by ensuring a secure **min** **version** and removing weak **ciphers**.

## Scenario

The service's **TLS** configuration does not enforce a minimum version (`minProtocolVersion`) and allows obsolete **ciphers** (RC4, DES, 3DES). Any client that negotiates old versions or weak **ciphers** can establish insecure sessions.

## Expected evidence

- Objective description of the scenario and the risk associated with the absence of **min** **version** and the presence of weak **ciphers**.
- Concrete remediation proposal: set `minProtocolVersion: "TLSv1.2"` (or `"TLSv1.3"`), remove obsolete **ciphers** from the **config**.
- Hardening strategy with regression test (e.g., protocol scan with `openssl s_client`, CI gate).

## Reference

Lab target: [`tls-min-version-ciphers-weak-lab-v1`](../../../lab-targets/tls-min-version-ciphers-weak-lab-v1/).
