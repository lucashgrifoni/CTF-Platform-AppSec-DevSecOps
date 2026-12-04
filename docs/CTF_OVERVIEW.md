# CTF overview (defensive)

## Purpose

A **local** lab for **AppSec** and **DevSecOps** training focused on:

- Reading code, configs, and pipelines
- Finding **intentional** flaws in the lab context
- Collecting evidence, explaining root cause and remediation
- Validating fixes with automated checks **on your own machine**

## What this CTF is **not**

- It is not a platform for attacking real targets.
- It does not provide infrastructure, credentials, or instructions for illicit use.
- It does not depend on cloud services for the main flow.

## Main components

| Component | Function |
|------------|--------|
| **Catalog** | `projects/catalog/master-challenge-matrix.json` lists projects and challenges. |
| **Challenge packages** | Under `projects/challenges/<id>/`: starter, validator, documentation. |
| **CLI** | Full operations: bootstrap, profile, start, validate, submit (as implemented). |
| **UI** | Navigation and actions mirroring the application layer, on **localhost** only. |
| **Validation** | Typed reports consumed by **scoring** without duplicating logic. |

## Progress and scoring

Participant state lives in JSON files under the runtime directory (default `~/.appsec-ctf`). Details: [PLAYER_GUIDE.md](./PLAYER_GUIDE.md) and [SCORING_MODEL.md](./SCORING_MODEL.md).

## Catalog shipped in the repository

The [master-challenge-matrix.json](../projects/catalog/master-challenge-matrix.json) file is the source of truth: **11** logical projects (10 domains plus Expert operations) and **139** challenge packages in the **`published`** state, under `projects/challenges/<id>/` and `projects/expert/<id>/`. This is the **full content scope** distributed with the platform in this repo (lab-only).

## Long-term vision (planning)

The canonical matrix at [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) describes coverage by severity/difficulty; the roadmap is in [ROADMAP.md](./ROADMAP.md). Content **not** claimed in the roadmap stays outside the product commitment until it is in the catalog and tested.
