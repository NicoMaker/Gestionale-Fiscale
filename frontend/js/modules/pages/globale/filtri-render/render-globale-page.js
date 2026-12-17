// ═══════════════════════════════════════════════════════════════
// RENDER PAGINA PRINCIPALE
// ═══════════════════════════════════════════════════════════════

function renderGlobalePage() {
  const activeFiltroKeys = _getActiveFiltroKeys();
  if (
    activeFiltroKeys.size === 0 &&
    !_isManualNessuno() &&
    typeof initializeTipologieFilter === "function"
  ) {
    initializeTipologieFilter();
  }

  _caricaFiltriGlobaleDaStorage();

  window.addEventListener("filtriTipologieAggiornati", function (e) {
    if (document.getElementById("glob-tip-filtro-container")) {
      _aggiornaGlobTipFiltroCounter();
      if (state.scadGlobale) renderGlobaleTabella(state.scadGlobale);
    }
  });

  if (!Array.isArray(state.globaleSelectedClienti)) {
    state.globaleSelectedClienti =
      state.globaleSelectedCliente && state.globaleSelectedCliente !== ""
        ? [state.globaleSelectedCliente]
        : [];
  }

  // ⬇️ INSERITO IL MULTISELECT PER STATO
  document.getElementById("topbar-actions").innerHTML =
    '<div class="year-sel">' +
    '<button onclick="changeAnnoGlobale(-1)" title="Anno precedente">&#9664;</button>' +
    '<span class="year-num">' +
    state.anno +
    "</span>" +
    '<button onclick="changeAnnoGlobale(1)" title="Anno successivo">&#9654;</button>' +
    "</div>" +
    '<select class="select topbar-select" id="glob-sel-cliente" multiple onchange="onGlobaleClienteChange()" title="Seleziona uno o più clienti" style="min-width:200px;max-width:260px">' +
    "</select>" +
    '<select class="select" id="glob-filtro-adp" multiple style="width:210px;font-size:13px" onchange="applyGlobaleFiltri()" title="Filtra per uno o più tipi di adempimento" data-placeholder="📋 Tutti adempimenti">' +
    "</select>" +
    '<select class="select" id="glob-filtro-stato" multiple style="width:200px;font-size:13px" onchange="applyGlobaleFiltri()" data-placeholder="📋 Tutti gli stati">' +
    '<option value="da_fare">☐ Da fare</option>' +
    '<option value="in_corso">🔄 In corso</option>' +
    '<option value="completato">✅ Completato</option>' +
    '<option value="n_a">➖ N/A</option>' +
    "</select>" +
    '<button class="btn btn-sm btn-primary" onclick="resetGlobaleFiltri()" title="Azzera tutti i filtri" style="font-size:13px">⟳ Tutti</button>' +
    '<button class="btn btn-print btn-sm" onclick="window.print()" style="font-size:13px">🖨️ Stampa</button>';

  setTimeout(function () {
    // Inizializza multiselect per adp, clienti e stato
    initSearchableMultiSelect("glob-filtro-adp");
    initSearchableMultiSelect("glob-filtro-stato");
    populateGlobaleClienti();

    // === AGGIUNTO LISTENER MANUALE PER STATO (in caso di eventi persi) ===
    const statoSelect = document.getElementById("glob-filtro-stato");
    if (statoSelect) {
      statoSelect.addEventListener("change", applyGlobaleFiltri);
    }

    const preFiltroMulti =
      state.globalePreFiltroAdpMulti && state.globalePreFiltroAdpMulti.length
        ? state.globalePreFiltroAdpMulti
        : state.globalePreFiltroAdp && state.globalePreFiltroAdp !== ""
          ? [state.globalePreFiltroAdp]
          : null;

    if (preFiltroMulti) {
      state.globalePreFiltroAdpMulti = preFiltroMulti;
      state.globalePreFiltroAdp = "";
      loadGlobale();
    } else {
      loadGlobale();
    }
  }, 50);
}

function changeAnnoGlobale(d) {
  state.anno += d;
  const yearNums = document.querySelectorAll(".year-num");
  for (let i = 0; i < yearNums.length; i++)
    yearNums[i].textContent = state.anno;
  loadGlobale();
}

function populateGlobaleClienti() {
  if (!state.clienti || state.clienti.length === 0) {
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", function (data) {
      if (data.success) {
        state.clienti = data.data;
        renderGlobaleClientiSelect();
      }
    });
  } else {
    renderGlobaleClientiSelect();
  }
}

function renderGlobaleClientiSelect() {
  const clienteSel = document.getElementById("glob-sel-cliente");
  if (!clienteSel) return;
  const currentValues = (state.globaleSelectedClienti || []).map(String);
  const opts = (state.clienti || [])
    .map(function (c) {
      const isSel = currentValues.indexOf(String(c.id)) !== -1;
      return (
        '<option value="' +
        c.id +
        '"' +
        (isSel ? " selected" : "") +
        ">[" +
        (c.tipologia_codice || "?") +
        "] " +
        c.nome +
        "</option>"
      );
    })
    .join("");
  clienteSel.innerHTML = opts;
  if (!clienteSel.dataset.ssinit) {
    initSearchableMultiSelect("glob-sel-cliente", {
      showSearch: true,
      placeholder: "-- Seleziona Cliente --",
    });
  } else if (clienteSel._ssRefresh) {
    clienteSel._ssRefresh();
  }
}
