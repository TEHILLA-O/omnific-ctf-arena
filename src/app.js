import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { applyReport, checkTimelineOrder, publicCampaign } from "./campaign.js";
import { advanceDrill, applyDrill, publicDefender, startDrill } from "./defender.js";
import { getChallenge, listPublicChallenges, totalPossiblePoints } from "./challenges.js";
import { labPages, lookupStaff, simulateHelpBot, simulateShopLogin } from "./lab-pages.js";
import { validatePlayerName, publicPlayer } from "./players.js";
import { applySubmission, buildLeaderboard } from "./scoring.js";
import {
  clampText,
  clientIp,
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
  const joinIpLimit = createRateLimiter({ windowMs: 10 * 60_000, max: 8 });
  const submitIpLimit = createRateLimiter({ windowMs: 60_000, max: 15 });
  const submitPlayerLimit = createRateLimiter({ windowMs: 60_000, max: 20 });
  const hintLimit = createRateLimiter({ windowMs: 60_000, max: 30 });

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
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

  app.get("/api/campaign", (req, res) => {
    res.json({ campaign: publicCampaign(currentPlayer(req)) });
  });

  app.get("/api/defender", (req, res) => {
    res.json({ defender: publicDefender(currentPlayer(req)) });
  });

  app.post("/api/defender/drill/start", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    const result = startDrill(player);
    store.save();
    result.defender = publicDefender(player);
    res.json(result);
  });

  app.post("/api/defender/drill/advance", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    const result = advanceDrill(player, req.body?.hours);
    if (result.ok) {
      store.save();
      result.defender = publicDefender(player);
    }
    res.status(result.ok ? 200 : result.status).json(result);
  });

  app.post("/api/defender/drill/submit", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    if (!submitPlayerLimit(player.id)) {
      res.status(429).json({ error: "Too many submissions. Wait a minute and try again." });
      return;
    }
    const result = applyDrill(player, {
      contain: clampText(req.body?.contain, 240),
      risk: clampText(req.body?.risk, 240),
      ico: clampText(req.body?.ico, 240),
      people: clampText(req.body?.people, 240),
      record: clampText(req.body?.record, 240),
    });
    if (result.ok) {
      store.save();
      result.score = publicPlayer(player).score;
      result.defender = publicDefender(player);
    }
    res.status(result.ok ? 200 : result.status).json(result);
  });

  app.post("/api/campaign/report", (req, res) => {
    const player = requirePlayer(req, res);
    if (!player) {
      return;
    }
    if (!submitPlayerLimit(player.id)) {
      res.status(429).json({ error: "Too many submissions. Wait a minute and try again." });
      return;
    }
    const result = applyReport(player, {
      company: clampText(req.body?.company, 240),
      entry: clampText(req.body?.entry, 240),
      access: clampText(req.body?.access, 240),
      data: clampText(req.body?.data, 240),
      cleanup: clampText(req.body?.cleanup, 240),
    });
    if (result.ok) {
      store.save();
      result.score = publicPlayer(player).score;
    }
    res.status(result.ok ? 200 : result.status).json(result);
  });

  app.post("/api/players", (req, res) => {
    if (!joinIpLimit(clientIp(req))) {
      res.status(429).json({ error: "Too many join attempts. Wait and try again." });
      return;
    }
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
    if (!submitIpLimit(clientIp(req)) || !submitPlayerLimit(player.id)) {
      res.status(429).json({ error: "Too many submissions. Wait a minute and try again." });
      return;
    }
    const challengeId = clampText(req.body?.challengeId, 64);
    const flag = clampText(req.body?.flag, 120);
    const result = applySubmission(player, challengeId, flag);
    if (result.ok) {
      store.save();
      const challenge = getChallenge(challengeId);
      if (challenge) {
        result.impact = challenge.impact;
        result.fix = challenge.fix;
      }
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

  app.get("/lab/shop-source", (_req, res) => {
    res.type("html").send(labPages.shopSource());
  });

  app.get("/lab/till-cookie", (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const role = cookies.till_role || "clerk";
    if (!cookies.till_role) {
      res.setHeader("Set-Cookie", "till_role=clerk; Path=/lab/till-cookie; SameSite=Lax");
    }
    res.type("html").send(labPages.tillCookie(role));
  });

  app.get("/lab/shop-login", (_req, res) => {
    res.type("html").send(labPages.shopLogin());
  });

  app.post("/lab/shop-login", (req, res) => {
    const result = simulateShopLogin(req.body?.username, req.body?.password);
    if (result.ok) {
      res.setHeader("Set-Cookie", "shop_staff=clerk; Path=/lab/shop-login; SameSite=Lax");
      res.redirect(303, "/lab/shop-login/portal");
      return;
    }
    res.type("html").send(labPages.shopLogin(result));
  });

  app.get("/lab/shop-login/portal", (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.shop_staff !== "clerk") {
      res.redirect(303, "/lab/shop-login");
      return;
    }
    res.type("html").send(labPages.shopPortal());
  });

  app.get("/lab/shop-login/record", (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.shop_staff !== "clerk") {
      res.status(401).json({ error: "Sign in first." });
      return;
    }
    res.json(lookupStaff(req.query.id));
  });

  app.get("/lab/admin-desk", (_req, res) => {
    res.type("html").send(labPages.adminDesk());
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

  app.get("/lab/staff-sheet", (_req, res) => {
    res.type("html").send(labPages.staffSheet());
  });

  app.get("/lab/staff-sheet/rota.xlsx", (_req, res) => {
    sendAsset(
      res,
      "rota.xlsx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
  });

  app.get("/lab/invoice-mail", (_req, res) => {
    res.type("html").send(labPages.invoiceMail());
  });

  app.get("/lab/invoice-mail/message.eml", (_req, res) => {
    sendAsset(res, "invoice-mail.eml", "message/rfc822");
  });

  app.get("/lab/invoice-mail/invoice.txt", (_req, res) => {
    sendAsset(res, "invoice.txt", "text/plain; charset=utf-8");
  });

  app.get("/lab/night-attempts", (_req, res) => {
    res.type("html").send(labPages.nightAttempts());
  });

  app.get("/lab/night-attempts/till-login.log", (_req, res) => {
    sendAsset(res, "till-login.log", "text/plain; charset=utf-8");
  });

  app.get("/lab/open-bucket/", (_req, res) => {
    res.type("html").send(labPages.bucketHome());
  });

  app.get("/lab/open-bucket/:file", (req, res) => {
    sendBucketFile(res, req.params.file);
  });

  app.get("/lab/open-bucket/internal/:file", (req, res) => {
    sendBucketFile(res, `internal/${req.params.file}`);
  });

  app.get("/lab/bakery-site/", (_req, res) => {
    res.type("html").send(labPages.bakeryHome());
  });

  app.get("/lab/bakery-site/robots.txt", (_req, res) => {
    res.type("text/plain").send(labPages.bakeryRobots());
  });

  app.get("/lab/bakery-site/wholesale-notes", (_req, res) => {
    res.type("html").send(labPages.bakeryNotes());
  });

  app.get("/lab/trade-card/", (_req, res) => {
    res.type("html").send(labPages.tradeHome());
  });

  app.get("/lab/trade-card/north-quay-bakery", (_req, res) => {
    res.type("html").send(labPages.tradeCard());
  });

  app.get("/lab/invoice-chain", (_req, res) => {
    res.type("html").send(labPages.invoiceChain());
  });

  app.get("/lab/cloud-policy", (_req, res) => {
    res.type("html").send(labPages.cloudPolicy());
  });

  app.get("/lab/cloud-policy/bucket-policy.json", (_req, res) => {
    sendAsset(res, "bucket-policy.json", "application/json");
  });

  app.get("/lab/cloud-keyfile/", (_req, res) => {
    res.type("html").send(labPages.cloudKeyHome());
  });

  app.get("/lab/cloud-keyfile/readme.txt", (_req, res) => {
    res.type("text/plain").send("Deploy notes for the fictional bakery site.\n");
  });

  app.get("/lab/cloud-keyfile/cloud-keys.txt", (_req, res) => {
    sendAsset(res, "cloud-keys.txt", "text/plain; charset=utf-8");
  });

  app.get("/lab/mail-share", (_req, res) => {
    res.type("html").send(labPages.mailShare());
  });

  app.get("/lab/drive-share", (_req, res) => {
    res.type("html").send(labPages.driveShare());
  });

  app.get("/lab/password-spray", (_req, res) => {
    res.type("html").send(labPages.passwordSpray());
  });

  app.get("/lab/password-spray/spray.log", (_req, res) => {
    sendAsset(res, "spray.log", "text/plain; charset=utf-8");
  });

  app.get("/lab/mfa-push", (_req, res) => {
    res.type("html").send(labPages.mfaPush());
  });

  app.get("/lab/mfa-push/mfa.log", (_req, res) => {
    sendAsset(res, "mfa.log", "text/plain; charset=utf-8");
  });

  app.get("/lab/log-hunt", (_req, res) => {
    res.type("html").send(labPages.logHunt());
  });

  app.get("/lab/log-hunt/day.log", (_req, res) => {
    sendAsset(res, "day.log", "text/plain; charset=utf-8");
  });

  app.get("/lab/sample-triage", (_req, res) => {
    res.type("html").send(labPages.sampleTriage());
  });

  app.get("/lab/sample-triage/invoice-viewer.txt", (_req, res) => {
    sendAsset(res, "invoice-viewer.txt", "text/plain; charset=utf-8");
  });

  app.get("/lab/pocket-app", (_req, res) => {
    res.type("html").send(labPages.pocketApp());
  });

  app.get("/lab/pocket-app/strings.txt", (_req, res) => {
    sendAsset(res, "pocket-strings.txt", "text/plain; charset=utf-8");
  });

  app.get("/lab/help-bot", (_req, res) => {
    res.type("html").send(labPages.helpBot());
  });

  app.post("/lab/help-bot", (req, res) => {
    res.type("html").send(labPages.helpBot(simulateHelpBot(req.body?.prompt)));
  });

  app.get("/lab/campaign-mail", (_req, res) => {
    res.type("html").send(labPages.campaignMail());
  });

  app.get("/lab/campaign-mail/first-phish.eml", (_req, res) => {
    sendAsset(res, "harbour-phish.eml", "message/rfc822", "first-phish.eml");
  });

  app.get("/lab/campaign-login", (_req, res) => {
    res.type("html").send(labPages.campaignLogin());
  });

  app.get("/lab/campaign-mailbox", (_req, res) => {
    res.type("html").send(labPages.campaignMailbox());
  });

  app.get("/lab/campaign-invoice", (_req, res) => {
    res.type("html").send(labPages.campaignInvoice());
  });

  app.get("/lab/campaign-export", (_req, res) => {
    res.type("html").send(labPages.campaignExport());
  });

  app.get("/lab/campaign-export/orders.log", (_req, res) => {
    sendAsset(res, "harbour-orders.log", "text/plain; charset=utf-8", "orders.log");
  });

  app.get("/lab/campaign-cleanup", (_req, res) => {
    res.type("html").send(labPages.campaignCleanup());
  });

  app.get("/lab/campaign-timeline", (_req, res) => {
    res.type("html").send(labPages.campaignTimeline());
  });

  app.post("/lab/campaign-timeline", (req, res) => {
    const order = ["e1", "e2", "e3", "e4", "e5", "e6"].map((key) => clampText(req.body?.[key], 32));
    const ok = checkTimelineOrder(order);
    res.type("html").send(labPages.campaignTimeline(ok));
  });

  app.get("/lab/ce-firewall", (_req, res) => {
    res.type("html").send(labPages.ceFirewall());
  });
  app.get("/lab/ce-config", (_req, res) => {
    res.type("html").send(labPages.ceConfig());
  });
  app.get("/lab/ce-access", (_req, res) => {
    res.type("html").send(labPages.ceAccess());
  });
  app.get("/lab/ce-malware", (_req, res) => {
    res.type("html").send(labPages.ceMalware());
  });
  app.get("/lab/ce-updates", (_req, res) => {
    res.type("html").send(labPages.ceUpdates());
  });
  app.get("/lab/gdpr-contain", (_req, res) => {
    res.type("html").send(labPages.gdprContain());
  });
  app.get("/lab/gdpr-risk", (_req, res) => {
    res.type("html").send(labPages.gdprRisk());
  });
  app.get("/lab/gdpr-record", (_req, res) => {
    res.type("html").send(labPages.gdprRecord());
  });
  app.get("/lab/gdpr-notify", (_req, res) => {
    res.type("html").send(labPages.gdprNotify());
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

function sendAsset(res, filename, type, downloadName) {
  const filePath = path.join(assetsDir, filename);
  if (!filePath.startsWith(assetsDir) || !fs.existsSync(filePath)) {
    res.status(404).type("text").send("Asset missing.");
    return;
  }
  res.type(type);
  if (downloadName) {
    res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
  }
  res.sendFile(filePath);
}

function sendBucketFile(res, name) {
  const body = labPages.bucketFile(name);
  if (!body) {
    res.status(404).type("text").send("Not found.");
    return;
  }
  res.type("text/plain; charset=utf-8").send(body);
}
