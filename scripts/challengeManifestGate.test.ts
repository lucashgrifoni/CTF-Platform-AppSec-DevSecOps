import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { collectChallengeJsonZodErrors } from "./challengeManifestGate";

const minimalValidManifest = (id: string) => ({
  id,
  projectId: "web-monolith-security",
  title: "Título mínimo de teste",
  category: "appsec",
  difficulty: "easy",
  severity: "low",
  status: "published",
  technicalTags: ["test"],
  learningObjectives: ["obj"],
  validationType: "static_analysis",
  validator: { entry: "validator.js" },
});

describe("collectChallengeJsonZodErrors", () => {
  it("aceita challenge.json válido com id alinhado à pasta", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-valid-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify(minimalValidManifest(id), null, 2), "utf8");
    expect(collectChallengeJsonZodErrors([id], tmp)).toEqual([]);
  });

  it("reporta JSON inválido", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-badjson-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), "{", "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("ilegível");
  });

  it("reporta falha Zod (manifest incompleto)", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-zodfail-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify({ id }), "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("não conforme");
  });

  it("reporta id no ficheiro diferente do id do package", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ctf-chal-manifest-"));
    const id = "test-gate-mismatch-01";
    const pkg = path.join(tmp, "projects", "challenges", id);
    fs.mkdirSync(pkg, { recursive: true });
    const wrong = minimalValidManifest("other-id-slug-99");
    fs.writeFileSync(path.join(pkg, "challenge.json"), JSON.stringify(wrong, null, 2), "utf8");
    const errs = collectChallengeJsonZodErrors([id], tmp);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain("difere");
  });
});
