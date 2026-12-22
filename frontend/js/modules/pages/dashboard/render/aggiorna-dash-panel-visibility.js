// setApplicaModalita è definita in applica-modal.js (caricato dopo questo
// file) ed è già globale di suo: nessuna esportazione necessaria qui.

// ═══════════════════════════════════════════════════════════════
// FUNZIONI DASHBOARD CONDIVISE (usate anche dalla pagina Cestino)
// Consolidate qui per evitare duplicazioni tra i file.
// ═══════════════════════════════════════════════════════════════
function _aggiornaDashPanelVisibility() {
  const container = document.getElementById("dash-tip-filtro-container");
  if (!container) return;
  container.style.display = _dashTipFiltroPanelOpen ? "block" : "none";
  const btn = document.getElementById("dash-tip-filtro-toggle-btn");
  if (btn) {
    btn.innerHTML = _dashTipFiltroPanelOpen
      ? '<button class="btn btn-xs btn-secondary" onclick="closeDashTipFiltroPanel(event)">✕ Chiudi</button>'
      : '<button class="btn btn-xs btn-secondary" onclick="toggleDashTipFiltroPanel(event)">▼ Espandi</button>';
  }
}

function _aggiornaDashTipFiltroCounter() {
  const badge = document.getElementById("dash-tip-filtro-count");
  const warning = document.getElementById("dash-tip-filtro-warning");
  if (!badge) return;

  const keys =
    typeof _getActiveFiltroKeys === "function"
      ? _getActiveFiltroKeys()
      : new Set();
  const allKeys =
    typeof window._getAllKeys === "function" ? window._getAllKeys() : [];
  const isNone = window._filtroManualeNessuno || keys.size === 0;
  const isAll = !isNone && keys.size === allKeys.length;

  if (isNone) {
    badge.textContent = "0";
    badge.style.display = "inline-flex";
    badge.style.background = "var(--red)";
    if (warning) warning.style.display = "inline";
  } else if (isAll) {
    badge.textContent = "";
    badge.style.display = "none";
    if (warning) warning.style.display = "none";
  } else {
    badge.textContent = keys.size;
    badge.style.display = "inline-flex";
    badge.style.background = "var(--accent)";
    if (warning) warning.style.display = "none";
  }
}

function _getDashSelezionati() {
  if (!state.dashAdpSelezionati) state.dashAdpSelezionati = new Set();
  return state.dashAdpSelezionati;
}

function _getStorageKeys() {
  return {
    FILTRI: "gestionale_filtri_tipologie",
    NESSUNO: "gestionale_filtri_nessuno",
    PANNELLO_APERTO: "gestionale_filtri_pannello_aperto",
  };
}

function _refreshDashTipFiltroPanel() {
  const container = document.getElementById("dash-tip-filtro-container");
  if (!container) return;
  if (typeof renderTipologieFiltroPanel !== "function") return;

  if (_dashFiltroObserver) {
    _dashFiltroObserver.disconnect();
    _dashFiltroObserver = null;
  }

  const tmp = document.createElement("div");
  tmp.innerHTML = renderTipologieFiltroPanel();
  container.innerHTML = "";
  container.appendChild(tmp.firstChild);

  container.style.display = _dashTipFiltroPanelOpen ? "block" : "none";
  _aggiornaDashTipFiltroCounter();
}

function _renderDashMultiselBar() {
  const bar = document.getElementById("dash-multisel-bar");
  if (!bar) return;
  const sel = _getDashSelezionati();
  if (sel.size === 0) {
    bar.classList.remove("is-visible");
    bar.innerHTML = "";
    return;
  }
  bar.classList.add("is-visible");
  bar.innerHTML =
    "<span><strong>" +
    sel.size +
    "</strong> adempiment" +
    (sel.size === 1 ? "o selezionato" : "i selezionati") +
    "</span>" +
    '<button class="btn btn-sm btn-primary" onclick="selezionaTuttiDashAdpVisibili()">✅ Seleziona tutti</button>' +
    '<button class="btn btn-sm btn-primary" onclick="apriVistaGlobaleDaSelezione()">🌐 Apri in Vista Globale</button>' +
    '<button class="btn btn-sm btn-secondary" onclick="clearDashAdpSelezione()">✕ Deseleziona tutto</button>';
}

function _salvaFiltriDashboardSuStorage() {
  try {
    const keys =
      typeof window._activeFiltroKeys !== "undefined"
        ? window._activeFiltroKeys
        : new Set();
    const nessuno =
      typeof window._filtroManualeNessuno !== "undefined"
        ? window._filtroManualeNessuno
        : false;

    const filtriData = {
      keys: Array.from(keys),
      nessuno: nessuno,
      pannelloAperto: _dashTipFiltroPanelOpen,
    };
    localStorage.setItem(_getStorageKeys().FILTRI, JSON.stringify(filtriData));
  } catch (e) {
    console.warn("[dashboard.js] Errore salvataggio filtri:", e);
  }
}

function adempimentoPassaFiltroStato(a, ss) {
  if (!ss) return true;
  const inCorso = a.totale - a.completati - a.da_fare - (a.na || 0);
  if (ss === "da_fare") return a.da_fare > 0;
  if (ss === "in_corso") return inCorso > 0;
  if (ss === "completato") return a.completati > 0;
  if (ss === "n_a") return (a.na || 0) > 0;
  return true;
}

function apriVistaGlobaleDaSelezione() {
  const sel = Array.from(_getDashSelezionati());
  if (sel.length === 0) return;
  goVistaGlobaleAdp(sel);
}

function clearDashAdpSelezione() {
  _getDashSelezionati().clear();
  if (state.dashStats) updateDashboardContent(state.dashStats);
}
