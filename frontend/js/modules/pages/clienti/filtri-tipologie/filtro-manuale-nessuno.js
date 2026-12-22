let _filtroManualeNessuno = false; // true = l'utente ha cliccato "Nessuno"

// ─── LOCAL STORAGE KEYS ───────────────────────────────────────
const _STORAGE_KEYS = {
  FILTRI: "gestionale_filtri_tipologie",
  NESSUNO: "gestionale_filtri_nessuno",
  PANNELLO_APERTO: "gestionale_filtri_pannello_aperto",
};

function _buildFiltroKey(tipCod, col2, col3, per) {
  return `${tipCod}|${col2 || ""}|${col3 || ""}|${per || ""}`;
}

function _getAllKeys() {
  const data = _getTipologiePercorsiData();
  const cfg = _cfg();
  const ivaPer = (cfg.periodicitaIva || []).map((p) => p.value);
  const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);

  const keys = [];
  Object.entries(data).forEach(([tipCod, tip]) => {
    tip.percorsi.forEach((p) => {
      const perList = p.isForf ? annPer : p.hasPer ? ivaPer : [""];
      perList.forEach((per) =>
        keys.push(_buildFiltroKey(tipCod, p.col2, p.col3, per)),
      );
    });
  });
  return keys;
}

// ─── GESTIONE PERSISTENZA ─────────────────────────────────────
function salvaFiltriSuStorage() {
  try {
    const filtriData = {
      keys: Array.from(_activeFiltroKeys),
      nessuno: _filtroManualeNessuno,
      pannelloAperto: _tipFiltroPanelOpen,
    };
    localStorage.setItem(_STORAGE_KEYS.FILTRI, JSON.stringify(filtriData));
  } catch (e) {
    console.warn("[clienti.js] Errore salvataggio filtri:", e);
  }
}

function caricaFiltriDaStorage() {
  try {
    const saved = localStorage.getItem(_STORAGE_KEYS.FILTRI);
    if (saved) {
      const filtriData = JSON.parse(saved);
      // Le chiavi filtro NON vengono ripristinate: all'ingresso è sempre "tutti"
      _tipFiltroPanelOpen = filtriData.pannelloAperto || false;
      return true;
    }
  } catch (e) {
    console.warn("[clienti.js] Errore caricamento filtri:", e);
  }
  return false;
}

// ─── INIT FILTRO: ad ogni caricamento/ingresso parte SEMPRE con tutto selezionato ──
// Le chiavi salvate in localStorage vengono ignorate (si legge solo lo stato
// del pannello aperto/chiuso). Le selezioni fatte durante la sessione restano
// valide finché non si ricarica la pagina.
let _filtriInizializzati = false;

function initializeTipologieFilter() {
  const allKeys = _getAllKeys();

  if (!_filtriInizializzati) {
    // Recupera solo lo stato del pannello (aperto/chiuso)
    caricaFiltriDaStorage();
    if (allKeys.length === 0) {
      // Config JSON non ancora caricata: riproverà alla prossima chiamata
      return;
    }
    _filtroManualeNessuno = false;
    _activeFiltroKeys = new Set(allKeys);
    _filtriInizializzati = true;
    salvaFiltriSuStorage(); // allinea lo storage allo stato "tutti"
  } else if (
    !_filtroManualeNessuno &&
    _activeFiltroKeys.size === 0 &&
    allKeys.length > 0
  ) {
    _activeFiltroKeys = new Set(allKeys);
  }
  _syncGlobalFiltroKeys();
}

// ─── NOTA: initializeTipologieFilter() viene chiamata automaticamente
// dalla _cfgReady Promise appena il JSON è caricato. ─────────

function _syncGlobalFiltroKeys() {
  window._activeFiltroKeys = _activeFiltroKeys;
  window._filtroManualeNessuno = _filtroManualeNessuno;
  window.COL2_DB_TO_LABEL = _col2DbToLabel();
  window.COL3_DB_TO_LABEL = _col3DbToLabel();
  window.COL2_LABEL_TO_DB = _col2LabelToDb();
  window.COL3_LABEL_TO_DB = _col3LabelToDb();

  // Sincronizza con altre viste aperte
  _sincronizzaFiltriGlobali();
}

function _sincronizzaFiltriGlobali() {
  // Emetti evento custom per notificare le altre viste
  const event = new CustomEvent("filtriTipologieAggiornati", {
    detail: {
      keys: Array.from(_activeFiltroKeys),
      nessuno: _filtroManualeNessuno,
      pannelloAperto: _tipFiltroPanelOpen,
    },
  });
  window.dispatchEvent(event);
}

function _isTipCodAllSelected(tipCod) {
  const data = _getTipologiePercorsiData();
  const tip = data[tipCod];
  if (!tip) return false;
  const cfg = _cfg();
  const ivaPer = (cfg.periodicitaIva || []).map((p) => p.value);
  const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);
  return tip.percorsi.every((p) => {
    const perList = p.isForf ? annPer : p.hasPer ? ivaPer : [""];
    return perList.every((per) =>
      _activeFiltroKeys.has(_buildFiltroKey(tipCod, p.col2, p.col3, per)),
    );
  });
}
