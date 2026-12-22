// ═══════════════════════════════════════════════════════════════
// CLIENTI-FILTRI.JS — Gestione filtri e lista clienti
// ═══════════════════════════════════════════════════════════════

// ─── GET FILTRI PER RICHIESTA ────────────────────────────────
function getFiltriPerRequest() {
  // Nessuno selezionato manualmente → filtro vuoto (0 clienti)
  if (_filtroManualeNessuno || _activeFiltroKeys.size === 0) {
    return { nessuno: true };
  }
  // Tutti selezionati → nessun filtro (mostra tutto)
  const allKeys = _getAllKeys();
  if (_activeFiltroKeys.size === allKeys.length) {
    return {};
  }

  const tipologie = new Set();
  const col2Values = new Set();
  const col3Values = new Set();
  const periodicitaValues = new Set();
  const chiavi = [];
  const combinazioni = [];
  const col2L2Db = _col2LabelToDb();
  const col3L2Db = _col3LabelToDb();

  _activeFiltroKeys.forEach((key) => {
    const [tip, col2, col3, per] = key.split("|");
    const col2Db = col2 ? col2L2Db[col2] || col2.toLowerCase() : null;
    const col3Db = col3 ? col3L2Db[col3] || col3.toLowerCase() : null;
    if (tip) tipologie.add(tip);
    if (col2Db) col2Values.add(col2Db);
    if (col3Db) col3Values.add(col3Db);
    if (per) periodicitaValues.add(per);
    chiavi.push(key);
    combinazioni.push({
      tipologia: tip || null,
      col2: col2Db,
      col3: col3Db,
      periodicita: per || null,
    });
  });

  return {
    tipologie: Array.from(tipologie),
    col2_values: Array.from(col2Values),
    col3_values: Array.from(col3Values),
    periodicita_values: Array.from(periodicitaValues),
    chiavi_attive: chiavi,
    combinazioni,
  };
}

// ─── ANNO MIN/MAX ─────────────────────────────────────────────
const ANNO_MIN = 2000;

const ANNO_MAX = 2200;

function buildAnniOptions(selectedAnno) {
  const opts = [];
  for (let y = ANNO_MIN; y <= ANNO_MAX; y++) {
    opts.push(
      `<option value="${y}" ${y === selectedAnno ? "selected" : ""}>${y}</option>`,
    );
  }
  return opts.join("");
}

// ─── FILTRI DB ────────────────────────────────────────────────
function applyClientiFiltriImmediate() {
  const search = document.getElementById("global-search-clienti")?.value || "";
  // ⭐ NON SALVIAMO PIÙ LA RICERCA
  const anno =
    parseInt(document.getElementById("filter-anno")?.value) ||
    new Date().getFullYear();
  const filtriTip = getFiltriPerRequest();

  if (typeof socket !== "undefined") {
    socket.emit("get:clienti", {
      search,
      anno,
      filtri_tipologie: filtriTip,
      tipologia: filtriTip.tipologie ? filtriTip.tipologie.join(",") : "",
      col2: filtriTip.col2_values ? filtriTip.col2_values.join(",") : "",
      col3: filtriTip.col3_values ? filtriTip.col3_values.join(",") : "",
      periodicita: filtriTip.periodicita_values
        ? filtriTip.periodicita_values.join(",")
        : "",
      nessuno: filtriTip.nessuno || false,
    });
  }
}

const applyClientiFiltriDB = debounce(applyClientiFiltriImmediate, 300);

function applyClientiFiltri() {
  applyClientiFiltriDB();
}

function resetClientiFiltri() {
  const s = document.getElementById("global-search-clienti");
  if (s) {
    s.value = "";
    // ⭐ Non salviamo più nulla
  }
  const annoSelect = document.getElementById("filter-anno");
  if (annoSelect) annoSelect.value = new Date().getFullYear();
  // Reset esplicito: riporta tutti i filtri su "selezionato"
  _filtroManualeNessuno = false;
  _activeFiltroKeys = new Set(_getAllKeys());
  _syncGlobalFiltroKeys();
  _refreshTipFiltroPanel();
  salvaFiltriSuStorage(); // Salva il reset
  if (typeof socket !== "undefined")
    socket.emit("get:clienti", { anno: new Date().getFullYear() });
}

// ─── RENDER LISTA ─────────────────────────────────────────────
function renderClientiPage() {
  if (
    _activeFiltroKeys.size === 0 &&
    !_filtroManualeNessuno &&
    _getAllKeys().length > 0
  ) {
    initializeTipologieFilter();
    setTimeout(() => {
      applyClientiFiltriImmediate();
    }, 100);
    return;
  }

  if (_activeFiltroKeys.size === 0 && !_filtroManualeNessuno && _cfg()) {
    initializeTipologieFilter();
    setTimeout(() => {
      renderClientiPage();
    }, 50);
    return;
  }

  renderClientiTabella(state.clienti);
}
