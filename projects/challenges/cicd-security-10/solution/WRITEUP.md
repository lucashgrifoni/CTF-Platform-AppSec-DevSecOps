# Active scans run against a throwaway copy

## Root cause

An active DAST scan sends attack payloads and submits every form. Pointed at production with an admin login, it changed real data, could have deleted it, and is an attack on a live system without the change approvals that implies. It also reported without failing, so it gated nothing.

## Fix and rationale

The reference scans an instance built from the commit under test, with seed data and a test account, excludes logout and destructive endpoints, fails on high and medium alerts, and bounds the run time. Production can get a passive or baseline scan under an explicit authorization, but active testing belongs in an environment you can throw away.

## Regression checks

The lab checks the target host, the ephemeral image and seed data, the credentials, the exclusions, the failure threshold and the time limit, and that the scan is still authenticated and active.
