// AMA Hub Store — single source of truth for per-user wallet + casino balance + history.
// Per-user file at data/ama-hub/users/<userId>.json (mode 0600).
// Tracks: connected on-chain wallet, internal casino balance (AMA), deposit/withdraw/game history.

const fs = require("fs");
const path = require("path");
const { writeAtomic, userKey } = require("./lib/safe-fs");

const ROOT = path.join(__dirname, "data", "ama-hub");
const USERS_DIR = path.join(ROOT, "users");
const PROCESSED_FILE = path.join(ROOT, "processed-deposits.json");
fs.mkdirSync(USERS_DIR, { recursive: true });

function userFile(userId) {
  return path.join(USERS_DIR, userKey(userId) + ".json");
}

function loadUser(userId) {
  try { return JSON.parse(fs.readFileSync(userFile(userId), "utf8")); } catch {}
  return {
    userId,
    walletAddress: null,
    connectedAt: null,
    casinoBalance: 0,
    depositHistory: [],
    withdrawHistory: [],
    gameHistory: [],
  };
}

function saveUser(state) {
  writeAtomic(userFile(state.userId), JSON.stringify(state, null, 2));
}

// ── Wallet ───────────────────────────────────────────────────
function getWallet(userId) {
  const s = loadUser(userId);
  return { walletAddress: s.walletAddress, connectedAt: s.connectedAt };
}

const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{60,80}$/;
function setWallet(userId, address) {
  if (!address || !ADDRESS_RE.test(address)) return { ok: false, error: "Invalid AMA address (expected 60–80 char Base58)" };
  // Reject the treasury address — would short-circuit reward payouts to itself
  try {
    const treasuryFile = path.join(ROOT, "hub-wallet.json");
    if (fs.existsSync(treasuryFile)) {
      const treas = JSON.parse(fs.readFileSync(treasuryFile, "utf8"));
      if (treas.address === address) return { ok: false, error: "This is the treasury address — connect your own wallet" };
    }
  } catch {}
  const existing = findUserByAddress(address);
  if (existing && existing !== userId) return { ok: false, error: "This wallet is already linked to another account" };
  const s = loadUser(userId);
  s.walletAddress = address;
  s.connectedAt = Date.now();
  saveUser(s);
  return { ok: true, walletAddress: address };
}

function disconnectWallet(userId) {
  const s = loadUser(userId);
  s.walletAddress = null;
  s.connectedAt = null;
  saveUser(s);
  return { ok: true };
}

function findUserByAddress(address) {
  if (!address) return null;
  if (!fs.existsSync(USERS_DIR)) return null;
  for (const f of fs.readdirSync(USERS_DIR)) {
    if (!f.endsWith(".json")) continue;
    try {
      const s = JSON.parse(fs.readFileSync(path.join(USERS_DIR, f), "utf8"));
      if (s.walletAddress === address) return s.userId;
    } catch {}
  }
  return null;
}

// ── Balance ──────────────────────────────────────────────────
function getBalance(userId) {
  const s = loadUser(userId);
  return { ama: Number(s.casinoBalance) || 0 };
}

function debit(userId, amount, reason) {
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) return { ok: false, error: "invalid amount" };
  const s = loadUser(userId);
  const have = Number(s.casinoBalance) || 0;
  if (have < amt) return { ok: false, error: "insufficient balance", have };
  s.casinoBalance = have - amt;
  saveUser(s);
  return { ok: true, balance: s.casinoBalance };
}

function credit(userId, amount, reason) {
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) return { ok: false, error: "invalid amount" };
  const s = loadUser(userId);
  s.casinoBalance = (Number(s.casinoBalance) || 0) + amt;
  saveUser(s);
  return { ok: true, balance: s.casinoBalance };
}

// ── Deposit dedup ────────────────────────────────────────────
function isDepositProcessed(txHash) {
  if (!txHash) return false;
  try {
    const set = JSON.parse(fs.readFileSync(PROCESSED_FILE, "utf8"));
    return Array.isArray(set) && set.includes(txHash);
  } catch { return false; }
}

function markDepositProcessed(txHash) {
  if (!txHash) return;
  let set = [];
  try { set = JSON.parse(fs.readFileSync(PROCESSED_FILE, "utf8")); } catch {}
  if (!Array.isArray(set)) set = [];
  if (set.includes(txHash)) return;
  set.push(txHash);
  if (set.length > 5000) set = set.slice(-5000);
  fs.mkdirSync(path.dirname(PROCESSED_FILE), { recursive: true });
  fs.writeFileSync(PROCESSED_FILE, JSON.stringify(set, null, 2));
}

function recordDeposit(userId, deposit) {
  const s = loadUser(userId);
  s.depositHistory = s.depositHistory || [];
  s.depositHistory.unshift({ ts: Date.now(), ...deposit });
  if (s.depositHistory.length > 200) s.depositHistory = s.depositHistory.slice(0, 200);
  s.casinoBalance = (Number(s.casinoBalance) || 0) + Number(deposit.amount);
  saveUser(s);
  markDepositProcessed(deposit.txHash);
  return s.casinoBalance;
}

function recordWithdraw(userId, withdraw) {
  const s = loadUser(userId);
  s.withdrawHistory = s.withdrawHistory || [];
  s.withdrawHistory.unshift({ ts: Date.now(), ...withdraw });
  if (s.withdrawHistory.length > 200) s.withdrawHistory = s.withdrawHistory.slice(0, 200);
  saveUser(s);
}

function recordGame(userId, game) {
  const s = loadUser(userId);
  s.gameHistory = s.gameHistory || [];
  s.gameHistory.unshift({ ts: Date.now(), ...game });
  if (s.gameHistory.length > 200) s.gameHistory = s.gameHistory.slice(0, 200);
  saveUser(s);
}

function getHistory(userId) {
  const s = loadUser(userId);
  return {
    deposits: s.depositHistory || [],
    withdrawals: s.withdrawHistory || [],
    games: s.gameHistory || [],
  };
}

module.exports = {
  loadUser, saveUser,
  getWallet, setWallet, disconnectWallet, findUserByAddress,
  getBalance, debit, credit,
  isDepositProcessed, markDepositProcessed,
  recordDeposit, recordWithdraw, recordGame, getHistory,
};
