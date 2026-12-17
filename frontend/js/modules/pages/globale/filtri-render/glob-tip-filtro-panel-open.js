// ═══════════════════════════════════════════════════════════════
// GLOBALE-FILTRI.JS — Storage filtri, panel tipologie, funzioni helper,
//                     render pagina principale e select clienti, header
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// GLOBALE.JS — Vista Globale scadenzario tutti i clienti
// ═══════════════════════════════════════════════════════════════

let _globTipFiltroPanelOpen = false;

// ─── CONDIVISIONE STORAGE CON CLIENTI.JS ─────────────────────
function _getGlobStorageKeys() {
  return {
    FILTRI: "gestionale_filtri_tipologie",
    NESSUNO: "gestionale_filtri_nessuno",
    PANNELLO_APERTO: "gestionale_filtri_pannello_aperto",
  };
}

function _salvaFiltriGlobaleSuStorage() {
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
      pannelloAperto: _globTipFiltroPanelOpen,
    };
    localStorage.setItem(
      _getGlobStorageKeys().FILTRI,
      JSON.stringify(filtriData),
    );
  } catch (e) {
    console.warn("[globale.js] Errore salvataggio filtri:", e);
  }
}

function _caricaFiltriGlobaleDaStorage() {
  try {
    const saved = localStorage.getItem(_getGlobStorageKeys().FILTRI);
    if (saved) {
      const filtriData = JSON.parse(saved);
      _globTipFiltroPanelOpen = filtriData.pannelloAperto || false;
      return true;
    }
  } catch (e) {
    console.warn("[globale.js] Errore caricamento filtri:", e);
  }
  return false;
}

function calcolaGlobaleStats(data) {
  const totale = data.length;
  let comp = 0,
    daF = 0,
    inC = 0;
  for (let i = 0; i < data.length; i++) {
    const r = data[i];
    if (r.stato === "completato") comp++;
    else if (r.stato === "da_fare") daF++;
    else if (r.stato === "in_corso") inC++;
  }
  const clientiSet = {},
    adpSet = {};
  for (let j = 0; j < data.length; j++) {
    const row = data[j];
    clientiSet[row.cliente_id] = true;
    adpSet[row.adempimento_nome] = true;
  }
  return {
    totale: totale,
    comp: comp,
    daF: daF,
    inC: inC,
    clienti: Object.keys(clientiSet).length,
    adempimenti: Object.keys(adpSet),
  };
}

function _globCfg() {
  if (window.TIPOLOGIE_CONFIG) return window.TIPOLOGIE_CONFIG;
  if (!window._globCfgFetchStarted) {
    window._globCfgFetchStarted = true;
    fetch("json/tipologie-data.json")
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        window.TIPOLOGIE_CONFIG = data;
      })
      .catch(function (e) {
        console.error("[globale.js] fetch tipologie-data.json:", e);
      });
  }
  return {};
}

function _getActiveFiltroKeys() {
  if (typeof window._activeFiltroKeys !== "undefined")
    return window._activeFiltroKeys;
  if (typeof _activeFiltroKeys !== "undefined") return _activeFiltroKeys;
  return new Set();
}

function _isManualNessuno() {
  return typeof window._filtroManualeNessuno !== "undefined"
    ? window._filtroManualeNessuno
    : false;
}

function toggleGlobTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _globTipFiltroPanelOpen = !_globTipFiltroPanelOpen;
  _salvaFiltriGlobaleSuStorage();
  _aggiornaGlobPanelVisibility();
}

function closeGlobTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _globTipFiltroPanelOpen = false;
  _salvaFiltriGlobaleSuStorage();
  _aggiornaGlobPanelVisibility();
}
