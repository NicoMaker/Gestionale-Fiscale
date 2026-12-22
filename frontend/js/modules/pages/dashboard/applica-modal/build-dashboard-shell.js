// ═══════════════════════════════════════════════════════════════
// DASHBOARD-APPLICA.JS — Shell dashboard, clienti senza adempimenti,
//                         modal applica/elimina adempimenti su clienti
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// DASHBOARD.JS — Dashboard con statistiche e clienti senza adempimenti
// ═══════════════════════════════════════════════════════════════

function buildDashboardShell(stats) {
  document.getElementById("content").innerHTML = `
    <div class="stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:24px">
      <div class="stat-card"><div class="stat-label">Clienti Attivi</div><div class="stat-value v-blue">${stats.totClienti}</div></div>
      <div class="stat-card"><div class="stat-label" id="ds-lbl-tot">Adempimenti ${stats.anno}</div><div class="stat-value" id="ds-tot">-</div></div>
      <div class="stat-card"><div class="stat-label">Completati</div><div class="stat-value v-green" id="ds-comp">-</div><div class="prog-bar"><div class="prog-fill green" id="ds-prog" style="width:0%"></div></div><div class="stat-sub" id="ds-perc">0%</div></div>
      <div class="stat-card"><div class="stat-label">Da Fare</div><div class="stat-value v-yellow" id="ds-dafare">-</div></div>
      <div class="stat-card"><div class="stat-label">In Corso</div><div class="stat-value v-purple" id="ds-incorso">-</div></div>
      <div class="stat-card"><div class="stat-label">N/A</div><div class="stat-value" style="color:var(--text3)" id="ds-na">${stats.na || 0}</div></div>
    </div>

    <!-- ⭐ CLIENTI SENZA ADEMPIMENTI -->
    <div class="table-wrap" style="margin-bottom:20px" id="clienti-senza-adp-section">
      <div class="table-header">
        <h3>⚠️ Clienti senza adempimenti per l'anno ${stats.anno}</h3>
        <div>
          <button class="btn btn-sm btn-primary" onclick="apriApplicaAdempimentiPerVuoti()" style="background: var(--orange); border-color: var(--orange);">
            ✨ Assegna adempimenti
          </button>
        </div>
      </div>
      <div id="clienti-senza-adp-list" style="padding: 16px; min-height: 100px;">
        <div style="text-align: center; padding: 20px; color: var(--text3);">
          ⏳ Caricamento clienti...
        </div>
      </div>
    </div>

    <!-- ⭐ FILTRO TIPOLOGIE CLIENTI (DASHBOARD) — identico a clienti.js -->
    <div style="margin-bottom:16px">
      <div id="dash-tip-filtro-header-row"
           style="display:flex;align-items:center;gap:10px;margin-bottom:6px;padding:10px 14px;background:var(--s2);border:1px solid var(--b0);border-radius:var(--r-sm);">
        <span style="font-size:12px;font-weight:700;color:var(--t2);text-transform:uppercase;letter-spacing:.06em">🏷️ Filtra per Tipologia Clienti</span>
        <span id="dash-tip-filtro-count"
              style="display:none;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;background:var(--red);color:#fff;border-radius:10px;font-size:11px;font-weight:700">0</span>
        <span id="dash-tip-filtro-warning"
              style="font-size:11px;color:var(--red);font-weight:700;display:none">⚠️ Nessuno selezionato</span>
        <div id="dash-tip-filtro-toggle-btn" style="margin-left:auto" onclick="event.stopPropagation()">
          <button class="btn btn-xs btn-secondary" onclick="event.stopPropagation(); toggleDashTipFiltroPanel(event)">▼ Espandi</button>
        </div>
      </div>
      <div id="dash-tip-filtro-container" style="display:none"></div>
    </div>

    <!-- ⭐ Applica Adempimenti Esistenti a Clienti -->
    <div class="table-wrap" style="margin-bottom:20px">
      <div class="table-header">
        <h3>📋 Applica Adempimenti Esistenti a Clienti</h3>
        <div>
          <button class="btn btn-primary" onclick="openApplicaAdempimenti()" style="background: var(--purple); border-color: var(--purple);">
            ✨ Applica Adempimenti
          </button>
        </div>
      </div>
      <div style="padding: 16px; background: var(--surface2); border-radius: 8px; margin: 12px; font-size: 13px; color: var(--text2);">
        💡 Seleziona <strong>uno o più adempimenti</strong> e <strong>uno o più clienti</strong>.
        Gli adempimenti già presenti vengono conservati.
      </div>
    </div>

    <div class="table-wrap">
      <div class="table-header no-print" style="flex-wrap:wrap;gap:10px">
        <h3 id="dash-adp-count-title">Adempimenti ${stats.anno}</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;flex:1">
          <div class="dash-filtri-bar" style="display:flex;gap:6px;align-items:center;margin-left:auto;flex-wrap:wrap">
            <select class="select" id="dash-filtro-stato-adp" style="width:170px;font-size:13px" onchange="onDashFiltroStatoAdp()">
              <option value="">📋 Tutti gli stati</option>
              <option value="da_fare">☐ Da fare</option>
              <option value="in_corso">🔄 In corso</option>
              <option value="completato">✅ Completato</option>
              <option value="n_a">➖ N/A</option>
            </select>
            <div class="search-wrap" style="width:220px">
              <span class="search-icon">🔍</span>
              <input class="input" id="dash-adp-search" placeholder="Cerca nome, codice..." oninput="onDashAdpSearch(this.value)" style="font-size:13px">
            </div>
            <button class="btn btn-sm btn-primary" onclick="resetDashFiltri()">⟳ Tutti</button>
          </div>
        </div>
      </div>
      <div id="dash-multisel-bar" class="dash-multisel-bar"></div>
      <div id="dash-adp-grid" style="padding:16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px"></div>
    </div>`;

  state._dashRendered = true;
  caricaClientiSenzaAdempimenti();

  // Inizializza filtri tipologie e pannello dashboard
  setTimeout(function () {
    if (typeof initializeTipologieFilter === "function")
      initializeTipologieFilter();

    // Carica stato pannello da storage
    try {
      const saved = localStorage.getItem(_getStorageKeys().FILTRI);
      if (saved) {
        const filtriData = JSON.parse(saved);
        _dashTipFiltroPanelOpen = filtriData.pannelloAperto || false;
      }
    } catch (e) {
      console.warn("[dashboard.js] Errore caricamento stato pannello:", e);
    }

    // Event listener per sincronizzazione filtri solo se siamo nella dashboard
    window.addEventListener("filtriTipologieAggiornati", function (e) {
      // Verifica che siamo effettivamente nella dashboard prima di aggiornare
      if (document.getElementById("dash-adp-grid")) {
        // NON sovrascrivere _dashTipFiltroPanelOpen con pannelloAperto di clienti.js:
        // i due pannelli sono indipendenti e hanno stati separati.
        _refreshDashTipFiltroPanel();
        _aggiornaDashTipFiltroCounter();
        if (state.dashStats) updateDashboardContent(state.dashStats);
      }
    });

    _refreshDashTipFiltroPanel();
    _aggiornaDashTipFiltroCounter();
  }, 100);
}

// ─── CLIENTI SENZA ADEMPIMENTI ────────────────────────────────

function caricaClientiSenzaAdempimenti() {
  if (!socket) return;
  socket.emit("get:clienti_senza_adempimenti", { anno: state.anno });
}
