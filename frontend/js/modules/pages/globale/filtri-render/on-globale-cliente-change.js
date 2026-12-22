function onGlobaleClienteChange() {
  const clienteSel = document.getElementById("glob-sel-cliente");
  const clienteIds = clienteSel
    ? Array.from(clienteSel.selectedOptions || []).map(function (o) {
        return parseInt(o.value);
      })
    : [];
  state.globaleSelectedClienti = clienteIds;

  if (clienteIds.length > 0 && typeof selezionaTuttiTipFiltro === "function") {
    selezionaTuttiTipFiltro();
  }

  applyGlobaleFiltri();
}

// ─── CARICAMENTO DATI (SENZA FILTRO STATO) ───────────────────
function loadGlobale() {
  const filtri = {};
  const adpSel = document.getElementById("glob-filtro-adp");

  const adpValori = adpSel
    ? Array.from(adpSel.selectedOptions || []).map(function (o) {
        return o.value;
      })
    : [];

  if (adpValori.length) {
    filtri.adempimento = adpValori;
  } else if (
    state.globalePreFiltroAdpMulti &&
    state.globalePreFiltroAdpMulti.length
  ) {
    filtri.adempimento = state.globalePreFiltroAdpMulti.slice();
  } else if (state.globalePreFiltroAdp && state.globalePreFiltroAdp !== "") {
    filtri.adempimento = [state.globalePreFiltroAdp];
  }

  if (state.globaleSelectedClienti && state.globaleSelectedClienti.length)
    filtri.cliente_id = state.globaleSelectedClienti.slice();

  socket.emit("get:scadenzario_globale", { anno: state.anno, filtri: filtri });
}

// ─── GESTIONE FILTRO STATO (MULTISELECT) – VERSIONE CORRETTA ──
function applyGlobaleFiltri() {
  // Se i dati non sono ancora caricati, carica e poi il filtro verrà riapplicato automaticamente
  if (!state.scadGlobale) {
    loadGlobale();
    return;
  }

  // Leggi i valori selezionati dal select stato
  const statoSelect = document.getElementById("glob-filtro-stato");
  let statiSelezionati = [];
  if (statoSelect) {
    // Forza il refresh se la libreria lo supporta
    if (statoSelect._ssRefresh) statoSelect._ssRefresh();
    // Leggi selectedOptions (nativo) o fallback sulle option
    if (statoSelect.selectedOptions && statoSelect.selectedOptions.length > 0) {
      statiSelezionati = Array.from(statoSelect.selectedOptions).map(
        function (o) {
          return o.value;
        },
      );
    } else {
      // Fallback: controlla attributo selected su tutte le option
      statiSelezionati = Array.from(statoSelect.options)
        .filter(function (o) {
          return o.selected;
        })
        .map(function (o) {
          return o.value;
        });
    }
  }

  let dataFiltrata = state.scadGlobale;
  if (statiSelezionati.length > 0) {
    dataFiltrata = state.scadGlobale.filter(function (row) {
      return statiSelezionati.indexOf(row.stato) !== -1;
    });
  }

  if (typeof renderGlobaleTabella === "function") {
    renderGlobaleTabella(dataFiltrata);
  } else {
    console.warn("[globale-filtri.js] renderGlobaleTabella non definita");
  }
}

// ─── RESET COMPLETO (UNIFICATO) ──────────────────────────────
function resetGlobaleFiltri() {
  // Reset stato
  const statoSelect = document.getElementById("glob-filtro-stato");
  if (statoSelect) {
    Array.from(statoSelect.options).forEach(function (o) {
      o.selected = false;
    });
    if (statoSelect._ssRefresh) statoSelect._ssRefresh();
  }
  // Reset adp
  const adpSel = document.getElementById("glob-filtro-adp");
  if (adpSel) {
    Array.from(adpSel.options).forEach(function (o) {
      o.selected = false;
    });
    if (adpSel._ssRefresh) adpSel._ssRefresh();
  }
  // Reset clienti
  const clienteSel = document.getElementById("glob-sel-cliente");
  if (clienteSel) {
    Array.from(clienteSel.options).forEach(function (o) {
      o.selected = false;
    });
    if (clienteSel._ssRefresh) clienteSel._ssRefresh();
  }
  state.globaleSelectedClienti = [];

  // Resetta anche eventuali pre-filtri adp
  state.globalePreFiltroAdp = "";
  state.globalePreFiltroAdpMulti = null;

  // Ricarica i dati
  loadGlobale();
}

const applyGlobaleFiltriDebounced = debounce(function () {
  state.globalePreFiltroAdp = "";
  applyGlobaleFiltri();
}, 300);
