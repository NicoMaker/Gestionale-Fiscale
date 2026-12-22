// ═══════════════════════════════════════════════════════════════
// CARICAMENTO DATI
// ═══════════════════════════════════════════════════════════════

function loadSintesi() {
  if (!state.clienti || state.clienti.length === 0) {
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", function (d) {
      if (d.success) {
        state.clienti = d.data;
        _sintesiCache.clienti = d.data;
        _renderSintesiTopbar();
        if (state.page === "sintesi") renderSintesiTabella();
      }
    });
  }
  if (!state.adempimenti || state.adempimenti.length === 0) {
    socket.emit("get:adempimenti");
    socket.once("res:adempimenti", function (d) {
      if (d.success) {
        state.adempimenti = d.data;
        _sintesiCache.adempimenti = d.data;
        _popolaSintesiAdpSelect();
        if (state.page === "sintesi") renderSintesiTabella();
      }
    });
  }
  socket.emit("get:sintesi", { anno: state.anno });

  socket.once("res:sintesi", function (data) {
    if (data.success) {
      state.sintesiData = data.data;
      _sintesiCache.sintesiData = data.data;
      _sintesiCache.lookup = null;
      _sintesiCache.statiClienti = null;
      if (state.page === "sintesi") renderSintesiTabella();
    }
  });
}

function _popolaSintesiAdpSelect() {
  const sel = document.getElementById("sint-filtro-adp");
  if (!sel) return;
  const currentValues = {};
  Array.from(sel.selectedOptions || []).forEach(function (o) {
    currentValues[o.value] = true;
  });
  // preimpostazione arrivata dall'assistente (ID adempimenti da selezionare una sola volta)
  let _haPreset = false;
  if (window._sintesiAdpPreset && window._sintesiAdpPreset.length) {
    _haPreset = true;
    window._sintesiAdpPreset.forEach(function (id) {
      currentValues[String(id)] = true;
    });
    window._sintesiAdpPreset = null;
  }
  let list = (state.adempimenti || []).filter(function (a) {
    return (
      !a.anno_validita || parseInt(a.anno_validita) === parseInt(state.anno)
    );
  });
  list = list.slice().sort(function (a, b) {
    return (a.nome || "").localeCompare(b.nome || "", "it", {
      sensitivity: "base",
    });
  });
  const options = list
    .map(function (a) {
      const selAttr = currentValues[String(a.id)] ? " selected" : "";
      const label = a.codice ? a.codice + " — " + a.nome : a.nome;
      return (
        '<option value="' +
        a.id +
        '"' +
        selAttr +
        ">" +
        escapeHtmlForSelect(label) +
        "</option>"
      );
    })
    .join("");
  sel.innerHTML = options;
  if (!sel.dataset.ssinit) initSearchableMultiSelect("sint-filtro-adp");
  else if (sel._ssRefresh) sel._ssRefresh();
  if (
    _haPreset &&
    state.page === "sintesi" &&
    typeof renderSintesiTabella === "function"
  )
    renderSintesiTabella();
}

// ═══════════════════════════════════════════════════════════════
// FILTRI
// ═══════════════════════════════════════════════════════════════

function onSintesiSearchInput(value) {
  setSharedClienteSearch(value);
  applySintesiFiltriLocali();
}

const applySintesiFiltriLocali = debounce(function () {
  renderSintesiTabella();
}, 120);

function resetSintesiFiltri() {
  setSharedClienteSearch("");
  const searchEl = document.getElementById("sint-search-cliente");
  if (searchEl) searchEl.value = "";
  const adpSel = document.getElementById("sint-filtro-adp");
  if (adpSel) {
    Array.from(adpSel.options).forEach(function (o) {
      o.selected = false;
    });
    if (adpSel._ssRefresh) adpSel._ssRefresh();
  }
  const clienteSel = document.getElementById("sint-filtro-cliente");
  if (clienteSel) {
    Array.from(clienteSel.options).forEach(function (o) {
      o.selected = false;
    });
    if (clienteSel._ssRefresh) clienteSel._ssRefresh();
  }
  _sintesiClienteFiltro = [];
  // RESET del multi‑select tipo utente
  const tipoSel = document.getElementById("sint-filtro-tipo-utente");
  if (tipoSel) {
    Array.from(tipoSel.options).forEach(function (o) {
      o.selected = false;
    });
    if (tipoSel._ssRefresh) tipoSel._ssRefresh();
  }
  _sintesiTipiUtenteFiltro = [];
  _sintesiStatoFiltri = {
    done: false,
    partial: false,
    todo: false,
    na: false,
  };
  state.sintesiActiveCellKey = null;
  renderSintesiTabella();
}

// ═══════════════════════════════════════════════════════════════
// FILTRO PER STATO CELLA - NASCONDE LE CELLE NON CORRISPONDENTI
// ═══════════════════════════════════════════════════════════════

function toggleSintesiStatoFiltro(kind) {
  _sintesiStatoFiltri[kind] = !_sintesiStatoFiltri[kind];
  renderSintesiTabella();
}

window.toggleSintesiStatoFiltro = toggleSintesiStatoFiltro;

function resetSintesiStatoFiltro() {
  _sintesiStatoFiltri = {
    done: false,
    partial: false,
    todo: false,
    na: false,
  };
  renderSintesiTabella();
}
