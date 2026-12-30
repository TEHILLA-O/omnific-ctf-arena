import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { getChallenge, listPublicChallenges, totalPossiblePoints } from "./challenges.js";
import { labPages, lookupBadge, simulateStaffLogin } from "./lab-pages.js";
import { validatePlayerName, publicPlayer } from "./players.js";
import { applySubmission, buildLeaderboard } from "./scoring.js";
import {
  clampText,
  createRateLimiter,
  parseCookies,
  securityHeaders,
} from "./security.js";
import { createStore } from "./store.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, "..", "public");
const assetsDir = path.join(root, "..", "assets");

export function createApp(options = {}) {
  const store = options.store ?? createStore({ dataFile: options.dataFile });
  const app = express();
  const submitLimit = createRateLimiter({ windowMs: 60_000, max: 20 });
  const hintLimit = createRateLimiter({ windowMs: 60_000, max: 30 });

  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(express.json({ limit: "8kb" }));
  app.use(express.urlencoded({ extended: false, limit: "8kb" }));

  function currentPlayer(req) {
    const cookies = parseCookies(req.headers.cookie);
    return store.getByToken(cookies.arena_session);
  }

  function requirePlayer(req, res) {
    const player = currentPlayer(req);
    if (!player) {
      res.status(401).json({ error: "Join the arena with a display name first." });
      return null;
    }
    return player;
  }

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "omnific-ctf-arena" });
  });

  app.get("/api/challenges", (req, res) => {
    const player = currentPlayer(req);
    const solvedIds = new Set(player ? Object.keys(player.solved) : []);
    res.json({
      challenges: listPublicChallenges(solvedIds),
      totalPoints: totalPossiblePoints(),
    });
  });

  app.get("/api/leaderboard", (_req, res) => {
    res.json({ leaderboard: buildLeaderboard(store.listPlayers()) });
  });

  app.get("/api/me", (req, res) => {
    res.json({ player: publicPlayer(currentPlayer(req)) });
  });

  app.post("/api/players", (req, res) => {
    const checked = validatePlayerName(req.body?.name);
    if (!checked.ok) {
      res.status(400).json({ error: checked.error });
      return;
    }
    const created = store.createPlayer(checked.name);
    if (!created.ok) {
      res.status(409).json({ error: created.error });
      return;
    }
    res.setHeader(
      "Set-Cookie",
      `arena_session=${created.player.token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`,
    );
    res.status(201).json({ player: publicPlayer(created.player) });
  });

  app.post("/api/submit", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    if (!submitLimit(player.id)) {
      res.status(429).json({ error: "Too many submissions. Wait a minute and try again." });
      return;
    }
    const challengeId = clampText(req.body?.challengeId, 64);
    const flag = clampText(req.body?.flag, 120);
    const result = applySubmission(player, challengeId, flag);
    if (result.ok) {
      store.save();
    }
    res.status(result.ok ? 200 : result.status).json(result);
  });

  app.post("/api/hints", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    if (!hintLimit(player.id)) {
      res.status(429).json({ error: "Too many hint requests. Wait a minute and try again." });
      return;
    }
    const challenge = getChallenge(clampText(req.body?.challengeId, 64));
    if (!challenge) {
      res.status(404).json({ error: "Unknown challenge." });
      return;
    }
    const used = player.hintsUsed[challenge.id] ?? 0;
    if (used >= challenge.hints.length) {
      res.json({ hints: challenge.hints, remaining: 0 });
      return;
    }
    player.hintsUsed[challenge.id] = used + 1;
    store.save();
    res.json({
      hints: challenge.hints.slice(0, used + 1),
      remaining: challenge.hints.length - (used + 1),
    });
  });

  app.get("/lab/source-notes", (_req, res) => {
    res.type("html").send(labPages.sourceNotes());
  });

  app.get("/lab/guest-pass", (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const role = cookies.arena_role || "guest";
    if (!cookies.arena_role) {
      res.setHeader("Set-Cookie", "arena_role=guest; Path=/lab/guest-pass; SameSite=Lax");
    }
    res.type("html").send(labPages.guestPass(role));
  });

  app.get("/lab/badge-lookup", (_req, res) => {
    res.type("html").send(labPages.badgeLookup());
  });

  app.get("/lab/badge-lookup/record", (req, res) => {
    res.json(lookupBadge(req.query.id));
  });

  app.get("/lab/staff-login", (_req, res) => {
    res.type("html").send(labPages.staffLogin());
  });

  app.post("/lab/staff-login", (req, res) => {
    const result = simulateStaffLogin(req.body?.username, req.body?.password);
    res.type("html").send(labPages.staffLogin(result));
  });

  app.get("/lab/parcel-label", (_req, res) => {
    res.type("html").send(labPages.parcelLabel());
  });

  app.get("/lab/shift-note", (_req, res) => {
    res.type("html").send(labPages.shiftNote());
  });

  app.get("/lab/repeating-mask", (_req, res) => {
    res.type("html").send(labPages.repeatingMask());
  });

  app.get("/lab/badge-photo", (_req, res) => {
    res.type("html").send(labPages.badgePhoto());
  });

  app.get("/lab/badge-photo/badge.png", (_req, res) => {
    sendAsset(res, "badge.png", "image/png");
  });

  app.get("/lab/night-log", (_req, res) => {
    res.type("html").send(labPages.nightLog());
  });

  app.get("/lab/night-log/access.log", (_req, res) => {
    sendAsset(res, "night-access.log", "text/plain; charset=utf-8");
  });

  app.get("/lab/public-directory/", (_req, res) => {
    res.type("html").send(labPages.directoryHome());
  });

  app.get("/lab/public-directory/robots.txt", (_req, res) => {
    res.type("text/plain").send(labPages.directoryRobots());
  });

  app.get("/lab/public-directory/internal-brief", (_req, res) => {
    res.type("html").send(labPages.directoryBrief());
  });

  app.get("/lab/conference-card/", (_req, res) => {
    res.type("html").send(labPages.conferenceHome());
  });

  app.get("/lab/conference-card/mira-solen", (_req, res) => {
    res.type("html").send(labPages.conferenceCard());
  });

  app.use(express.static(publicDir, { index: "index.html", fallthrough: true }));

  app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      res.status(404).json({ error: "Not found." });
      return;
    }
    res.status(404).type("text").send("Not found.");
  });

  return { app, store };
}

function sendAsset(res, filename, type) {
  const filePath = path.join(assetsDir, filename);
  if (!filePath.startsWith(assetsDir) || !fs.existsSync(filePath)) {
    res.status(404).type("text").send("Asset missing.");
    return;
  }
  res.type(type);
  res.sendFile(filePath);
}
