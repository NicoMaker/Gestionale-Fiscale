// ═══════════════════════════════════════════════════════════════
// CLIENTI.JS — Gestione clienti con configurazione annuale
// Configurazione letta da: json/tipologie-data.json
// ═══════════════════════════════════════════════════════════════

let currentClienteAnno = new Date().getFullYear();

let currentClienteId = null;

let lastClienteFormValues = {
  col2: "",
  col3: "",
  col4: "",
};

// ─── CARICAMENTO CONFIG JSON ──────────────────────────────────
// _TIPOLOGIE_DATA è null finché il fetch non completa.
// _cfgReady è una Promise che si risolve appena i dati sono disponibili.
let _TIPOLOGIE_DATA = null;

const _cfgReady = (async () => {
  try {
    const res = await fetch("json/tipologie-data.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _TIPOLOGIE_DATA = await res.json();
    // Esponi anche globalmente per globale.js (caricato separatamente)
    window.TIPOLOGIE_CONFIG = _TIPOLOGIE_DATA;
    // Colori/icone/descrizioni delle tipologie: il JSON è la fonte di verità (constants.js tiene solo il valore iniziale)
    Object.entries(_TIPOLOGIE_DATA.tipologie || {}).forEach(
      ([codice, info]) => {
        TIPOLOGIE_INFO[codice] = { ...(TIPOLOGIE_INFO[codice] || {}), ...info };
      },
    );
    // Ora che i dati ci sono, inizializza i filtri e le mappe
    initializeTipologieFilter();
    _syncGlobalFiltroKeys();
  } catch (e) {
    console.error(
      "[clienti.js] Impossibile caricare json/tipologie-data.json:",
      e,
    );
    _TIPOLOGIE_DATA = {};
    window.TIPOLOGIE_CONFIG = {};
  }
})();

// Accessor sincrono — restituisce l'oggetto già caricato oppure {}
// (tutte le funzioni che lo usano vengono chiamate dopo il DOM ready,
//  quindi _TIPOLOGIE_DATA è già popolato quando servono)
function _cfg() {
  if (!_TIPOLOGIE_DATA) {
    // Caso raro: chiamata prima che il fetch completi
    return window.TIPOLOGIE_CONFIG || {};
  }
  return _TIPOLOGIE_DATA;
}

// Espone una funzione per attendere il caricamento (usabile da altri moduli)
window._cfgReady = _cfgReady;

// ─── COSTRUISCE TIPOLOGIE_PERCORSI_DATA DAL JSON ──────────────
// Shape identica alla versione hardcoded, così il resto del codice
// continua a funzionare senza modifiche.
function _buildTipologiePercorsiData() {
  const cfg = _cfg();
  if (!cfg.percorsi || !cfg.tipologie) return {};
  const out = {};
  Object.entries(cfg.percorsi).forEach(([tipCod, percorsiArr]) => {
    const tipMeta = cfg.tipologie[tipCod] || {};
    out[tipCod] = {
      color: tipMeta.color || "#888",
      icon: tipMeta.icon || "📋",
      desc: tipMeta.desc || tipCod,
      percorsi: percorsiArr.map((p) => ({
        col2: p.col2Label,
        col3: p.col3Label,
        codice: p.codice,
        hasPer: p.hasPer,
        isForf: p.isForfettario,
      })),
    };
  });
  return out;
}

// Getter lazy: si ricalcola dal JSON ogni volta, così un hot-reload
// del JSON viene recepito immediatamente.
function _getTipologiePercorsiData() {
  return _buildTipologiePercorsiData();
}

// ─── MAPPE LABEL ↔ DB ─────────────────────────────────────────
// Costruite dinamicamente dal JSON invece di essere hardcoded.
function _buildCol2Maps() {
  const cfg = _cfg();
  const label2db = {};
  const db2label = {};
  Object.values(cfg.percorsi || {})
    .flat()
    .forEach((p) => {
      if (!p.col2Label) return;
      const db =
        p.col2Label === "Ditta Individuale"
          ? "ditta"
          : p.col2Label.toLowerCase();
      label2db[p.col2Label] = db;
      db2label[db] = p.col2Label;
    });
  return { label2db, db2label };
}

function _buildCol3Maps() {
  const cfg = _cfg();
  const label2db = {};
  const db2label = {};
  Object.values(cfg.percorsi || {})
    .flat()
    .forEach((p) => {
      if (!p.col3Label) return;
      const db = p.col3Label.toLowerCase();
      label2db[p.col3Label] = db;
      db2label[db] = p.col3Label;
    });
  return { label2db, db2label };
}

// Esposti globalmente (usati anche da globale.js)
function _col2LabelToDb() {
  return _buildCol2Maps().label2db;
}

function _col2DbToLabel() {
  return _buildCol2Maps().db2label;
}

function _col3LabelToDb() {
  return _buildCol3Maps().label2db;
}

function _col3DbToLabel() {
  return _buildCol3Maps().db2label;
}

// ─── STATO FILTRO ─────────────────────────────────────────────
// Set di chiavi attive: "TIP|col2Label|col3Label|periodicita"
// NOTA: col2 e col3 nelle chiavi usano il *label display* (non il valore DB)
let _activeFiltroKeys = new Set();

let _tipFiltroPanelOpen = false;

// ─── COSTANTE SPECIALE ────────────────────────────────────────
// Usata internamente per distinguere "nessuno selezionato manualmente"
// da "tutti selezionati".
const _FILTRO_NESSUNO = "__NESSUNO__";
