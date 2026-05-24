// ═══════════════════════════════════════════════════════════════════════════
// HTML Templates
// ═══════════════════════════════════════════════════════════════════════════

function baseCSS() {
  return `
    * { margin:0; padding:0; box-sizing:border-box; }
    body { background:#0a0e17; color:#e2e8f0; font-family:'Inter','Segoe UI',system-ui,sans-serif; }
    a { color:#60a5fa; text-decoration:none; }

    .topbar { display:flex; align-items:center; justify-content:space-between; padding:14px 24px;
              background:rgba(17,24,39,0.95); border-bottom:1px solid #1e293b; backdrop-filter:blur(12px); position:sticky; top:0; z-index:100; gap:12px; }
    .topbar .logo { font-size:19px; font-weight:800; color:#e2e8f0; letter-spacing:-0.5px; flex-shrink:0; }
    .topbar .logo span { background:linear-gradient(135deg,#10b981,#34d399); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .topbar nav { display:flex; gap:4px; }
    .topbar nav > a, .topbar nav .nav-trigger {
      padding:8px 16px; border-radius:8px; color:#64748b; font-size:13px; font-weight:600;
      transition:all .2s; position:relative; white-space:nowrap;
      background:transparent; border:none; cursor:pointer; font-family:inherit;
      display:inline-flex; align-items:center; gap:6px;
    }
    .topbar nav > a:hover, .topbar nav .nav-trigger:hover { color:#94a3b8; background:rgba(30,41,59,0.5); }
    .topbar nav > a.active, .topbar nav .nav-trigger.active { color:#e2e8f0; background:#1e293b; }
    .topbar nav > a.active::after, .topbar nav .nav-trigger.active::after {
      content:''; position:absolute; bottom:-14px; left:50%; transform:translateX(-50%);
      width:20px; height:2px; background:#10b981; border-radius:1px;
    }
    .topbar nav .nav-trigger .caret { font-size:9px; opacity:0.7; transition:transform .2s; }
    .topbar nav .dropdown { position:relative; }
    .topbar nav .dropdown.open .nav-trigger .caret { transform:rotate(180deg); }
    .topbar nav .dropdown-menu {
      position:absolute; top:calc(100% + 10px); left:0; min-width:180px;
      background:rgba(17,24,39,0.98); border:1px solid #1e293b; border-radius:10px;
      padding:6px; box-shadow:0 12px 32px rgba(0,0,0,0.5);
      backdrop-filter:blur(12px); z-index:200;
      opacity:0; visibility:hidden; transform:translateY(-4px); transition:opacity .15s, transform .15s, visibility .15s;
    }
    .topbar nav .dropdown.open .dropdown-menu { opacity:1; visibility:visible; transform:translateY(0); }
    .topbar nav .dropdown-menu a {
      display:block; padding:8px 14px; border-radius:6px; color:#94a3b8;
      font-size:13px; font-weight:500; white-space:nowrap; transition:all .15s;
    }
    .topbar nav .dropdown-menu a:hover { color:#e2e8f0; background:rgba(30,41,59,0.7); }
    .topbar nav .dropdown-menu a.active { color:#10b981; background:rgba(16,185,129,0.1); }
    .topbar .user { color:#475569; font-size:12px; flex-shrink:0; }
    .topbar .user a { color:#475569; transition:color .2s; }
    .topbar .user a:hover { color:#94a3b8; }

    .container { padding:24px; max-width:1400px; margin:0 auto; }

    .kpi-row { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:16px; margin-bottom:24px; }
    .kpi { background:rgba(17,24,39,0.6); border:1px solid #1e293b; border-radius:12px; padding:16px 20px; transition:border-color .2s; }
    .kpi:hover { border-color:#334155; }
    .kpi .label { font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.6px; margin-bottom:6px; font-weight:600; }
    .kpi .value { font-size:22px; font-weight:700; }
    .kpi .value.green { color:#10b981; }
    .kpi .value.red { color:#ef4444; }
    .kpi .value.blue { color:#60a5fa; }
    .kpi .value.yellow { color:#f59e0b; }

    .card { background:rgba(17,24,39,0.6); border:1px solid #1e293b; border-radius:12px; padding:20px; margin-bottom:20px; transition:border-color .2s; }
    .card:hover { border-color:#334155; }
    .card h3 { font-size:13px; color:#64748b; text-transform:uppercase; letter-spacing:.6px; margin-bottom:16px; font-weight:600; }

    .chart-container { position:relative; width:100%; height:400px; background:#0d1117; border-radius:8px; overflow:hidden; }
    canvas { width:100%; height:100%; }

    .bottom-bar { display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; margin-top:20px; }
    .bottom-item { background:#111827; border:1px solid #1e293b; border-radius:8px; padding:12px 16px; }
    .bottom-item .bi-label { font-size:11px; color:#64748b; }
    .bottom-item .bi-value { font-size:16px; font-weight:600; color:#e2e8f0; }

    .badge { display:inline-block; padding:2px 10px; border-radius:12px; font-size:12px; font-weight:600; }
    .badge.green { background:#16381f; color:#7CFF9B; }
    .badge.red { background:#5a2a2a; color:#ff9a9e; }
    .badge.gray { background:#334155; color:#9bb7ff; }

    .btn { padding:8px 20px; border-radius:8px; border:none; cursor:pointer; font-size:14px; font-weight:500; transition:all .2s; }
    .btn-primary { background:#10b981; color:#fff; }
    .btn-primary:hover { background:#059669; }
    .btn-danger { background:#ef4444; color:#fff; }
    .btn-danger:hover { background:#dc2626; }

    @media (max-width:768px) {
      .kpi-row { grid-template-columns:repeat(2, 1fr); gap:10px; margin-bottom:16px; }
      .bottom-bar { grid-template-columns:repeat(2, 1fr); }
      .container { padding:14px; }
      .topbar { padding:10px 12px; gap:8px; }
      .topbar .logo { font-size:17px; }
      .topbar nav { flex:1; overflow-x:auto; scrollbar-width:none; -webkit-overflow-scrolling:touch; }
      .topbar nav::-webkit-scrollbar { display:none; }
      .topbar nav a { padding:7px 12px; font-size:12px; }
      .topbar nav a.active::after { bottom:-10px; }
      .topbar .user { font-size:11px; }
      .kpi { padding:12px 14px; }
      .kpi .value { font-size:18px; }
      .card { padding:14px; margin-bottom:14px; }
      .chart-container { height:280px; }
    }
    @media (max-width:480px) {
      .kpi-row { grid-template-columns:1fr 1fr; }
      .topbar .user { display:none; }
    }
  `;
}

function navbar(active) {
  const tomahawk = ['tomahawk','hyperbot','saladbot','futurbot','mexc-mm','polybot','mining-hub'];
  const amaHub = ['ama-hub','stocks','funding-arb','tradingbot','copiebot','dcabot','stakingbot','bet','kalshi','spread-arb','perp-hub','private-banking','snake','mining-agent','setup-bots','cases','duckhunt'];
  const tomahawkActive = tomahawk.includes(active);
  const amaHubActive = amaHub.includes(active);
  const a = (id) => active === id ? 'active' : '';
  return `
    <div class="topbar">
      <div class="logo">greif<span>bot</span></div>
      <nav>
        <div class="dropdown">
          <button type="button" class="nav-trigger ${tomahawkActive?'active':''}" data-dd>Tomahawk <span class="caret">▾</span></button>
          <div class="dropdown-menu">
            <a href="/tomahawk" class="${a('tomahawk')}" style="color:#10b981;font-weight:700">⌂ Overview</a>
            <a href="/hyperbot" class="${a('hyperbot')}">⚡ Hyperbot</a>
            <a href="/saladbot" class="${a('saladbot')}">🥗 Saladbot</a>
            <a href="/futurbot/" class="${a('futurbot')}">🚀 Futurbot</a>
            <a href="/mexc-mm/" class="${a('mexc-mm')}">📊 MEXC-MM</a>
            <a href="/polybot" class="${a('polybot')}">🎯 Polybot</a>
            <a href="/mining" class="${a('mining-hub')}">⛏️ Mining</a>
          </div>
        </div>
        <div class="dropdown">
          <button type="button" class="nav-trigger ${amaHubActive?'active':''}" data-dd>AMA Hub <span class="caret">▾</span></button>
          <div class="dropdown-menu">
            <a href="/ama-hub" class="${a('ama-hub')}" style="color:#10b981;font-weight:700">⌂ Overview</a>
            <a href="/stocks" class="${a('stocks')}">📈 Stocks</a>
            <a href="/funding-arb" class="${a('funding-arb')}">⚖️ Funding Arb</a>
            <a href="/tradingbot" class="${a('tradingbot')}">📊 TradingBot</a>
            <a href="/copiebot" class="${a('copiebot')}">🔁 Copiebot</a>
            <a href="/dcabot" class="${a('dcabot')}">📅 DCA Bot</a>
            <a href="/stakingbot" class="${a('stakingbot')}">💰 Stakingbot</a>
            <a href="/bet" class="${a('bet')}">🎲 Betting (Poly + Kalshi)</a>
            <a href="/spread-arb" class="${a('spread-arb')}">↔️ Spread Arb</a>
            <a href="/perp-hub" class="${a('perp-hub')}">📈 Trading</a>
            <a href="/private-banking" class="${a('private-banking')}">🏦 Private Banking</a>
            <div style="height:1px;background:#1e293b;margin:6px 8px"></div>
            <a href="/mining-agent" class="${a('mining-agent')}">⛏️ Mining Agent</a>
            <div style="height:1px;background:#1e293b;margin:6px 8px"></div>
            <a href="/snake" class="${a('snake')}">🐍 Snake</a>
            <a href="/duckhunt" class="${a('duckhunt')}">🦆 Duck Hunt</a>
            <a href="/cases" class="${a('cases')}">🎰 Case Opening</a>
            <div style="height:1px;background:#1e293b;margin:6px 8px"></div>
            <a href="/setup-bots" class="${a('setup-bots')}" style="color:#10b981;font-weight:700">🔑 Bot Setup</a>
          </div>
        </div>
        <a href="/settings" class="${a('settings')}">Settings</a>
      </nav>
      <div class="ama-pill" id="ama-pill" onclick="amaHubOpenModal()" title="AMA Wallet">
        <span class="ama-icon">⚡</span>
        <span class="ama-amount" id="ama-pill-amount">…</span>
        <span class="ama-suffix" id="ama-pill-suffix">AMA</span>
      </div>
      <div class="user"><a href="/logout">Logout</a></div>
    </div>

    <!-- AMA Hub Wallet Modal (global, on every page) -->
    <div class="ama-modal" id="ama-modal" style="display:none">
      <div class="ama-modal-overlay" onclick="amaHubCloseModal()"></div>
      <div class="ama-modal-box">
        <div class="ama-modal-head">
          <h2>⚡ AMA Wallet</h2>
          <button class="ama-modal-close" onclick="amaHubCloseModal()" aria-label="Close">×</button>
        </div>
        <div class="ama-modal-body" id="ama-modal-body">
          <div style="text-align:center;color:#64748b;padding:40px 0">Loading…</div>
        </div>
      </div>
    </div>

    <style>
      .ama-pill { display:inline-flex; align-items:center; gap:6px; padding:6px 12px;
        background:linear-gradient(135deg,rgba(45,212,191,0.12),rgba(16,185,129,0.06));
        border:1px solid rgba(45,212,191,0.5); border-radius:18px;
        cursor:pointer; font-size:12px; color:#5eead4; transition:all .2s; flex-shrink:0; }
      .ama-pill:hover { background:linear-gradient(135deg,rgba(45,212,191,0.2),rgba(16,185,129,0.1));
        border-color:#2dd4bf; transform:translateY(-1px); }
      .ama-pill .ama-icon { font-size:13px; }
      .ama-pill .ama-amount { font-weight:700; color:#f0fdfa; font-size:13px; font-variant-numeric:tabular-nums; }
      .ama-pill .ama-suffix { font-size:10px; opacity:0.75; letter-spacing:0.5px; }
      .ama-pill.disconnected { border-color:rgba(245,158,11,0.5); color:#fbbf24;
        background:linear-gradient(135deg,rgba(245,158,11,0.1),rgba(245,158,11,0.04)); }
      .ama-pill.disconnected .ama-amount { color:#fbbf24; font-size:11px; font-weight:600; }
      .ama-pill.disconnected .ama-suffix { display:none; }
      .ama-pill.disconnected .ama-icon { opacity:0.7; }

      .ama-modal { position:fixed; inset:0; z-index:9999; display:flex; align-items:center; justify-content:center; padding:20px; }
      .ama-modal-overlay { position:absolute; inset:0; background:rgba(0,0,0,0.7); backdrop-filter:blur(4px); }
      .ama-modal-box { position:relative; background:#0a0e17; border:1px solid #1e293b; border-radius:14px;
        width:100%; max-width:540px; max-height:90vh; overflow-y:auto;
        box-shadow:0 20px 60px rgba(0,0,0,0.5); }
      .ama-modal-head { display:flex; align-items:center; justify-content:space-between;
        padding:18px 24px; border-bottom:1px solid #1e293b; position:sticky; top:0;
        background:#0a0e17; z-index:1; }
      .ama-modal-head h2 { font-size:16px; font-weight:700; color:#f0fdfa; }
      .ama-modal-close { background:none; border:none; color:#64748b; font-size:28px;
        cursor:pointer; padding:0 6px; line-height:1; transition:color .15s; }
      .ama-modal-close:hover { color:#e2e8f0; }
      .ama-modal-body { padding:20px 24px; }
      .ama-modal-body .row { display:flex; justify-content:space-between; align-items:center;
        padding:10px 0; border-bottom:1px solid #1e293b; font-size:13px; }
      .ama-modal-body .row:last-child { border-bottom:none; }
      .ama-modal-body .lbl { color:#64748b; }
      .ama-modal-body .val { color:#e2e8f0; font-variant-numeric:tabular-nums; word-break:break-all; max-width:60%; text-align:right; }
      .ama-modal-body .val.mono { font-family:'SF Mono',Menlo,Consolas,monospace; font-size:11px; }
      .ama-modal-body .val.large { font-size:18px; font-weight:700; color:#5eead4; }
      .ama-modal-body input[type=text],
      .ama-modal-body input[type=number] { width:100%; padding:10px 12px; background:#0d1117;
        border:1px solid #1e293b; border-radius:8px; color:#e2e8f0; font-size:13px;
        outline:none; font-family:'SF Mono',Menlo,monospace; }
      .ama-modal-body input:focus { border-color:#2dd4bf; }
      .ama-modal-body .btn-row { display:flex; gap:8px; margin-top:16px; }
      .ama-modal-body .btn-ama { padding:10px 16px; border-radius:8px; border:none;
        cursor:pointer; font-size:13px; font-weight:600; transition:all .15s; flex:1; }
      .ama-modal-body .btn-ama.primary { background:linear-gradient(135deg,#10b981,#059669); color:#fff; }
      .ama-modal-body .btn-ama.primary:hover { opacity:0.9; }
      .ama-modal-body .btn-ama.primary:disabled { opacity:0.4; cursor:not-allowed; }
      .ama-modal-body .btn-ama.danger { background:#5a2a2a; color:#ff9a9e; border:1px solid #7f1d1d; }
      .ama-modal-body .btn-ama.danger:hover { background:#7f1d1d; color:#fca5a5; }
      .ama-modal-body .btn-ama.secondary { background:#1e293b; color:#94a3b8; }
      .ama-modal-body .btn-ama.secondary:hover { background:#334155; color:#e2e8f0; }
      .ama-modal-body .copy-btn { padding:3px 10px; font-size:11px; background:#1e293b;
        border:none; border-radius:6px; color:#64748b; cursor:pointer; margin-left:6px; }
      .ama-modal-body .copy-btn:hover { color:#e2e8f0; background:#334155; }
      .ama-modal-body .info-box { background:rgba(45,212,191,0.06); border:1px solid rgba(45,212,191,0.3);
        border-radius:8px; padding:12px; font-size:12px; color:#94a3b8; margin:14px 0; line-height:1.5; }
      .ama-modal-body .warn-box { background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.3);
        border-radius:8px; padding:12px; font-size:12px; color:#fbbf24; margin:14px 0; line-height:1.5; }
      .ama-modal-body .err-box { background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.3);
        border-radius:8px; padding:10px 12px; font-size:12px; color:#fca5a5; margin:10px 0; }
      .ama-modal-body .ok-box { background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3);
        border-radius:8px; padding:10px 12px; font-size:12px; color:#7CFF9B; margin:10px 0; }
      .ama-modal-body h4 { color:#94a3b8; font-size:11px; text-transform:uppercase; letter-spacing:0.6px;
        margin:18px 0 8px; font-weight:700; }
      .ama-modal-body .tabs { display:flex; gap:4px; margin:14px 0 10px; border-bottom:1px solid #1e293b; }
      .ama-modal-body .tab { padding:8px 14px; cursor:pointer; font-size:12px; color:#64748b;
        border-bottom:2px solid transparent; transition:all .15s; }
      .ama-modal-body .tab:hover { color:#94a3b8; }
      .ama-modal-body .tab.active { color:#5eead4; border-bottom-color:#2dd4bf; }
      .ama-modal-body .hist-list { max-height:240px; overflow-y:auto; }
      .ama-modal-body .hist-item { padding:8px 0; border-bottom:1px solid #1e293b; font-size:12px; }
      .ama-modal-body .hist-item:last-child { border-bottom:none; }
      .ama-modal-body .hist-item .ts { color:#64748b; font-size:11px; }
      .ama-modal-body .hist-item .amt.in { color:#7CFF9B; }
      .ama-modal-body .hist-item .amt.out { color:#fca5a5; }
      @media (max-width:480px) {
        .ama-pill .ama-suffix { display:none; }
        .ama-pill { padding:5px 9px; }
      }
    </style>

    <script>(function(){
      document.addEventListener('click', function(e){
        var trig = e.target.closest('[data-dd]');
        if (trig) {
          e.preventDefault();
          var dd = trig.parentElement;
          document.querySelectorAll('.topbar nav .dropdown.open').forEach(function(d){ if(d!==dd) d.classList.remove('open'); });
          dd.classList.toggle('open');
        } else if (!e.target.closest('.dropdown-menu')) {
          document.querySelectorAll('.topbar nav .dropdown.open').forEach(function(d){ d.classList.remove('open'); });
        }
      });
      document.addEventListener('keydown', function(e){
        if (e.key === 'Escape') {
          document.querySelectorAll('.topbar nav .dropdown.open').forEach(function(d){ d.classList.remove('open'); });
          if (document.getElementById('ama-modal').style.display !== 'none') amaHubCloseModal();
        }
      });
    })();

    // ── AMA Hub Wallet UI ────────────────────────────────────────────────
    var amaHubData = null;
    var amaHubTab = 'main';

    async function amaHubFetch() {
      try {
        var r = await fetch('/api/ama-hub/wallet', { credentials:'same-origin', signal: AbortSignal.timeout(10000) });
        if (!r.ok) return null;
        return await r.json();
      } catch { return null; }
    }

    async function amaHubUpdatePill() {
      var d = await amaHubFetch();
      if (!d) return;
      amaHubData = d;
      var pill = document.getElementById('ama-pill');
      var amt = document.getElementById('ama-pill-amount');
      if (!pill || !amt) return;
      var hasExtension = (typeof window !== 'undefined' && window.amadeus && window.amadeus.isAmadeus);
      if (!d.walletAddress) {
        pill.classList.add('disconnected');
        amt.textContent = hasExtension ? 'Connect' : 'Install Wallet';
      } else {
        pill.classList.remove('disconnected');
        var n = Number(d.casinoBalance || 0);
        amt.textContent = n >= 1000 ? n.toFixed(0) : (n >= 10 ? n.toFixed(1) : n.toFixed(2));
      }
    }

    // Subscribe to Amadeus Wallet events so pill auto-updates on account change / disconnect
    (function setupAmadeusListeners(){
      function trySubscribe() {
        if (!window.amadeus || !window.amadeus.isAmadeus || !window.amadeus.on) return false;
        try {
          window.amadeus.on('accountChanged', function(){ amaHubUpdatePill(); if (document.getElementById('ama-modal').style.display !== 'none') amaHubRender(); });
          window.amadeus.on('disconnect',     function(){ amaHubUpdatePill(); if (document.getElementById('ama-modal').style.display !== 'none') amaHubRender(); });
        } catch {}
        return true;
      }
      if (!trySubscribe()) {
        // Extension may load slightly after page — retry briefly
        var n = 0; var iv = setInterval(function(){ n++; if (trySubscribe() || n > 20) clearInterval(iv); }, 200);
      }
    })();

    function amaHubCloseModal() {
      document.getElementById('ama-modal').style.display = 'none';
    }

    async function amaHubOpenModal() {
      document.getElementById('ama-modal').style.display = 'flex';
      amaHubTab = 'main';
      await amaHubRender();
    }

    function amaHubFmt(n, dp) { dp = (dp==null) ? 4 : dp; return Number(n||0).toFixed(dp); }
    function amaHubShort(s) { if (!s) return '—'; return s.slice(0,10) + '…' + s.slice(-6); }
    function amaHubAgo(ms) {
      if (!ms) return '—';
      var s = Math.round((Date.now()-ms)/1000);
      if (s < 60) return s + 's ago';
      if (s < 3600) return Math.round(s/60) + 'm ago';
      if (s < 86400) return Math.round(s/3600) + 'h ago';
      return Math.round(s/86400) + 'd ago';
    }

    async function amaHubCopy(text, btn) {
      try { await navigator.clipboard.writeText(text); if (btn) { var t = btn.textContent; btn.textContent = '✓ Copied'; setTimeout(function(){ btn.textContent = t; }, 1200); } }
      catch {}
    }

    async function amaHubRender() {
      var body = document.getElementById('ama-modal-body');
      var d = await amaHubFetch();
      amaHubData = d;
      if (!d) { body.innerHTML = '<div class="err-box">Failed to load wallet info.</div>'; return; }
      if (amaHubTab === 'history') return amaHubRenderHistory();

      if (!d.walletAddress) {
        // Detect Amadeus Wallet Chrome extension
        var hasExtension = (typeof window !== 'undefined' && window.amadeus && window.amadeus.isAmadeus);
        if (!hasExtension) {
          body.innerHTML =
            '<div class="info-box">To play games, deposit or withdraw AMA, you need the <b>Amadeus Wallet</b> Chrome extension. ' +
            'It holds your private key — Greifbot never sees it.</div>' +
            '<div class="warn-box">Extension not detected. Install it, then come back and click Connect.</div>' +
            '<div class="btn-row">' +
            '  <a class="btn-ama primary" href="https://chromewebstore.google.com/detail/amadeus-wallet/gigmkdnbhopbandngplohmilogilbkjn" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">Install Amadeus Wallet</a>' +
            '  <button class="btn-ama secondary" onclick="amaHubRender()">Re-check</button>' +
            '</div>';
          return;
        }
        body.innerHTML =
          '<div class="info-box">Click <b>Connect</b> below — the Amadeus Wallet extension will pop up and ask you to approve the connection.</div>' +
          '<div id="ama-connect-err"></div>' +
          '<div class="btn-row">' +
          '  <button class="btn-ama primary" onclick="amaHubConnect()">Connect Wallet</button>' +
          '  <button class="btn-ama secondary" onclick="amaHubCloseModal()">Cancel</button>' +
          '</div>';
        return;
      }

      // Connected view
      body.innerHTML =
        '<div class="row"><span class="lbl">On-chain Balance</span><span class="val large">' + (d.onchainBalance==null?'—':amaHubFmt(d.onchainBalance,4)+' AMA') + '</span></div>' +
        '<div class="row"><span class="lbl">Your Wallet</span>' +
          '<span class="val mono">' + amaHubShort(d.walletAddress) +
          ' <button class="copy-btn" onclick="amaHubCopy(\\'' + d.walletAddress + '\\', this)">copy</button></span></div>' +

        '<div class="info-box">' +
          '🎮 Games are <b>pay-per-play, on-chain</b>. Each Snake/DuckHunt round costs 1–2 AMA → Treasury. ' +
          'At month-end, top-5 leaderboard players win 100/50/25/10/5 AMA. ' +
          'Lootbox cases pay out instantly per spin.' +
        '</div>' +

        '<h4>Treasury <span style="color:#5eead4">(public)</span></h4>' +
        '<div class="row"><span class="lbl">Address</span>' +
          '<span class="val mono">' + amaHubShort(d.hubAddress||'') +
          ' <button class="copy-btn" onclick="amaHubCopy(\\'' + (d.hubAddress||'') + '\\', this)">copy</button></span></div>' +
        '<div class="row" id="ama-treasury-row"><span class="lbl">Balance</span><span class="val" id="ama-treasury-bal">…</span></div>' +
        '<div class="row" id="ama-lastpayout-row" style="display:none"><span class="lbl">Last payout</span><span class="val" id="ama-lastpayout">—</span></div>' +

        '<div class="tabs">' +
          '<div class="tab active" onclick="amaHubSwitchTab(\\'main\\')">Wallet</div>' +
          '<div class="tab" onclick="amaHubSwitchTab(\\'history\\')">My Games</div>' +
        '</div>' +

        '<div class="btn-row">' +
        '  <button class="btn-ama danger" onclick="amaHubDisconnect()">Disconnect</button>' +
        '  <button class="btn-ama secondary" onclick="amaHubCloseModal()">Close</button>' +
        '</div>';

      // Lazy-load treasury balance + last payout
      fetch('/api/ama-hub/treasury', { credentials:'same-origin' }).then(r=>r.json()).then(t=>{
        if (!t.ok) return;
        var bal = document.getElementById('ama-treasury-bal'); if (bal) bal.textContent = amaHubFmt(t.balance,2)+' AMA';
        if (t.lastPayout) {
          var row = document.getElementById('ama-lastpayout-row');
          var el  = document.getElementById('ama-lastpayout');
          if (row && el) {
            row.style.display = 'flex';
            var games = Object.keys(t.lastPayout.games||{});
            var total = 0;
            games.forEach(function(g){ (t.lastPayout.games[g]||[]).forEach(function(p){ if(p.txHash) total += (p.prize||0); }); });
            el.textContent = t.lastMonth + ': ' + total.toFixed(0) + ' AMA paid';
          }
        }
      }).catch(function(){});
    }

    async function amaHubRenderHistory() {
      var body = document.getElementById('ama-modal-body');
      var d = amaHubData;
      var h = { deposits:[], withdrawals:[], games:[] };
      try { var r = await fetch('/api/ama-hub/history', { credentials:'same-origin', signal: AbortSignal.timeout(8000) }); if (r.ok) h = await r.json(); } catch {}
      var rows = '';
      var all = []
        .concat((h.deposits||[]).map(function(x){return Object.assign({_kind:'deposit'}, x);}))
        .concat((h.withdrawals||[]).map(function(x){return Object.assign({_kind:'withdraw'}, x);}))
        .concat((h.games||[]).map(function(x){return Object.assign({_kind:'game'}, x);}))
        .sort(function(a,b){return (b.ts||0)-(a.ts||0);});
      if (all.length === 0) {
        rows = '<div style="text-align:center;color:#64748b;padding:24px 0;font-size:12px">No activity yet.</div>';
      } else {
        for (var i=0; i<Math.min(all.length, 50); i++) {
          var x = all[i];
          var label, amt, cls;
          if (x._kind === 'deposit')      { label = 'Deposit';                 amt = '+' + amaHubFmt(x.amount,2) + ' AMA'; cls = 'in'; }
          else if (x._kind === 'withdraw'){ label = 'Withdraw' + (x.status==='failed'?' (failed)':''); amt = '−' + amaHubFmt(x.amount,2) + ' AMA'; cls = 'out'; }
          else                            { label = (x.game||'game') + (x.tier?(' · '+x.tier):''); amt = (x.cost?('−'+amaHubFmt(x.cost,2)+' '):'') + (x.reward?('+'+amaHubFmt(x.reward.amount,2)+' '+(x.reward.type||'').toUpperCase()):''); cls=''; }
          rows += '<div class="hist-item">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
              '<div><div>' + label + '</div><div class="ts">' + amaHubAgo(x.ts) + '</div></div>' +
              '<div class="amt ' + cls + '">' + amt + '</div>' +
            '</div></div>';
        }
      }
      body.innerHTML =
        '<div class="tabs">' +
          '<div class="tab" onclick="amaHubSwitchTab(\\'main\\')">Wallet</div>' +
          '<div class="tab active" onclick="amaHubSwitchTab(\\'history\\')">History</div>' +
        '</div>' +
        '<div class="hist-list">' + rows + '</div>' +
        '<div class="btn-row" style="margin-top:14px">' +
        '  <button class="btn-ama secondary" onclick="amaHubCloseModal()">Close</button>' +
        '</div>';
    }

    function amaHubSwitchTab(t) { amaHubTab = t; if (t==='history') amaHubRenderHistory(); else amaHubRender(); }

    async function amaHubConnect() {
      var errEl = document.getElementById('ama-connect-err');
      if (errEl) errEl.innerHTML = '';
      if (!window.amadeus || !window.amadeus.isAmadeus) {
        if (errEl) errEl.innerHTML = '<div class="err-box">Amadeus Wallet extension not found. Please install it and reload.</div>';
        return;
      }
      try {
        // requestAccounts() pops up the extension UI for approval
        var accounts = await window.amadeus.requestAccounts();
        var addr = (Array.isArray(accounts) ? accounts[0] : accounts);
        if (!addr) { if (errEl) errEl.innerHTML = '<div class="err-box">No account returned by wallet.</div>'; return; }
        var r = await fetch('/api/ama-hub/wallet', { method:'POST', headers:{'Content-Type':'application/json'},
          credentials:'same-origin', body: JSON.stringify({ address: addr }) });
        var j = await r.json();
        if (!j.ok) { if (errEl) errEl.innerHTML = '<div class="err-box">' + (j.error||'connect failed') + '</div>'; return; }
        await amaHubUpdatePill();
        await amaHubRender();
      } catch (e) {
        // User rejected, or extension error
        var msg = (e && e.message) ? e.message : String(e);
        if (errEl) errEl.innerHTML = '<div class="err-box">' + (msg.indexOf('reject') >= 0 ? 'Connection rejected in wallet.' : msg) + '</div>';
      }
    }

    async function amaHubDisconnect() {
      if (!confirm('Disconnect your AMA wallet?\\n\\nYour casino balance stays. You can re-connect any time, but on-chain deposits will only credit while a wallet is linked.')) return;
      try {
        await fetch('/api/ama-hub/wallet', { method:'DELETE', credentials:'same-origin' });
      } catch {}
      await amaHubUpdatePill();
      await amaHubRender();
    }

    async function amaHubWithdraw() {
      var inp = document.getElementById('ama-withdraw-amt');
      var st = document.getElementById('ama-withdraw-status');
      var amt = parseFloat((inp && inp.value) || '0');
      st.innerHTML = '';
      if (!isFinite(amt) || amt <= 0) { st.innerHTML = '<div class="err-box">Enter a valid amount.</div>'; return; }
      if (!confirm('Withdraw ' + amt + ' AMA to your connected wallet?\\n\\nA small chain fee (~1 AMA) will be reserved on top.')) return;
      st.innerHTML = '<div class="info-box">Sending tx, please wait…</div>';
      try {
        var r = await fetch('/api/ama-hub/withdraw', { method:'POST', headers:{'Content-Type':'application/json'},
          credentials:'same-origin', body: JSON.stringify({ amount: amt }) });
        var j = await r.json();
        if (!j.ok) { st.innerHTML = '<div class="err-box">' + (j.error||'withdraw failed') + '</div>'; return; }
        st.innerHTML = '<div class="ok-box">Withdrawn ' + amt + ' AMA. Tx: ' + (j.txHash||'').slice(0,16) + '…</div>';
        if (inp) inp.value = '';
        await amaHubUpdatePill();
        setTimeout(amaHubRender, 1500);
      } catch (e) {
        st.innerHTML = '<div class="err-box">' + e.message + '</div>';
      }
    }

    // Auto-refresh pill on every page
    amaHubUpdatePill();
    setInterval(amaHubUpdatePill, 30000);
    </script>`;
}

function loginPage() {
  return `<!DOCTYPE html><html><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>greifbot — Login</title>
    <style>
      ${baseCSS()}
      .login-wrap { display:flex; justify-content:center; align-items:center; min-height:100vh; }
      .login-box { background:#111827; border:1px solid #1e293b; border-radius:16px; padding:40px; width:360px; }
      .login-box h1 { text-align:center; margin-bottom:28px; font-size:26px; font-weight:800; letter-spacing:-0.5px; }
      .login-box h1 span { background:linear-gradient(135deg,#10b981,#34d399); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
      .login-box input { width:100%; padding:12px 16px; margin-bottom:12px; background:#0a0e17; border:1px solid #1e293b;
                          border-radius:8px; color:#e2e8f0; font-size:14px; outline:none; transition:border-color .2s; }
      .login-box input:focus { border-color:#10b981; box-shadow:0 0 0 3px rgba(16,185,129,0.1); }
      .login-box button { width:100%; padding:12px; background:linear-gradient(135deg,#10b981,#059669); color:#fff; border:none; border-radius:8px;
                           font-size:15px; font-weight:700; cursor:pointer; transition:opacity .2s; }
      .login-box button:hover { opacity:0.9; }
      .error { color:#ef4444; text-align:center; margin-bottom:12px; font-size:13px; }
    </style>
  </head><body>
    <div class="login-wrap">
      <form class="login-box" method="POST" action="/login">
        <h1>greif<span>bot</span></h1>
        ${`<div class="error" style="display:none">Falscher Benutzername oder Passwort</div>`}
        <input name="username" placeholder="Username" autofocus>
        <input name="password" type="password" placeholder="Password">
        <button type="submit">Login</button>
      </form>
    </div>
    <script>if(location.search.includes('error'))document.querySelector('.error').style.display='block';</script>
  </body></html>`;
}


// Shared credential-status banner for bot pages
// Displays differently based on bot config status:
//   - configured     → green "✓ Configured" pill
//   - missing (new)  → amber "🔑 Setup required"
//   - missing (legacy) → blue "ℹ Using container creds"
function credBanner(botKey, opts = {}) {
  const wrapStyle = "max-width:1400px;margin:14px auto 0;padding:0 24px";
  return `
  <div style="${wrapStyle}">
    <div id="cred-banner-missing" style="display:none; padding:12px 16px; border-radius:10px;
         background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.3); color:#fbbf24; font-size:13px">
      🔑 <b>Setup required.</b> ${opts.missingMsg || 'Configure API keys/wallet to enable this bot.'}
      <a href="/setup-bots" style="color:#10b981; margin-left:8px; font-weight:700">→ Configure now</a>
    </div>
    <div id="cred-banner-legacy" style="display:none; padding:12px 16px; border-radius:10px;
         background:rgba(96,165,250,0.08); border:1px solid rgba(96,165,250,0.3); color:#93c5fd; font-size:13px">
      ℹ <b>Using container credentials.</b> Bot runs with creds from <code>.env</code>.
      <a href="/setup-bots" style="color:#10b981; margin-left:8px; font-weight:700">→ Override in Bot Setup</a>
    </div>
    <div id="cred-banner-ok" style="display:none; padding:12px 16px; border-radius:10px;
         background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); color:#86efac; font-size:13px">
      ✓ <b>Configured.</b> Credentials are set.
      <a href="/setup-bots" style="color:#10b981; margin-left:8px; font-weight:700">→ Edit</a>
    </div>
  </div>
  <script>
    (function(){
      const LEGACY = ${JSON.stringify(["funding-arb","tradingbot","copiebot","dcabot"])};
      const KEY = ${JSON.stringify(botKey)};
      fetch('/api/creds/status').then(r=>r.json()).then(d => {
        const configured = d?.status?.[KEY];
        if (configured) document.getElementById('cred-banner-ok').style.display = 'block';
        else if (LEGACY.includes(KEY)) document.getElementById('cred-banner-legacy').style.display = 'block';
        else document.getElementById('cred-banner-missing').style.display = 'block';
      }).catch(()=>{});
    })();
  </script>`;
}

// Lock page — shown instead of bot UI when credentials are not configured
function credLockedPage(spec, botKey, user) {
  const fields = (spec.fields || []).map(f => `<li><b>${f.label}</b>${f.required ? '' : ' <span style="color:#64748b">(optional)</span>'}</li>`).join("");
  return `<!DOCTYPE html><html><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>greifbot — ${spec.name} (locked)</title>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${baseCSS()}
  .lock-wrap { max-width: 720px; margin: 0 auto; padding: 60px 24px; }
  .lock-card {
    background: linear-gradient(135deg, rgba(245,158,11,0.04) 0%, rgba(8,12,20,0.9) 100%);
    border: 1px solid rgba(245,158,11,0.3); border-radius: 16px;
    padding: 40px 36px; text-align: center; position: relative;
    box-shadow: 0 0 50px rgba(245,158,11,0.06), inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .lock-card::before, .lock-card::after {
    content:''; position:absolute; width:24px; height:24px; border:2px solid #f59e0b; opacity:0.5;
  }
  .lock-card::before { top:-1px; left:-1px; border-right:none; border-bottom:none; border-top-left-radius:16px; }
  .lock-card::after  { bottom:-1px; right:-1px; border-left:none; border-top:none; border-bottom-right-radius:16px; }
  .lock-icon-row { font-size: 48px; margin-bottom: 12px; }
  .lock-icon-row .lock { color: #f59e0b; filter: drop-shadow(0 0 12px rgba(245,158,11,0.6)); margin-left: 6px; }
  .lock-card h1 {
    font-family:'Orbitron',sans-serif; font-size: 28px; font-weight: 900; letter-spacing: 1px;
    background: linear-gradient(135deg, #f59e0b, #fbbf24);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    margin-bottom: 8px;
  }
  .lock-card .desc { color:#94a3b8; font-size: 14px; margin-bottom: 24px; line-height: 1.5; }
  .lock-card .pill {
    display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 11px;
    background: rgba(245,158,11,0.12); color: #fbbf24; border: 1px solid rgba(245,158,11,0.4);
    font-family: 'Orbitron',sans-serif; letter-spacing: 0.6px; font-weight: 700; margin-bottom: 18px;
  }
  .req-list {
    background: rgba(8,12,20,0.5); border: 1px solid #1e293b; border-radius: 10px;
    padding: 18px 24px; margin: 22px auto 0; text-align: left; max-width: 460px;
  }
  .req-list h3 {
    font-family:'Orbitron',sans-serif; font-size: 11px; color:#64748b;
    text-transform: uppercase; letter-spacing: 0.6px; font-weight: 600; margin-bottom: 10px;
  }
  .req-list ul { list-style: none; padding: 0; }
  .req-list li {
    padding: 6px 0; color: #cbd5e1; font-size: 13px; display: flex; align-items: center; gap: 8px;
    border-bottom: 1px dashed rgba(30,41,59,0.6);
  }
  .req-list li:last-child { border-bottom: none; }
  .req-list li::before { content: '→'; color: #f59e0b; font-weight: 700; }
  .actions { display: flex; gap: 12px; justify-content: center; margin-top: 24px; }
  .btn {
    padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700;
    font-family: 'Orbitron',sans-serif; letter-spacing: 1px; font-size: 12px;
    transition: all .15s; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn-primary { background: linear-gradient(135deg, #f59e0b, #fbbf24); color: #04080f;
                  box-shadow: 0 4px 14px rgba(245,158,11,0.3); }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(245,158,11,0.4); }
  .btn-ghost { background: transparent; color:#94a3b8; border: 1px solid #334155; }
  .btn-ghost:hover { color:#e2e8f0; border-color:#475569; }
</style></head>
<body>
${navbar(botKey)}
<div class="lock-wrap">
  <div class="lock-card">
    <div class="pill">🔒 LOCKED</div>
    <div class="lock-icon-row">${spec.icon || '🤖'} <span class="lock">🔒</span></div>
    <h1>${spec.name}</h1>
    <p class="desc">${spec.description || 'Configure your API credentials to unlock this bot.'}</p>
    <div class="actions">
      <a class="btn btn-primary" href="/setup-bots">🔑 Configure now</a>
      <a class="btn btn-ghost" href="/ama-hub">← Back to AMA Hub</a>
    </div>
    <div class="req-list">
      <h3>What you need</h3>
      <ul>${fields}</ul>
    </div>
  </div>
</div>
</body></html>`;
}

module.exports = { baseCSS, navbar, loginPage, credBanner, credLockedPage };
