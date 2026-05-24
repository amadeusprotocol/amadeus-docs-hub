# ama-snake

Pay-per-play Snake on the Amadeus chain. Monthly top-5 prize pool.

This agent is part of the **[AMA Hub](https://ama.one)** ecosystem. It can run
standalone (single Docker container) or be deployed as a Hub agent template
where each Hub user gets their own micro-VM running this service.

## What it does

Player signs a 1 AMA Coin/transfer to the hub treasury before each game opens. Best-of-month per player is tracked; top 5 receive the prize pool via on-chain transfer at month end.

## Architecture

```
src/
  server.js              Express + session + this agent's routes
  pages/snake.js                Server-rendered HTML UI

  pages/shared.js        Navbar + base CSS
  lib/safe-fs.js         Atomic writes
```

State persists to `data/` (gitignored). The container survives restarts via
the named Docker volume mounted at `/app/data`.

## Install & run

```bash
git clone <this-repo> ama-snake
cd ama-snake
cp .env.example .env
# edit .env — set SESSION_SECRET (and CRED_MASTER_KEY if applicable)
npm install
npm start
```

Or with Docker:

```bash
docker compose up -d --build
docker compose logs -f
```

Then open `http://localhost/snake`.

## Environment

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `80` | HTTP listen port |
| `ADDRESS` | `::` | Bind address — defaults to all interfaces (IPv4 + IPv6 dual-stack) |
| `SESSION_SECRET` | — | **Required** — 32-byte hex string |
| `HTTPS` | `false` | Set `true` behind HTTPS reverse proxy |

| `AMA_RPC_URL` | `https://mainnet-rpc.ama.one/api` | Amadeus mainnet RPC |

## Security posture

- **Per-session identity** via `express-session`; in production the Hub
  layer provides Firebase + Amadeus Wallet auth.
- **httpOnly + sameSite=strict** cookies; `secure` auto-enabled with `HTTPS=true`.
- **Atomic state writes** via `lib/safe-fs.js`.

- **On-chain payment verification** for every paid game start — server submits the user-signed tx, polls for confirmation, validates recipient / symbol / amount / signer before opening the session. Replay-block on payment-tx hashes.

## Disclaimer

This software is provided as-is, with no warranty. Operating a Hub agent
implies responsibility for the credentials, the host VM, and any user funds
passing through it. Review the code and the security-posture section before
exposing the service publicly.
