// AMA Hub — Monthly Leaderboard + Top-5 Prize Payout
// At month-end: top 5 best-scores per game receive AMA from treasury.
// Best score of month = highest single-game score per user during the month.

const fs = require("fs");
const path = require("path");
const amaHubStore = require("./ama-hub-store");
const amaHubWallet = require("./ama-hub-wallet");
const { writeAtomic } = require("./lib/safe-fs");

const ROOT = path.join(__dirname, "data", "ama-hub");
const MONTHLY_DIR = path.join(ROOT, "monthly");
const PAYOUTS_DIR = path.join(ROOT, "payouts");
fs.mkdirSync(MONTHLY_DIR, { recursive: true });
fs.mkdirSync(PAYOUTS_DIR, { recursive: true });

const PRIZES = [100, 50, 25, 10, 5];          // 1st..5th place AMA
const GAMES = ["snake", "duckhunt"];
const ADMIN_USERS = new Set();     // exclude from prize pool (empty = no exclusions)

function monthKey(date) { return date.toISOString().slice(0, 7); }
function thisMonth() { return monthKey(new Date()); }
function lastMonth() {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() - 1);
  return monthKey(d);
}
function safe(s) { return String(s).replace(/[^a-zA-Z0-9_-]/g, "_"); }
function fileFor(month, game) { return path.join(MONTHLY_DIR, `${safe(month)}-${safe(game)}.json`); }
function payoutFileFor(month) { return path.join(PAYOUTS_DIR, `${safe(month)}.json`); }

function loadMonth(month, game) {
  try { return JSON.parse(fs.readFileSync(fileFor(month, game), "utf8")); } catch {}
  return { month, game, scores: {} };
}
function saveMonth(data) {
  writeAtomic(fileFor(data.month, data.game), JSON.stringify(data, null, 2), 0o644);
}

// Record a score for THIS month — only stored if it beats the user's previous best
function recordScore(userId, game, score) {
  if (!GAMES.includes(game)) return null;
  if (ADMIN_USERS.has(String(userId).toLowerCase())) return null;
  if (!Number.isFinite(score) || score < 0) return null;
  const data = loadMonth(thisMonth(), game);
  const prev = data.scores[userId];
  if (!prev || score > prev.score) {
    data.scores[userId] = { score, ts: Date.now() };
    saveMonth(data);
    return { newBest: true, previous: prev?.score || 0, score };
  }
  return { newBest: false, current: prev.score, attempted: score };
}

function getTopN(month, game, n = 5) {
  const data = loadMonth(month, game);
  return Object.entries(data.scores)
    .map(([userId, info]) => ({ userId, ...info }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}
function getCurrentTopN(game, n = 5) { return getTopN(thisMonth(), game, n); }

function isPaidOut(month) { return fs.existsSync(payoutFileFor(month)); }
function getPayout(month) {
  try { return JSON.parse(fs.readFileSync(payoutFileFor(month), "utf8")); } catch { return null; }
}

async function runPayoutForMonth(month) {
  if (isPaidOut(month)) return { ok: false, error: "already paid out", month, existing: getPayout(month) };
  const result = { month, ts: new Date().toISOString(), games: {} };
  for (const game of GAMES) {
    const top = getTopN(month, game, 5);
    const payouts = [];
    for (let i = 0; i < top.length; i++) {
      const winner = top[i];
      const prize = PRIZES[i];
      const wallet = amaHubStore.getWallet(winner.userId);
      const entry = { rank: i + 1, userId: winner.userId, score: winner.score, prize, walletAddress: wallet.walletAddress || null };
      if (!wallet.walletAddress) {
        entry.error = "no wallet connected";
      } else {
        const send = await amaHubWallet.sendTransfer(wallet.walletAddress, prize);
        if (send.ok) entry.txHash = send.txHash;
        else entry.error = send.error;
      }
      payouts.push(entry);
      console.log(`[ama-hub-monthly] ${game} #${i+1} ${winner.userId} score=${winner.score} prize=${prize} → ${entry.txHash || entry.error}`);
    }
    result.games[game] = payouts;
  }
  writeAtomic(payoutFileFor(month), JSON.stringify(result, null, 2), 0o600);
  console.log(`[ama-hub-monthly] payout for ${month} complete`);
  return { ok: true, ...result };
}

// Lazy: checks if last month was paid out; if not, runs it
async function maybeRunPayout() {
  const lm = lastMonth();
  if (!isPaidOut(lm)) {
    console.log(`[ama-hub-monthly] last month ${lm} not paid out — running`);
    return await runPayoutForMonth(lm);
  }
  return null;
}

module.exports = {
  PRIZES, GAMES, ADMIN_USERS,
  thisMonth, lastMonth,
  recordScore, getCurrentTopN, getTopN,
  isPaidOut, getPayout, runPayoutForMonth, maybeRunPayout,
};
