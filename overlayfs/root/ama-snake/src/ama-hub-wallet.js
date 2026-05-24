// AMA Hub treasury wallet — server-side custody for game prize pools.
// Generates one BLS12-381 keypair on first run, persists at data/ama-hub/hub-wallet.json (mode 0600, gitignored).
// Provides: getHubAddress, getOnchainBalance, listIncomingTxs, sendTransfer.
//
// Uses @amadeus-protocol/sdk (ESM) via dynamic import bridge.

const fs = require("fs");
const path = require("path");

const HUB_FILE = path.join(__dirname, "data", "ama-hub", "hub-wallet.json");
const RPC_URL = "https://mainnet-rpc.ama.one/api";

let _sdkPromise;
function sdk() {
  if (!_sdkPromise) _sdkPromise = import("@amadeus-protocol/sdk");
  return _sdkPromise;
}

let _client = null;
let _hub = null;

async function ensureHub() {
  if (_hub && _client) return;
  const s = await sdk();
  _client = new s.AmadeusSDK({ baseUrl: RPC_URL, timeout: 30000 });
  if (!fs.existsSync(HUB_FILE)) {
    const kp = s.generateKeypair();
    fs.mkdirSync(path.dirname(HUB_FILE), { recursive: true });
    fs.writeFileSync(HUB_FILE, JSON.stringify({
      address: kp.publicKey,
      privateKey: kp.privateKey,
      createdAt: new Date().toISOString(),
    }, null, 2), { mode: 0o600 });
    fs.chmodSync(HUB_FILE, 0o600);
    console.log(`[ama-hub-wallet] Generated new hub keypair. Address: ${kp.publicKey}`);
  }
  _hub = JSON.parse(fs.readFileSync(HUB_FILE, "utf8"));
}

async function getHubAddress() {
  await ensureHub();
  return _hub.address;
}

async function getOnchainBalance(address) {
  await ensureHub();
  if (!address) return 0;
  try {
    const bal = await _client.wallet.getBalance(address, "AMA");
    return bal?.balance?.float || 0;
  } catch {
    return 0;
  }
}

// List incoming "recv" transfers via mainnet RPC
async function listIncomingTxs(limit = 50) {
  await ensureHub();
  // Use MCP get_transaction_history — gives a consistent transaction shape
  try {
    const r = await fetch("https://mcp.ama.one", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "tools/call",
        params: { name: "get_transaction_history", arguments: { address: _hub.address, limit } },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const j = await r.json();
    const list = JSON.parse(j.result.content[0].text);
    return (Array.isArray(list) ? list : [])
      .filter((t) => t.metadata?.tx_event === "recv" && t.tx?.action?.function === "transfer")
      .map((t) => ({
        txHash: t.hash,
        height: t.metadata?.entry_height,
        fromAddress: extractFromAddress(t.tx),
        amount: parseInt(t.tx?.action?.args?.[1] || "0") / 1e9,
      }))
      .filter((e) => e.txHash && e.fromAddress && e.amount > 0);
  } catch (e) {
    throw new Error(`listIncomingTxs failed: ${e.message}`);
  }
}

function extractFromAddress(tx) {
  if (!tx) return null;
  const signers = tx.signers;
  if (Array.isArray(signers) && signers.length > 0) return signers[0];
  if (tx.signer) return tx.signer;
  if (tx.from) return tx.from;
  return null;
}

async function sendTransfer(toAddress, amount) {
  await ensureHub();
  const amt = Number(amount);
  // Defensive: never pay to ourselves
  if (toAddress === _hub.address) return { ok: false, error: "refusing to pay treasury → treasury" };
  if (!toAddress || typeof toAddress !== "string") return { ok: false, error: "invalid recipient" };
  if (!Number.isFinite(amt) || amt <= 0) return { ok: false, error: "invalid amount" };
  // Treasury balance pre-check (best-effort) — prevents stuck payouts when funds short
  try {
    const bal = await getOnchainBalance(_hub.address);
    // Reserve 0.5 AMA buffer for chain fee
    if (bal + 0.0001 < amt + 0.5) {
      return { ok: false, error: `treasury low: balance ${bal} AMA < ${amt + 0.5} needed (incl. fee buffer)` };
    }
  } catch (e) {
    // Don't block on balance-check failure — chain can still accept the tx
    console.warn("[ama-hub] treasury balance check failed:", e.message);
  }
  const s = await sdk();
  try {
    const builder = new s.TransactionBuilder(_hub.privateKey);
    const { txHash, txPacked } = builder.transfer({
      recipient: toAddress,
      amount: amt,
      symbol: "AMA",
    });
    const result = await _client.transaction.submit(txPacked);
    return { ok: true, txHash, result };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

// Submit a tx that was signed by the user's Amadeus Wallet extension
// txPackedArr is a plain JS Array of byte values (browser-friendly transport)
async function submitSignedTx(txPackedArr) {
  await ensureHub();
  try {
    const bytes = txPackedArr instanceof Uint8Array ? txPackedArr : new Uint8Array(txPackedArr);
    // submit() works (~200ms). submitAndWait() returns HTTP 520 from AMA infra (verified 2026-05-10).
    // We accept the tx into mempool here; verifyPaymentTx() polls transaction.get() for confirmation.
    const result = await _client.transaction.submit(bytes);
    if (result?.error && result.error !== "ok") {
      return { ok: false, error: "chain rejected tx: " + result.error, result };
    }
    const txHash = result?.hash || result?.txHash || result?.tx_hash || null;
    if (!txHash) return { ok: false, error: "submit returned no txHash", result };
    return { ok: true, txHash, result };
  } catch (e) {
    const msg = e.message || String(e);
    if (msg.includes("520") || msg.includes("502") || msg.includes("503") || msg.includes("504")) {
      return { ok: false, error: "AMA chain temporarily unreachable (HTTP " + (msg.match(/5\d\d/)?.[0] || "5xx") + ") — try again in a moment" };
    }
    return { ok: false, error: msg };
  }
}

// Fetch a tx by hash to verify contents on-chain
async function getTransaction(txHash) {
  await ensureHub();
  try {
    const tx = await _client.transaction.get(txHash);
    return { ok: true, tx };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

// Verify that a confirmed tx is a Coin/transfer FROM expectedSigner TO treasury
// for AT LEAST expectedAmount AMA. Polls until indexed or 10s timeout.
async function verifyPaymentTx(txHash, expectedSigner, expectedAmount) {
  await ensureHub();
  if (!txHash || !expectedSigner || !(expectedAmount > 0)) {
    return { ok: false, error: "missing args" };
  }
  let tx = null;
  // Poll up to 60s — AMA-Chain indexing can be slow under load
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try {
      const r = await _client.transaction.get(txHash);
      tx = r?.tx || r?.transaction || r;
      if (tx) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!tx) return { ok: false, error: "tx submitted but chain not confirmed within 60s — try again. txHash: " + txHash };

  // Various RPC shapes: try a few paths
  const action = tx.action || tx.tx?.action || tx.transaction?.action;
  const fn = action?.function || action?.method || action?.fn;
  const args = action?.args || [];
  const signers = tx.signers || tx.tx?.signers || tx.transaction?.signers || [];
  const signer = tx.signer || tx.tx?.signer || tx.transaction?.signer || (Array.isArray(signers) ? signers[0] : signers);

  if (fn !== "transfer") return { ok: false, error: "not a Coin/transfer tx (fn=" + fn + ")" };
  const recipient = args[0];
  const amountAtomic = String(args[1] || "0");
  const symbol = args[2];
  if (recipient !== _hub.address) return { ok: false, error: "recipient mismatch (got " + String(recipient).slice(0, 12) + "…, want treasury)" };
  if (symbol && symbol !== "AMA") return { ok: false, error: "wrong symbol: " + symbol };
  const amount = parseInt(amountAtomic) / 1e9;
  if (!(amount >= expectedAmount * 0.999)) return { ok: false, error: "amount " + amount + " < expected " + expectedAmount };
  if (signer !== expectedSigner) return { ok: false, error: "signer mismatch (signed by " + String(signer).slice(0, 12) + "…, expected your wallet)" };
  return { ok: true, amount, signer, recipient };
}

module.exports = {
  ensureHub, getHubAddress, getOnchainBalance, listIncomingTxs,
  sendTransfer, submitSignedTx, getTransaction, verifyPaymentTx,
};
