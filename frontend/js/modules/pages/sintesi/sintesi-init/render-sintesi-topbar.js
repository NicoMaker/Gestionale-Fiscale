function _renderSintesiTopbar() {
  const topbar = document.getElementById("topbar-actions");
  if (!topbar) return;

  let clientiOpts = "";
  if (state.clienti) {
    const sorted = state.clienti.slice().sort(function (a, b) {
      return (a.nome || "").localeCompare(b.nome || "", "it", {
        sensitivity: "base",
      });
    });
    sorted.forEach(function (c) {
      if (c.attivo === 0 || c.attivo === "0" || c.attivo === false) return;
      const selected =
        _sintesiClienteFiltro.indexOf(c.id) !== -1 ? "selected" : "";
      clientiOpts +=
        '<option value="' +
        c.id +
        '" ' +
        selected +
        ">" +
        escAttr(c.nome || "") +
        (c.tipologia_codice ? " (" + escAttr(c.tipologia_codice) + ")" : "") +
        "</option>";
    });
  }

  // Prepara le opzioni per il multi‑select dei tipi utente
  const tipoOptions = [
    { value: "PF", label: "👤 PF – Persona Fisica" },
    { value: "SP", label: "🤝 SP – Soc. Persone" },
    { value: "SC", label: "🏢 SC – Soc. Capitali" },
    { value: "ASS", label: "🏛️ ASS – Associazione" },
  ];
  const tipoOptsHtml = tipoOptions
    .map(function (t) {
      const sel =
        _sintesiTipiUtenteFiltro.indexOf(t.value) !== -1 ? " selected" : "";
      return (
        '<option value="' + t.value + '"' + sel + ">" + t.label + "</option>"
      );
    })
    .join("");

  topbar.innerHTML =
    '<div class="year-sel">' +
    '<button onclick="changeAnnoSintesi(-1)" title="Anno precedente">&#9664;</button>' +
    '<span class="year-num">' +
    state.anno +
    "</span>" +
    '<button onclick="changeAnnoSintesi(1)" title="Anno successivo">&#9654;</button>' +
    "</div>" +
    '<select class="select topbar-select" id="sint-filtro-cliente" multiple onchange="onSintesiClienteChange()" title="Filtra per uno o più clienti" style="min-width:180px;max-width:250px" data-placeholder="👥 Tutti i clienti">' +
    clientiOpts +
    "</select>" +
    '<select class="select" id="sint-filtro-adp" multiple style="width:210px;font-size:13px" onchange="applySintesiFiltriAdp()" title="Filtra per uno o più adempimenti" data-placeholder="📋 Tutti adempimenti">' +
    "</select>" +
    // SOSTITUITO il singolo select con MULTI‑SELECT per i tipi utente
    '<select class="select topbar-select" id="sint-filtro-tipo-utente" multiple style="min-width:155px;font-size:13px" onchange="onSintesiTipoUtenteChange()" title="Filtra per uno o più tipi utente" data-placeholder="-- Tutti i tipi --">' +
    tipoOptsHtml +
    "</select>" +
    '<button class="btn btn-sm btn-primary" onclick="resetSintesiFiltri()" title="Azzera tutti i filtri" style="font-size:13px">⟳ Tutti</button>' +
    '<button class="btn btn-sm btn-stampa-completa" onclick="stampaSintesiCompleta()" title="Stampa lista completa con TUTTI gli adempimenti per TUTTI i clienti" style="font-size:13px;background:var(--accent);color:#fff;border-color:var(--accent)">🖨️ Stampa</button>';

  if (typeof initSearchableSelect === "function") {
    setTimeout(function () {
      initSearchableMultiSelect("sint-filtro-cliente", {
        showSearch: true,
        placeholder: "👥 Tutti i clienti",
      });
    }, 50);
  }

  setTimeout(function () {
    initSearchableMultiSelect("sint-filtro-adp");
    _popolaSintesiAdpSelect();
    // Inizializza anche il multi‑select per i tipi utente
    initSearchableMultiSelect("sint-filtro-tipo-utente");
  }, 50);
}

function onSintesiClienteChange() {
  const sel = document.getElementById("sint-filtro-cliente");
  if (!sel) return;
  _sintesiClienteFiltro = Array.from(sel.selectedOptions || []).map(
    function (o) {
      return parseInt(o.value);
    },
  );
  renderSintesiTabella();
}

window.onSintesiClienteChange = onSintesiClienteChange;

function onSintesiTipoUtenteChange() {
  const sel = document.getElementById("sint-filtro-tipo-utente");
  if (!sel) {
    _sintesiTipiUtenteFiltro = [];
    renderSintesiTabella();
    return;
  }
  // Leggi i valori selezionati (multi‑select)
  const selected = Array.from(sel.selectedOptions || []).map(function (o) {
    return o.value;
  });
  _sintesiTipiUtenteFiltro = selected;
  renderSintesiTabella();
}

window.onSintesiTipoUtenteChange = onSintesiTipoUtenteChange;

function applySintesiFiltriAdp() {
  renderSintesiTabella();
}

window.applySintesiFiltriAdp = applySintesiFiltriAdp;

function changeAnnoSintesi(d) {
  state.anno += d;
  const yearNums = document.querySelectorAll(".year-num");
  for (let i = 0; i < yearNums.length; i++)
    yearNums[i].textContent = state.anno;
  state.sintesiActiveCellKey = null;
  _sintesiCache = {
    clienti: null,
    adempimenti: null,
    sintesiData: null,
    lookup: null,
    statiClienti: null,
  };
  if (typeof socket !== "undefined") {
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", function (d) {
      if (d.success) {
        state.clienti = d.data;
        _sintesiCache.clienti = d.data;
        _renderSintesiTopbar();
        loadSintesi();
      }
    });
  } else {
    loadSintesi();
  }
}
