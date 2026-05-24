const { baseCSS, navbar } = require("./shared");

const AMA_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M31.97 0L59.66 16v32L31.97 64 4.28 48V16L31.97 0Z" fill="black"/><path d="M30.93 32.68L6.09 18.3v28.58l5.95 3.43V29.18l12 7.33v20.74l6.88 3.99V32.68Z" fill="#00F0DE"/><path d="M24.63 50.46L11.48 42.97l.03-7.17 13.12 7.53v7.13Z" fill="#00F0DE"/><path d="M32.93 32.68l24.83-14.38v28.58l-5.95 3.43V29.18l-12 7.33v20.74l-6.88 3.99V32.68Z" fill="#00F0DE"/><path d="M39.23 50.46l13.15-7.49-.03-7.17-13.12 7.53v7.13Z" fill="#00F0DE"/><path d="M56.91 16.47l-6.44 3.79L31.39 9.23l5.52 7.58-3.22 1.84L18.98 15.78l19.54 11.38-6.55 3.68L7.25 16.47l11.19-6.51 7.77 1.79L22.34 7.69l9.63-5.6 24.94 14.38Z" fill="#00F0DE"/></svg>`;

function snakePage(user) {
  const amaLogoData = "data:image/svg+xml;base64," + Buffer.from(AMA_LOGO_SVG).toString("base64");
  return `<!DOCTYPE html><html><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>greifbot — Snake</title>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Space+Grotesk:wght@400;600;700&family=Fira+Code&display=swap" rel="stylesheet">
<style>${baseCSS()}
  body { background:
    radial-gradient(ellipse at top, rgba(0,240,222,0.05) 0%, transparent 60%),
    radial-gradient(ellipse at bottom, rgba(16,185,129,0.04) 0%, transparent 50%),
    #0a0e17;
  }
  .page { max-width: 1300px; margin: 0 auto; padding: 24px; }

  .hero {
    text-align:center; margin-bottom: 16px; padding-bottom:14px;
    border-bottom: 1px solid rgba(0,240,222,0.2);
    position: relative;
  }
  .hero::before {
    content:''; position:absolute; bottom:-1px; left:50%; transform:translateX(-50%);
    width:120px; height:2px; background:linear-gradient(90deg, transparent, #00F0DE, transparent);
  }
  .hero h1 {
    font-family:'Orbitron',sans-serif; font-size:32px; font-weight:900; letter-spacing:1.5px;
    background: linear-gradient(135deg,#00F0DE 0%,#34d399 50%,#10b981 100%);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent;
    text-shadow: 0 0 30px rgba(0,240,222,0.3);
    margin-bottom:4px;
  }
  .hero p { color:#94a3b8; font-size:13px; letter-spacing:0.5px; text-transform:uppercase; font-weight:600; }

  .grid-2 { display:grid; grid-template-columns: minmax(420px, 720px) 1fr; gap:22px; align-items:start; }
  @media(max-width:1100px) { .grid-2 { grid-template-columns:1fr; } }

  .game-panel {
    background: linear-gradient(135deg, rgba(0,240,222,0.04) 0%, rgba(8,12,20,0.9) 100%);
    border: 1px solid rgba(0,240,222,0.3); border-radius:16px; padding: 18px;
    box-shadow: 0 0 40px rgba(0,240,222,0.06), inset 0 1px 0 rgba(255,255,255,0.04);
    position:relative;
  }
  .game-panel::before, .game-panel::after {
    content:''; position:absolute; width:24px; height:24px;
    border: 2px solid #00F0DE; opacity: 0.5;
  }
  .game-panel::before { top:-1px; left:-1px; border-right:none; border-bottom:none; border-top-left-radius:16px; }
  .game-panel::after  { bottom:-1px; right:-1px; border-left:none; border-top:none; border-bottom-right-radius:16px; }

  .game-head { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
  .pill {
    font-family:'Orbitron',sans-serif; font-size:13px; font-weight:800; letter-spacing:1.5px;
    padding:8px 16px; border-radius:8px;
    background: rgba(0,240,222,0.12); border: 1px solid rgba(0,240,222,0.4); color:#00F0DE;
    box-shadow: 0 0 14px rgba(0,240,222,0.15);
  }
  .pill.best { background: rgba(16,185,129,0.12); border-color: rgba(16,185,129,0.4); color:#10b981; }
  .pill .lbl { font-size:9px; opacity:0.7; }
  #snakeCanvas {
    display:block; margin: 0 auto;
    width: 100%; max-width: min(100%, 65vh);
    aspect-ratio:1/1; background:#04080f;
    border-radius:10px; image-rendering:pixelated;
    box-shadow:
      inset 0 0 0 1px rgba(0,240,222,0.3),
      inset 0 0 30px rgba(0,240,222,0.05),
      0 0 30px rgba(0,240,222,0.1);
  }
  .ctrl-row { margin-top:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; }
  .ctrl-row .keys {
    color:#64748b; font-size:11px; font-family:'Orbitron',sans-serif; letter-spacing:1px; text-transform:uppercase;
  }
  .ctrl-row .keys kbd {
    font-family:'Fira Code',monospace; padding:3px 7px; border-radius:4px;
    background:#1e293b; border:1px solid rgba(0,240,222,0.2); color:#00F0DE; margin:0 1px;
    box-shadow: 0 1px 0 rgba(0,240,222,0.1);
  }
  .btn {
    padding:10px 20px; border-radius:8px; border:none; cursor:pointer;
    font-weight:700; font-family:'Orbitron',sans-serif; letter-spacing:1px;
    background: linear-gradient(135deg,#00F0DE,#10b981); color:#04080f; font-size:13px;
    box-shadow: 0 4px 12px rgba(0,240,222,0.3);
    transition: all .15s;
  }
  .btn:hover { transform:translateY(-1px); box-shadow:0 6px 18px rgba(0,240,222,0.4); }
  .btn.ghost { background:transparent; color:#94a3b8; border:1px solid #334155; box-shadow:none; }
  .btn.ghost:hover { color:#00F0DE; border-color:#00F0DE; transform:none; }

  .leaderboard {
    background: linear-gradient(135deg, rgba(251,191,36,0.04) 0%, rgba(8,12,20,0.9) 100%);
    border:1px solid rgba(251,191,36,0.2); border-radius:16px; padding:22px;
    position:relative;
    box-shadow: 0 0 40px rgba(251,191,36,0.05), inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .leaderboard::before, .leaderboard::after {
    content:''; position:absolute; width:24px; height:24px;
    border: 2px solid #fbbf24; opacity: 0.5;
  }
  .leaderboard::before { top:-1px; right:-1px; border-left:none; border-bottom:none; border-top-right-radius:16px; }
  .leaderboard::after  { bottom:-1px; left:-1px; border-right:none; border-top:none; border-bottom-left-radius:16px; }
  .leaderboard h3 {
    font-family:'Orbitron',sans-serif; font-size:16px; color:#fbbf24;
    margin-bottom:16px; letter-spacing:2px; font-weight:900;
    text-shadow: 0 0 20px rgba(251,191,36,0.4);
  }
  .lb-table { width:100%; border-collapse:collapse; font-size:13px; }
  .lb-table th { padding:8px 10px; text-align:left; color:#64748b; font-family:'Orbitron',sans-serif;
                 font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:0.6px;
                 border-bottom:1px solid #1e293b; }
  .lb-table th.numeric { text-align:right; }
  .lb-table td { padding:8px 10px; border-bottom:1px solid rgba(30,41,59,0.5); font-variant-numeric:tabular-nums; }
  .lb-table td.numeric { text-align:right; }
  .lb-table tr:hover td { background: rgba(30,41,59,0.4); }
  .lb-table .rank { font-family:'Orbitron',sans-serif; font-weight:700; }
  .lb-table .rank.r1 { color:#fbbf24; }
  .lb-table .rank.r2 { color:#cbd5e1; }
  .lb-table .rank.r3 { color:#fb923c; }
  .lb-empty { padding:30px 14px; text-align:center; color:#64748b; font-size:12px; }

  /* Game-Over Overlay */
  .overlay {
    position:absolute; inset:18px; background:rgba(4,8,15,0.96); backdrop-filter:blur(6px);
    border-radius:8px; display:none; align-items:center; justify-content:center; flex-direction:column;
    z-index:10; gap:12px;
  }
  .overlay.show { display:flex; }
  .overlay h2 { font-family:'Orbitron',sans-serif; font-size:36px; color:#ef4444; }
  .overlay .final-score {
    font-family:'Orbitron',sans-serif; font-size:18px; color:#00F0DE;
    padding:8px 20px; border-radius:8px; background:rgba(0,240,222,0.1); border:1px solid rgba(0,240,222,0.4);
  }
  .overlay .submit-msg { color:#86efac; font-size:13px; min-height: 18px; }
  .overlay .actions { display:flex; gap:10px; }
  .overlay-tip { color:#64748b; font-size:11px; max-width:340px; text-align:center; }

  /* Start overlay */
  .start-ov {
    position:absolute; inset:18px; background:rgba(4,8,15,0.92); backdrop-filter:blur(4px);
    border-radius:8px; display:flex; align-items:center; justify-content:center; flex-direction:column; gap:14px;
    z-index:10;
  }
  .start-ov.hide { display:none; }
  .start-ov h2 { font-family:'Orbitron',sans-serif; font-size:30px;
                  background:linear-gradient(135deg,#00F0DE,#10b981);
                  -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .start-ov img { width:60px; height:60px; }
</style></head>
<body>
${navbar("snake")}
<div class="page">
  <div class="hero">
    <h1>🐍 Snake</h1>
  </div>

  <div class="grid-2">
    <div class="game-panel">
      <div class="game-head">
        <div class="pill"><span class="lbl">SCORE:</span> <span id="score">0</span></div>
        <div class="pill best"><span class="lbl">YOUR BEST:</span> <span id="personal-best">—</span></div>
      </div>
      <canvas id="snakeCanvas" width="600" height="600"></canvas>
      <div class="ctrl-row">
        <div class="keys">
          <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> or
          <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ·
          <kbd>Space</kbd> pause
        </div>
        <button class="btn ghost" id="btn-pause">Pause</button>
      </div>

      <div class="start-ov" id="startOverlay">
        <img src="${amaLogoData}" alt="AMA logo">
        <h2>Ready?</h2>
        <p style="color:#94a3b8;font-size:13px;text-align:center;max-width:300px">
          Collect AMA logos. Wall or own tail = game over.
        </p>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;margin:10px 0;font-size:12px">
          <span style="background:rgba(245,158,11,0.12);color:#fbbf24;border:1px solid rgba(245,158,11,0.4);padding:4px 10px;border-radius:12px;font-weight:600">⚡ 1 AMA per game</span>
          <span style="background:rgba(45,212,191,0.12);color:#5eead4;border:1px solid rgba(45,212,191,0.4);padding:4px 10px;border-radius:12px">🏆 Monthly: 1st 100 · 2nd 50 · 3rd 25 · 4th 10 · 5th 5 AMA</span>
        </div>
        <div id="start-err" style="color:#fca5a5;font-size:12px;min-height:14px"></div>
        <button class="btn" id="btn-start">Start (1 AMA)</button>
      </div>

      <div class="overlay" id="overlay">
        <h2>GAME OVER</h2>
        <div class="final-score">SCORE: <span id="finalScore">0</span></div>
        <div class="submit-msg" id="submitMsg"></div>
        <div id="reward-line" style="font-size:14px;margin-top:6px"></div>
        <div class="actions">
          <button class="btn" id="btn-replay">Play again (1 AMA)</button>
        </div>
        <div class="overlay-tip">Score saves to leaderboard. Reward credits to your wallet.</div>
      </div>
    </div>

    <div>
      <div class="leaderboard" style="margin-bottom:16px">
        <h3>💰 MONTHLY PRIZE POOL · <span id="month-label">—</span></h3>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:10px">Top-5 best score this month win AMA · Resets in <span id="month-countdown" style="color:#fbbf24">—</span></div>
        <table class="lb-table">
          <thead><tr><th>#</th><th>User</th><th class="numeric">Score</th><th class="numeric">Prize</th></tr></thead>
          <tbody id="monthly-body"><tr><td colspan="4" class="lb-empty">Loading…</td></tr></tbody>
        </table>
      </div>
      <div class="leaderboard">
        <h3>🏆 ALL-TIME LEADERBOARD</h3>
        <table class="lb-table">
          <thead><tr><th>#</th><th>User</th><th class="numeric">Score</th><th class="numeric">Date</th></tr></thead>
          <tbody id="lb-body"><tr><td colspan="4" class="lb-empty">Loading…</td></tr></tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<script>
const USER = ${JSON.stringify(user?.username || "guest")};
const AMA_LOGO_URL = ${JSON.stringify(amaLogoData)};
const GRID = 25;
const CELL = 24;  // 25 * 24 = 600

const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');

// Load AMA logo
const amaImg = new Image();
amaImg.src = AMA_LOGO_URL;

// ── Game state ──────────────────────────────────────────────────────────────
let snake, dir, nextDir, food, score, alive, paused, lastTick, tickInterval, pulse;

function reset(start = false) {
  snake = [
    { x: Math.floor(GRID/2), y: Math.floor(GRID/2) },
    { x: Math.floor(GRID/2)-1, y: Math.floor(GRID/2) },
  ];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  food = spawnFood();
  score = 0;
  alive = !!start;  // only alive when explicitly started
  paused = false;
  lastTick = 0;
  tickInterval = 130;
  pulse = 0;
  document.getElementById('score').textContent = '0';
  document.getElementById('overlay').classList.remove('show');
}

function spawnFood() {
  while (true) {
    const x = Math.floor(Math.random() * GRID);
    const y = Math.floor(Math.random() * GRID);
    if (!snake.some(s => s.x === x && s.y === y)) return { x, y };
  }
}

function tick() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  // Wall collision
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
    return die();
  }
  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    return die();
  }
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score++;
    document.getElementById('score').textContent = score;
    food = spawnFood();
    if (tickInterval > 60) tickInterval -= 2;  // speed up
  } else {
    snake.pop();
  }
}

function die() {
  alive = false;
  document.getElementById('finalScore').textContent = score;
  document.getElementById('overlay').classList.add('show');
  document.getElementById('reward-line').textContent = '';
  if (currentGameId) {
    document.getElementById('submitMsg').textContent = 'Saving score & settling reward…';
    endGameAndSettle(score);
  } else {
    document.getElementById('submitMsg').textContent = '(no active game)';
  }
}

function draw(t) {
  // Background grid
  ctx.fillStyle = '#04080f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Subtle grid lines
  ctx.strokeStyle = 'rgba(30,41,59,0.4)';
  ctx.lineWidth = 1;
  for (let i = 1; i < GRID; i++) {
    ctx.beginPath(); ctx.moveTo(i*CELL, 0); ctx.lineTo(i*CELL, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i*CELL); ctx.lineTo(canvas.width, i*CELL); ctx.stroke();
  }

  // Walls — glowing cyan border with subtle pulse
  const wallPulse = (Math.sin(t / 600) + 1) / 2;  // 0..1
  const wallGlow = 8 + wallPulse * 6;
  ctx.save();
  ctx.shadowColor = '#00F0DE';
  ctx.shadowBlur = wallGlow;
  ctx.strokeStyle = '#00F0DE';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
  // Inner secondary line for depth
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0,240,222,0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
  // Corner brackets — arcade cabinet style
  ctx.strokeStyle = '#00F0DE';
  ctx.lineWidth = 3;
  const brackLen = 18;
  // top-left
  ctx.beginPath(); ctx.moveTo(2, 2 + brackLen); ctx.lineTo(2, 2); ctx.lineTo(2 + brackLen, 2); ctx.stroke();
  // top-right
  ctx.beginPath(); ctx.moveTo(canvas.width - 2 - brackLen, 2); ctx.lineTo(canvas.width - 2, 2); ctx.lineTo(canvas.width - 2, 2 + brackLen); ctx.stroke();
  // bottom-right
  ctx.beginPath(); ctx.moveTo(canvas.width - 2, canvas.height - 2 - brackLen); ctx.lineTo(canvas.width - 2, canvas.height - 2); ctx.lineTo(canvas.width - 2 - brackLen, canvas.height - 2); ctx.stroke();
  // bottom-left
  ctx.beginPath(); ctx.moveTo(2 + brackLen, canvas.height - 2); ctx.lineTo(2, canvas.height - 2); ctx.lineTo(2, canvas.height - 2 - brackLen); ctx.stroke();
  ctx.restore();

  // Food (AMA logo) with cyan glow + pulse
  pulse = (Math.sin(t / 300) + 1) / 2;  // 0..1
  const glowSize = 18 + pulse * 8;
  const fx = food.x * CELL + CELL/2;
  const fy = food.y * CELL + CELL/2;
  if (amaImg.complete) {
    ctx.save();
    ctx.shadowColor = '#00F0DE';
    ctx.shadowBlur = glowSize;
    const sz = CELL - 2;
    ctx.drawImage(amaImg, fx - sz/2, fy - sz/2, sz, sz);
    ctx.restore();
    // additional outer halo
    ctx.save();
    ctx.beginPath();
    ctx.arc(fx, fy, CELL/2 + 4, 0, Math.PI * 2);
    ctx.strokeStyle = \`rgba(0,240,222,\${0.15 + pulse * 0.2})\`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = '#00F0DE';
    ctx.fillRect(food.x * CELL + 4, food.y * CELL + 4, CELL - 8, CELL - 8);
  }

  // Snake — gradient body, rounded segments, eyes on head, soft glow
  ctx.save();
  for (let i = snake.length - 1; i >= 0; i--) {
    const s = snake[i];
    const isHead = i === 0;
    // Color gradient: head bright cyan-green → tail dark green
    const t = i / Math.max(1, snake.length - 1);
    const lightness = 60 - t * 30;        // 60% (head) → 30% (tail)
    const saturation = 75 - t * 15;        // 75% → 60%
    const baseColor = \`hsl(160, \${saturation}%, \${lightness}%)\`;
    const glowColor = \`hsl(160, 80%, 55%)\`;

    const x = s.x * CELL, y = s.y * CELL;
    const inset = isHead ? 1 : 2;
    const radius = isHead ? 8 : 6;

    // Outer glow on head only (saves perf)
    if (isHead) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 12;
    } else {
      ctx.shadowBlur = 0;
    }

    // Rounded body segment
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x + inset, y + inset, CELL - inset*2, CELL - inset*2, radius);
    } else {
      ctx.rect(x + inset, y + inset, CELL - inset*2, CELL - inset*2);
    }
    ctx.fill();
    ctx.shadowBlur = 0;

    // Highlight stripe on body (shimmer)
    if (!isHead) {
      ctx.fillStyle = \`hsla(160, 80%, \${lightness + 12}%, 0.5)\`;
      ctx.fillRect(x + 4, y + 4, CELL - 8, 3);
    }

    // Head: eyes + tongue indicator
    if (isHead) {
      // Eye positions based on direction
      const cx = x + CELL/2, cy = y + CELL/2;
      const eyeOffset = 5;
      const eyeR = 2.4;
      let e1x, e1y, e2x, e2y;
      if (dir.x === 1) {       // facing right
        e1x = cx + 3; e1y = cy - eyeOffset;
        e2x = cx + 3; e2y = cy + eyeOffset;
      } else if (dir.x === -1) {  // facing left
        e1x = cx - 3; e1y = cy - eyeOffset;
        e2x = cx - 3; e2y = cy + eyeOffset;
      } else if (dir.y === 1) {   // facing down
        e1x = cx - eyeOffset; e1y = cy + 3;
        e2x = cx + eyeOffset; e2y = cy + 3;
      } else {                    // facing up
        e1x = cx - eyeOffset; e1y = cy - 3;
        e2x = cx + eyeOffset; e2y = cy - 3;
      }
      // White of eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(e1x, e1y, eyeR + 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(e2x, e2y, eyeR + 0.6, 0, Math.PI * 2); ctx.fill();
      // Pupils
      ctx.fillStyle = '#04080f';
      ctx.beginPath(); ctx.arc(e1x + dir.x * 0.7, e1y + dir.y * 0.7, eyeR - 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(e2x + dir.x * 0.7, e2y + dir.y * 0.7, eyeR - 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ── Loop ────────────────────────────────────────────────────────────────────
function loop(t) {
  if (alive && !paused) {
    if (t - lastTick > tickInterval) {
      tick();
      lastTick = t;
    }
  }
  draw(t);
  requestAnimationFrame(loop);
}

// ── Controls ────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ((k === 'arrowup' || k === 'w') && dir.y === 0) nextDir = { x: 0, y: -1 };
  else if ((k === 'arrowdown' || k === 's') && dir.y === 0) nextDir = { x: 0, y: 1 };
  else if ((k === 'arrowleft' || k === 'a') && dir.x === 0) nextDir = { x: -1, y: 0 };
  else if ((k === 'arrowright' || k === 'd') && dir.x === 0) nextDir = { x: 1, y: 0 };
  else if (k === ' ') { if (alive) paused = !paused; }
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
});

document.getElementById('btn-pause').addEventListener('click', () => {
  if (alive) paused = !paused;
});

let currentGameId = null;

async function startNewGame() {
  const errEl = document.getElementById('start-err');
  if (errEl) errEl.textContent = '';
  const btn = document.getElementById('btn-start') || document.getElementById('btn-replay');
  if (btn) { btn.disabled = true; btn.dataset.origText = btn.textContent; btn.textContent = 'Starting…'; }
  const restoreBtn = () => { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.origText || btn.textContent; } };
  try {
    // Fetch wallet info to get hub deposit address + own connection
    const wRes = await fetch('/api/ama-hub/wallet', { credentials:'same-origin' });
    const w = await wRes.json();
    let txPacked = null;
    if (w.walletAddress) {
      // Live mode: user must sign payment tx (session expired or not started)
      if (!window.amadeus || !window.amadeus.isAmadeus) {
        if (errEl) errEl.textContent = 'Amadeus Wallet extension required to play. Click the AMA pill to install.';
        restoreBtn();
        return false;
      }
      if (!w.hubAddress) {
        if (errEl) errEl.textContent = 'Hub wallet not configured.';
        restoreBtn();
        return false;
      }
      try {
        const cost = 1; // SNAKE_COST_AMA
        const atomicAmount = String(Math.round(cost * 1e9));
        const signed = await window.amadeus.signTransaction({
          contract: 'Coin',
          method: 'transfer',
          args: [w.hubAddress, atomicAmount, 'AMA'],
          description: 'Pay 1 AMA to play Snake',
        });
        // signed = { txHash, txPacked: Uint8Array }
        const u8 = signed.txPacked instanceof Uint8Array ? signed.txPacked : new Uint8Array(signed.txPacked);
        txPacked = Array.from(u8);
      } catch (e) {
        if (errEl) errEl.textContent = (String(e.message||e).indexOf('reject') >= 0) ? 'Payment rejected in wallet.' : ('Sign failed: ' + (e.message||e));
        restoreBtn();
        return false;
      }
    }
    // Demo (no wallet) → start without tx
    const r = await fetch('/api/snake/start', { method:'POST', headers:{'Content-Type':'application/json'},
      credentials:'same-origin', body: JSON.stringify(txPacked ? { txPacked } : {}) });
    const j = await r.json();
    if (!j.ok) {
      if (errEl) errEl.textContent = j.error || 'Cannot start game';
      restoreBtn();
      return false;
    }
    currentGameId = j.gameId;
    document.getElementById('startOverlay').classList.add('hide');
    document.getElementById('overlay').classList.remove('show');
    reset(true);
    if (typeof amaHubUpdatePill === 'function') amaHubUpdatePill();
    restoreBtn();
    return true;
  } catch (e) {
    if (errEl) errEl.textContent = e.message;
    restoreBtn();
    return false;
  }
}

document.getElementById('btn-start').addEventListener('click', startNewGame);
document.getElementById('btn-replay').addEventListener('click', startNewGame);

// ── Leaderboards ─────────────────────────────────────────────────────────────
async function loadScores() {
  try {
    const r = await fetch('/api/snake/scores');
    const d = await r.json();
    renderLeaderboard(d.scores || []);
    const own = (d.scores || []).filter(s => s.user === USER);
    const best = own.length ? Math.max(...own.map(s => s.score)) : 0;
    document.getElementById('personal-best').textContent = best || '0';
  } catch (e) { console.error(e); }
}

async function loadMonthly() {
  try {
    const r = await fetch('/api/games/snake/monthly-top');
    const d = await r.json();
    if (!d.ok) return;
    document.getElementById('month-label').textContent = d.month;
    renderMonthly(d.top || [], d.prizes || []);
  } catch (e) {}
}

function renderMonthly(top, prizes) {
  const tbody = document.getElementById('monthly-body');
  if (!tbody) return;
  if (top.length === 0) {
    let rows = '';
    for (let i = 0; i < prizes.length; i++) {
      rows += '<tr><td><span class="rank">#'+(i+1)+'</span></td><td style="color:#475569">empty</td><td class="numeric" style="color:#475569">—</td><td class="numeric" style="color:#fbbf24">'+prizes[i]+' AMA</td></tr>';
    }
    tbody.innerHTML = rows;
    return;
  }
  let rows = '';
  for (let i = 0; i < prizes.length; i++) {
    const s = top[i];
    const rkCls = i === 0 ? 'r1' : i === 1 ? 'r2' : i === 2 ? 'r3' : '';
    if (s) {
      rows += '<tr>'+
        '<td><span class="rank '+rkCls+'">#'+(i+1)+'</span></td>'+
        '<td>'+escapeHtml(s.userId)+(s.userId===USER?' <span style="color:#10b981">(you)</span>':'')+'</td>'+
        '<td class="numeric"><b style="color:#00F0DE">'+s.score+'</b></td>'+
        '<td class="numeric" style="color:#fbbf24">'+prizes[i]+' AMA</td>'+
      '</tr>';
    } else {
      rows += '<tr><td><span class="rank">#'+(i+1)+'</span></td><td style="color:#475569">empty</td><td class="numeric" style="color:#475569">—</td><td class="numeric" style="color:#fbbf24">'+prizes[i]+' AMA</td></tr>';
    }
  }
  tbody.innerHTML = rows;
}

function updateCountdown() {
  const el = document.getElementById('month-countdown');
  if (!el) return;
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));
  const ms = next - now;
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  el.textContent = (days>0?days+'d ':'') + hours + 'h ' + mins + 'm';
}

function renderLeaderboard(scores) {
  const body = document.getElementById('lb-body');
  if (!scores.length) {
    body.innerHTML = '<tr><td colspan="4" class="lb-empty">No scores yet. Be the first!</td></tr>';
    return;
  }
  body.innerHTML = scores.slice(0, 10).map((s, i) => {
    const rk = i + 1;
    const rkCls = rk === 1 ? 'r1' : rk === 2 ? 'r2' : rk === 3 ? 'r3' : '';
    const dt = new Date(s.ts).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });
    return \`<tr>
      <td><span class="rank \${rkCls}">#\${rk}</span></td>
      <td>\${escapeHtml(s.user)}\${s.user === USER ? ' <span style="color:#10b981">(you)</span>' : ''}</td>
      <td class="numeric"><b style="color:#00F0DE">\${s.score}</b></td>
      <td class="numeric">\${dt}</td>
    </tr>\`;
  }).join('');
}

async function endGameAndSettle(s) {
  const gid = currentGameId; currentGameId = null;
  try {
    const r = await fetch('/api/snake/end', { method:'POST', headers:{'Content-Type':'application/json'},
      credentials:'same-origin', body: JSON.stringify({ score: s, gameId: gid }) });
    const j = await r.json();
    if (!j.ok) { document.getElementById('submitMsg').textContent = j.error || 'failed'; return; }
    const rewardEl = document.getElementById('reward-line');
    if (j.demo) {
      rewardEl.innerHTML = '<span style="color:#94a3b8">Demo mode (admin) — score not counted toward monthly prize.</span>';
    } else if (j.monthly && j.monthly.newBest) {
      rewardEl.innerHTML = '<span style="color:#7CFF9B">🏆 New monthly best (was ' + (j.monthly.previous||0) + ') — top 5 win 100/50/25/10/5 AMA at month-end!</span>';
    } else if (j.monthly) {
      rewardEl.innerHTML = '<span style="color:#94a3b8">Monthly best stays at ' + (j.monthly.current||0) + '. Beat it to climb the leaderboard.</span>';
    } else {
      rewardEl.innerHTML = '<span style="color:#94a3b8">Score saved.</span>';
    }
    document.getElementById('submitMsg').textContent = j.newBest ? '🏆 New all-time best!' : 'Saved.';
    if (typeof amaHubUpdatePill === 'function') amaHubUpdatePill();
    loadScores();
    loadMonthly();
  } catch (e) {
    document.getElementById('submitMsg').textContent = 'submit failed: ' + e.message;
  }
}

async function submitScore(s) {
  try {
    const r = await fetch('/api/snake/score', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: s }),
    });
    const d = await r.json();
    if (d.ok) {
      document.getElementById('submitMsg').textContent =
        d.newBest ? '🏆 New best! Rank #' + d.rank : '✅ Score saved (rank #' + d.rank + ')';
      loadScores();
    } else {
      document.getElementById('submitMsg').textContent = '❌ ' + (d.error || 'Error');
    }
  } catch (e) {
    document.getElementById('submitMsg').textContent = '❌ Network';
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ── Init ────────────────────────────────────────────────────────────────────
reset();
draw(0);
requestAnimationFrame(loop);
loadScores();
loadMonthly(); setInterval(loadMonthly, 30000);
updateCountdown(); setInterval(updateCountdown, 60000);
</script>
</body></html>`;
}

module.exports = { snakePage };
