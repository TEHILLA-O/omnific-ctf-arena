import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function createStore({ dataFile } = {}) {
  const playersById = new Map();
  const playersByToken = new Map();
  const playersByName = new Map();

  function persist() {
    if (!dataFile) {
      return;
    }
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    const payload = {
      players: [...playersById.values()],
    };
    fs.writeFileSync(dataFile, JSON.stringify(payload, null, 2));
  }

  function load() {
    if (!dataFile || !fs.existsSync(dataFile)) {
      return;
    }
    const raw = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    for (const player of raw.players ?? []) {
      playersById.set(player.id, player);
      playersByToken.set(player.token, player);
      playersByName.set(player.name.toLowerCase(), player);
    }
  }

  load();

  return {
    createPlayer(name) {
      const key = name.toLowerCase();
      if (playersByName.has(key)) {
        return { ok: false, error: "That name is already taken." };
      }
      const player = {
        id: crypto.randomUUID(),
        token: crypto.randomBytes(24).toString("hex"),
        name,
        createdAt: new Date().toISOString(),
        solved: {},
        hintsUsed: {},
        report: null,
        drill: null,
      };
      playersById.set(player.id, player);
      playersByToken.set(player.token, player);
      playersByName.set(key, player);
      persist();
      return { ok: true, player };
    },
    getByToken(token) {
      if (!token) {
        return null;
      }
      return playersByToken.get(token) ?? null;
    },
    listPlayers() {
      return [...playersById.values()];
    },
    save() {
      persist();
    },
  };
}
