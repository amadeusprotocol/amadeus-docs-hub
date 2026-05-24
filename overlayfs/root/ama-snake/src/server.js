// ama-snake — standalone AMA Hub agent.
// Extracted from the AMA Hub monorepo. Mounts the agent's UI page and the
// API routes specific to this agent. Identity comes from express-session.
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const axios = require("axios");

const PORT = parseInt(process.env.PORT, 10) || 80;
// Bind address — defaults to "::" so we listen on all interfaces, IPv4 and
// IPv6 (dual-stack), rather than just localhost. Override with ADDRESS.
const ADDRESS = process.env.ADDRESS || "::";
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, sameSite: "strict", secure: process.env.HTTPS === "true" },
}));

// Minimal per-session identity. In the Hub, identity comes from Firebase +
// the Amadeus Wallet extension. Standalone uses a stable per-session
// "player-XXXX" identity so per-user state and leaderboards work.
app.use((req, res, next) => {
  if (!req.session.user) {
    const u = String(req.query.u || "").trim();
    req.session.user = { username: /^[a-zA-Z0-9_-]{3,32}$/.test(u) ? u : "player-" + crypto.randomBytes(3).toString("hex") };
  }
  next();
});

// ── Helper stubs (replicate the ones the Hub server.js provides) ───────────
function requireAdmin(req, res, next) {
  const u = req.session?.user?.username || "";
  if (String(u).toLowerCase() === "tomahawk") return next();
  return res.status(403).json({ ok: false, error: "admin only" });
}

const _overviewCache = new Map();
async function cachedJson(key, ttlMs, fn) {
  const hit = _overviewCache.get(key);
  if (hit && Date.now() - hit.ts < ttlMs) return hit.value;
  const value = await fn();
  _overviewCache.set(key, { ts: Date.now(), value });
  return value;
}

async function proxyApi(targetUrl, req, res) {
  // In the Hub deploy, this proxies admin requests to an external bot
  // container (Hyperbot, Polybot, Saladbot, etc.). Standalone, those
  // containers do not exist, so this returns a 503 until you wire one up.
  res.status(503).json({ ok: false, error: "external bot container not configured for standalone deploy" });
}

function gateBot(botKey, renderFn) {
  // Hub version checks credStore.hasCreds before letting the user in.
  // Standalone version always renders the page; configure credentials in
  // Bot Setup once the page is open.
  return (req, res) => {
    res.set("Cache-Control", "no-store");
    return res.type("html").send(renderFn(req.session.user));
  };
}

function gateMining(renderFn) {
  // Hub version allows either a Hub session OR a mining_session cookie (so
  // external rig operators can sign up without a full Hub account).
  // Standalone keeps it simple: render if the session has a user.
  return (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!req.session?.user) return res.redirect("/mining/login");
    return res.type("html").send(renderFn(req.session.user));
  };
}

const { snakePage } = require("./pages/snake");
const amaHubWallet = require("./ama-hub-wallet");
const amaHubStore = require("./ama-hub-store");
const amaHubMonthly = require("./ama-hub-monthly");
const amaHubRewards = require("./ama-hub-rewards");
const safeFs = require("./lib/safe-fs");
const shared = require("./pages/shared");

// ── UI ─────────────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.redirect("/snake"));
app.get("/snake", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.type("html").send(snakePage(req.session.user));
});

// ── Agent routes (extracted from the AMA Hub server.js) ────────────────────
app.get("/api/snake/scores", (req, res) => {
  const all = loadSnakeScores().sort((a, b) => b.score - a.score);
  res.json({ scores: all.slice(0, 50) });
});

app.post("/api/snake/start", async (req, res) => {
  const userId = req.session?.user?.username || "guest";
  const demo = ADMIN_DEMO_USERS.has(String(userId).toLowerCase());
  if (!checkGameStartRl(userId, "snake")) return res.status(429).json({ ok: false, error: "slow down — wait a few seconds before starting again" });
  if (demo) {
    const gameId = newGameId();
    activeSnakeGames.set(userId, { startTs: Date.now(), gameId });
    return res.json({ ok: true, demo: true, gameId, cost: SNAKE_COST_AMA });
  }
  const txPacked = req.body?.txPacked;
  if (!Array.isArray(txPacked)) return res.status(400).json({ ok: false, error: "missing signed payment tx" });
  const wallet = amaHubStore.getWallet(userId);
  if (!wallet.walletAddress) return res.status(400).json({ ok: false, error: "connect wallet first" });
  const submit = await amaHubWallet.submitSignedTx(txPacked);
  if (!submit.ok) return res.status(400).json({ ok: false, error: "payment tx failed: " + submit.error });
  if (usedPaymentTxHashes.has(submit.txHash)) return res.status(400).json({ ok: false, error: "this payment tx was already used" });
  const verify = await amaHubWallet.verifyPaymentTx(submit.txHash, wallet.walletAddress, SNAKE_COST_AMA);
  if (!verify.ok) return res.status(400).json({ ok: false, error: "payment verification failed: " + verify.error, txHash: submit.txHash });
  markTxUsed(submit.txHash);
  const gameId = newGameId();
  activeSnakeGames.set(userId, { startTs: Date.now(), gameId, paymentTxHash: submit.txHash });
  res.json({ ok: true, demo: false, gameId, cost: SNAKE_COST_AMA, paymentTxHash: submit.txHash });
});

app.post("/api/snake/end", async (req, res) => {
  const userId = req.session?.user?.username || "guest";
  const demo = ADMIN_DEMO_USERS.has(String(userId).toLowerCase());
  const score = parseInt(req.body?.score, 10);
  const gameId = String(req.body?.gameId || "");
  if (!Number.isFinite(score) || score < 0 || score > 10000) return res.status(400).json({ ok: false, error: "invalid score" });

  const active = activeSnakeGames.get(userId);
  if (!demo) {
    if (!active || active.gameId !== gameId) return res.status(400).json({ ok: false, error: "no active game — call /start first" });
    if (Date.now() - active.startTs < 1500) return res.status(400).json({ ok: false, error: "game too short" });
  }
  activeSnakeGames.delete(userId);

  // Record score for monthly leaderboard (best-of-month per user, top-5 paid at month end)
  let monthly = null;
  if (!demo) monthly = amaHubMonthly.recordScore(userId, "snake", score);

  // Save to all-time leaderboard (cosmetic, top scores ever)
  const all = loadSnakeScores();
  const entry = { user: userId, score, ts: Date.now() };
  all.push(entry);
  all.sort((a, b) => b.score - a.score);
  if (all.length > 200) all.length = 200;
  saveSnakeScores(all);
  const userBest = all.filter(s => s.user === userId && s !== entry).reduce((m, s) => Math.max(m, s.score), 0);

  if (!demo) {
    amaHubStore.recordGame(userId, { game: "snake", cost: SNAKE_COST_AMA, score, paymentTxHash: active?.paymentTxHash });
    if (score >= 10) amaHubRewards.pushActivity({ type: "snake", userId, score });
  }

  res.json({ ok: true, demo, score, monthly, newBest: score > userBest });
});

app.post("/api/snake/score", (req, res) => {
  const score = parseInt(req.body?.score, 10);
  const user = req.session?.user?.username || "guest";
  if (!Number.isFinite(score) || score < 0) return res.json({ ok: false, error: "invalid" });
  const all = loadSnakeScores();
  const entry = { user, score, ts: Date.now() };
  all.push(entry);
  all.sort((a, b) => b.score - a.score);
  if (all.length > 200) all.length = 200;
  saveSnakeScores(all);
  res.json({ ok: true, rank: all.findIndex(s => s === entry) + 1, newBest: false });
});

const server = app.listen(PORT, ADDRESS, () => {
  const a = server.address();
  console.log(`[ama-snake] listening on ${a.family} ${a.address}:${a.port} — open http://localhost:${PORT}/snake`);
});
