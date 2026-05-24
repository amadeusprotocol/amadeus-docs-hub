// AMA Hub Rewards — onboarding bonus + activity feed
// Tracks: per-user one-time onboarding gift, recent activity stream for dashboard.

const fs = require("fs");
const path = require("path");
const amaHubStore = require("./ama-hub-store");
const amaHubWallet = require("./ama-hub-wallet");
const { writeAtomic, userKey } = require("./lib/safe-fs");

const ROOT = path.join(__dirname, "data", "ama-hub");
const ACTIVITY_FILE = path.join(ROOT, "activity.json");
const REWARDS_DIR = path.join(ROOT, "rewards");
const CLAIMED_INDEX_FILE = path.join(ROOT, "onboarding-claimed.json");
fs.mkdirSync(REWARDS_DIR, { recursive: true });

const ONBOARDING_BONUS_AMA = 5;          // one-time gift on first wallet connect
const ACTIVITY_LIMIT = 50;
const ADMIN_USERS = new Set();

function userRewardsFile(userId) {
  return path.join(REWARDS_DIR, userKey(userId) + ".json");
}
function loadRewards(userId) {
  try { return JSON.parse(fs.readFileSync(userRewardsFile(userId), "utf8")); } catch {}
  return { userId, onboardingClaimed: false, onboardingTxHash: null };
}
function saveRewards(state) {
  writeAtomic(userRewardsFile(state.userId), JSON.stringify(state, null, 2), 0o600);
}

// Append-only global index of claimed (userId + walletAddress) pairs.
// Survives even if per-user reward file is deleted/corrupted, and prevents
// the same wallet from claiming under different userIds.
function loadClaimedIndex() {
  try { return JSON.parse(fs.readFileSync(CLAIMED_INDEX_FILE, "utf8")); } catch { return []; }
}
function saveClaimedIndex(arr) {
  writeAtomic(CLAIMED_INDEX_FILE, JSON.stringify(arr, null, 2), 0o600);
}
function isClaimedGlobally(userId, walletAddress) {
  const list = loadClaimedIndex();
  return list.some((e) => e.userId === userId || e.walletAddress === walletAddress);
}
function markClaimedGlobally(entry) {
  const list = loadClaimedIndex();
  list.push(entry);
  saveClaimedIndex(list);
}

// One-time onboarding bonus: 5 AMA sent to a freshly connected wallet
async function claimOnboardingBonus(userId) {
  if (ADMIN_USERS.has(String(userId).toLowerCase())) return { ok: false, error: "admin not eligible" };
  const wallet = amaHubStore.getWallet(userId);
  if (!wallet.walletAddress) return { ok: false, error: "connect wallet first" };
  // Double-check: per-user file AND global claimed-set
  const r = loadRewards(userId);
  if (r.onboardingClaimed) return { ok: false, error: "already claimed", txHash: r.onboardingTxHash };
  if (isClaimedGlobally(userId, wallet.walletAddress)) {
    // Repair per-user file to mirror global truth
    r.onboardingClaimed = true;
    saveRewards(r);
    return { ok: false, error: "this wallet or account already claimed the bonus" };
  }
  const send = await amaHubWallet.sendTransfer(wallet.walletAddress, ONBOARDING_BONUS_AMA);
  if (!send.ok) return { ok: false, error: "treasury send failed: " + send.error };
  r.onboardingClaimed = true;
  r.onboardingTxHash = send.txHash;
  r.onboardingTs = Date.now();
  saveRewards(r);
  markClaimedGlobally({ userId, walletAddress: wallet.walletAddress, txHash: send.txHash, ts: r.onboardingTs });
  pushActivity({ type: "onboarding", userId, amount: ONBOARDING_BONUS_AMA, txHash: send.txHash });
  return { ok: true, amount: ONBOARDING_BONUS_AMA, txHash: send.txHash };
}

function getRewardsState(userId) {
  const r = loadRewards(userId);
  const wallet = amaHubStore.getWallet(userId);
  const isAdmin = ADMIN_USERS.has(String(userId).toLowerCase());
  // Available iff: not admin, not flagged in user-file, not in global claimed-index
  const blockedByGlobal = wallet.walletAddress ? isClaimedGlobally(userId, wallet.walletAddress) : false;
  return {
    onboardingClaimed: r.onboardingClaimed || blockedByGlobal,
    onboardingAvailable: !isAdmin && !r.onboardingClaimed && !blockedByGlobal && !!wallet.walletAddress,
    onboardingAmount: ONBOARDING_BONUS_AMA,
  };
}

// ── Activity Feed ─────────────────────────────────────────────────
function loadActivity() {
  try { return JSON.parse(fs.readFileSync(ACTIVITY_FILE, "utf8")); } catch { return []; }
}
function saveActivity(arr) {
  writeAtomic(ACTIVITY_FILE, JSON.stringify(arr, null, 2), 0o644);
}
function pushActivity(event) {
  const list = loadActivity();
  // Look up the user's wallet for display — fallback to userId if not connected
  const enriched = { ts: Date.now(), ...event };
  if (event.userId && !event.walletAddress) {
    try { enriched.walletAddress = amaHubStore.getWallet(event.userId).walletAddress || null; } catch {}
  }
  list.unshift(enriched);
  if (list.length > ACTIVITY_LIMIT) list.length = ACTIVITY_LIMIT;
  saveActivity(list);
}
function getActivity(limit = 20) {
  const list = loadActivity();
  return list.slice(0, limit);
}

module.exports = {
  ONBOARDING_BONUS_AMA,
  claimOnboardingBonus, getRewardsState,
  pushActivity, getActivity,
};
