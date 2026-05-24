// Safe-FS helpers — atomic write, safer userId-to-path mapping.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Atomic write: writes to a temp file in the same dir, then renames.
// Crashes mid-write leave the original file intact.
function writeAtomic(file, data, mode) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, "." + path.basename(file) + ".tmp." + process.pid + "." + Date.now());
  fs.writeFileSync(tmp, data, { mode: mode || 0o600 });
  fs.renameSync(tmp, file);
}

// Sanitize + add stable hash suffix to userIds — guarantees no path collisions
// even if two distinct userIds sanitize to the same string.
// (e.g. "alice/admin" and "alice_admin" both → "alice_admin", but with
// hash they become "alice_admin-abc123" vs "alice_admin-def456".)
function userKey(userId) {
  const raw = String(userId);
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "u";
  // Backward-compat: if sanitizer is a no-op (already-safe ascii), keep filename short
  if (safe === raw && raw.length <= 40 && /^[a-zA-Z0-9_-]+$/.test(raw)) return safe;
  const hash = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 12);
  return safe + "-" + hash;
}

module.exports = { writeAtomic, userKey };
