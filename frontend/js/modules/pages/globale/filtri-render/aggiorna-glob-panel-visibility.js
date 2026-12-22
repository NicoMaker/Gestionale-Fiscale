function _aggiornaGlobPanelVisibility() {
  const container = document.getElementById("glob-tip-filtro-container");
  if (!container) return;
  container.style.display = _globTipFiltroPanelOpen ? "block" : "none";
  container.onclick = function (e) {
    e.stopPropagation();
  };
  const btn = document.getElementById("glob-tip-filtro-toggle-btn");
  if (btn) {
    btn.innerHTML = _globTipFiltroPanelOpen
      ? '<button class="btn btn-xs btn-secondary" onclick="closeGlobTipFiltroPanel(event)">✕ Chiudi</button>'
      : '<button class="btn btn-xs btn-secondary" onclick="toggleGlobTipFiltroPanel(event)">▼ Espandi</button>';
  }
}

function _aggiornaGlobTipFiltroCounter() {
  const badge = document.getElementById("glob-tip-filtro-count");
  if (!badge) return;
  const keys = _getActiveFiltroKeys();
  const allKeys =
    typeof window._getAllKeys === "function" ? window._getAllKeys() : [];
  const isNone = _isManualNessuno() || keys.size === 0;
  const isAll = !isNone && keys.size === allKeys.length;
  if (isNone) {
    badge.textContent = "0";
    badge.style.display = "inline-flex";
    badge.style.background = "var(--red)";
  } else if (isAll) {
    badge.textContent = "";
    badge.style.display = "none";
  } else {
    badge.textContent = keys.size;
    badge.style.display = "inline-flex";
    badge.style.background = "var(--accent)";
  }
}

function _refreshGlobTipFiltroPanel() {
  const container = document.getElementById("glob-tip-filtro-container");
  if (!container || !_globTipFiltroPanelOpen) return;
  if (typeof renderTipologieFiltroPanel === "function") {
    const tmp = document.createElement("div");
    tmp.innerHTML = renderTipologieFiltroPanel();
    container.innerHTML = "";
    container.appendChild(tmp.firstChild);
  }
  container.style.display = "block";
  _aggiornaGlobTipFiltroCounter();
}

function clientePassaFiltroTipologie(c) {
  const activeFiltroKeys = _getActiveFiltroKeys();
  const isNone = _isManualNessuno();
  const allKeys =
    typeof window._getAllKeys === "function" ? window._getAllKeys() : [];

  if (
    activeFiltroKeys.size === 0 ||
    (allKeys.length > 0 && activeFiltroKeys.size === allKeys.length)
  ) {
    return true;
  }

  if (isNone) {
    return false;
  }
  const tipCod = c.tipologia_codice || "";
  const col2DbToLabel = window.COL2_DB_TO_LABEL || {
    privato: "Privato",
    ditta: "Ditta Individuale",
    socio: "Socio",
    professionista: "Professionista",
  };
  const col3DbToLabel = window.COL3_DB_TO_LABEL || {
    ordinario: "Ordinario",
    ordinaria: "Ordinaria",
    semplificato: "Semplificato",
    semplificata: "Semplificata",
    forfettario: "Forfettario",
  };
  const col2Raw = (c.col2 || "").toLowerCase();
  const col3Raw = (c.col3 || "").toLowerCase();
  const col2Display = col2DbToLabel[col2Raw] || "";
  const col3Display = col3DbToLabel[col3Raw] || "";
  const per = c.periodicita || "";
  const keysArray = Array.from(activeFiltroKeys);
  for (let i = 0; i < keysArray.length; i++) {
    const key = keysArray[i];
    const parts = key.split("|");
    const kTip = parts[0];
    const kCol2 = parts[1] || "";
    const kCol3 = parts[2] || "";
    const kPer = parts[3] || "";
    if (kTip !== tipCod) continue;
    if (kCol2 && kCol2 !== col2Display && kCol2.toLowerCase() !== col2Raw)
      continue;
    if (kCol3 && kCol3 !== col3Display && kCol3.toLowerCase() !== col3Raw)
      continue;
    if (kPer && kPer !== per) continue;
    return true;
  }
  return false;
}

function clientePassaFiltroStato(periodi, filtroClienteStato) {
  if (!filtroClienteStato) return true;
  let hasInCorso = false,
    hasDaFare = false,
    hasCompletato = false,
    hasNA = false;
  let tuttiComp = true,
    nessunAvanz = true;
  for (let i = 0; i < periodi.length; i++) {
    const stato = periodi[i].stato;
    if (stato === "in_corso") hasInCorso = true;
    if (stato === "da_fare") hasDaFare = true;
    if (stato === "completato") hasCompletato = true;
    if (stato === "n_a") hasNA = true;
    if (stato !== "completato" && stato !== "n_a") tuttiComp = false;
    if (stato !== "da_fare") nessunAvanz = false;
  }
  switch (filtroClienteStato) {
    case "con_in_corso":
      return hasInCorso;
    case "senza_in_corso":
      return !hasInCorso;
    case "tutti_completati":
      return tuttiComp;
    case "con_da_fare":
      return hasDaFare;
    case "solo_da_fare":
      return nessunAvanz;
    case "non_completati":
      return !tuttiComp;
    case "con_na":
      return hasNA;
    default:
      return true;
  }
}
