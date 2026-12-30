import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("docker compose lab files are present", () => {
  const compose = fs.readFileSync(path.join(root, "docker-compose.yml"), "utf8");
  const dockerfile = fs.readFileSync(path.join(root, "Dockerfile"), "utf8");
  const labReadme = fs.readFileSync(path.join(root, "lab", "README.md"), "utf8");
  assert.match(compose, /3000:3000/);
  assert.match(dockerfile, /node:22-alpine/);
  assert.match(labReadme, /docker compose up/);
});
