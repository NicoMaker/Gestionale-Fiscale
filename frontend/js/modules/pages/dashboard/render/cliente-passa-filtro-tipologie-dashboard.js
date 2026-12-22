function clientePassaFiltroTipologieDashboard(adempimento) {
  const keys =
    typeof _getActiveFiltroKeys === "function"
      ? _getActiveFiltroKeys()
      : new Set();
  const allKeys =
    typeof window._getAllKeys === "function" ? window._getAllKeys() : [];
  const isNone = window._filtroManualeNessuno;
  const isAll = !isNone && keys.size === allKeys.length;

  if (keys.size === 0 || isAll) return true;
  if (isNone) return false;

  if (adempimento.cliente_tipologia_codice) {
    const tipCod = adempimento.cliente_tipologia_codice;
    return Array.from(keys).some(function (key) {
      return key.split("|")[0] === tipCod;
    });
  }
  return true;
}

function closeDashTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _dashTipFiltroPanelOpen = false;
  _salvaFiltriDashboardSuStorage();
  _aggiornaDashPanelVisibility();
}

function goVistaGlobaleAdp(nomi) {
  const lista = Array.isArray(nomi) ? nomi : [nomi];
  state.globalePreFiltroAdp = lista.length === 1 ? lista[0] : "";
  state.globalePreFiltroAdpMulti = lista;
  document.querySelectorAll(".nav-item").forEach(function (x) {
    x.classList.remove("active");
  });
  const nav = document.querySelector('[data-page="scadenzario_globale"]');
  if (nav) nav.classList.add("active");
  state.dashSearch = "";
  state.dashFiltroStatoAdp = "";
  renderPage("scadenzario_globale");
}

function onDashAdpSearch(val) {
  state.dashSearch = val;
  if (state.dashStats) updateDashboardContent(state.dashStats);
}

function onDashFiltroStatoAdp() {
  const el = document.getElementById("dash-filtro-stato-adp");
  state.dashFiltroStatoAdp = el ? el.value : "";
  if (state.dashStats) updateDashboardContent(state.dashStats);
}

function renderDashboard(stats) {
  if (!state._dashRendered) buildDashboardShell(stats);
  state.dashStats = stats;
  updateDashboardContent(stats);
  if (typeof initializeTipologieFilter === "function")
    initializeTipologieFilter();
  _refreshDashTipFiltroPanel();
  _aggiornaDashTipFiltroCounter();
}

function resetDashFiltri() {
  state.dashSearch = "";
  state.dashFiltroStatoAdp = "";
  if (state.dashAdpSelezionati) state.dashAdpSelezionati.clear();
  const searchEl = document.getElementById("dash-adp-search");
  if (searchEl) searchEl.value = "";
  const statoEl = document.getElementById("dash-filtro-stato-adp");
  if (statoEl) statoEl.value = "";
  if (typeof initializeTipologieFilter === "function")
    initializeTipologieFilter();
  _refreshDashTipFiltroPanel();
  _aggiornaDashTipFiltroCounter();
  if (state.dashStats) updateDashboardContent(state.dashStats);
}

function toggleDashAdpCard(nome, event) {
  if (event) event.stopPropagation();
  const sel = _getDashSelezionati();
  if (sel.has(nome)) sel.delete(nome);
  else sel.add(nome);
  if (state.dashStats) updateDashboardContent(state.dashStats);
}

function toggleDashTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _dashTipFiltroPanelOpen = !_dashTipFiltroPanelOpen;
  _salvaFiltriDashboardSuStorage();
  _aggiornaDashPanelVisibility();
  if (_dashTipFiltroPanelOpen) _refreshDashTipFiltroPanel();
}
