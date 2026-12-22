// ═══════════════════════════════════════════════════════════════
// SINTESI-DETTAGLIO.JS — Pannello di dettaglio periodi + stampa
// ═══════════════════════════════════════════════════════════════

// Ricorda quale periodo si sta modificando, così dopo il salvataggio
// lo scroll torna esattamente su quella riga (e la evidenzia).
function sintesiEditPeriodo(id) {
  state.sintesiEditedPeriodoId = id;
  const r = typeof _rowStore !== "undefined" ? _rowStore[id] : null;
  state.sintesiEditedCellKey = r
    ? r.cliente_id + "|" + r.id_adempimento
    : state.sintesiActiveCellKey;
  state.sintesiFocusCellKey = state.sintesiEditedCellKey;
  _sintesiWatchModal();
  openAdpById(id);
}

window.sintesiEditPeriodo = sintesiEditPeriodo;

// Quando il modal di modifica si chiude (salva, chiudi, clic fuori, ESC)
// apre/lascia aperto il dettaglio sotto sulla cella appena modificata.
let _sintesiModalObs = null;

function _sintesiWatchModal() {
  if (_sintesiModalObs) return;
  const modal = document.getElementById("modal-adempimento");
  if (!modal) return;
  _sintesiModalObs = new MutationObserver(function () {
    if (modal.classList.contains("open")) return;
    const key = state.sintesiEditedCellKey;
    if (!key || state.page !== "sintesi") return;
    state.sintesiEditedCellKey = null;
    state.sintesiActiveCellKey = key;
    renderSintesiTabella();
    sintesiFocusTabellaCella(key);
    setTimeout(function () {
      if (!sintesiScrollToEdited(false)) {
        const panel = document.getElementById("sint-dettaglio");
        if (panel) panel.scrollIntoView({ block: "nearest" });
      }
    }, 50);
  });
  _sintesiModalObs.observe(modal, {
    attributes: true,
    attributeFilter: ["class"],
  });
}

// Posiziona lo scroll INTERNO della tabella (verticale e orizzontale) in
// modo che la cella/riga del cliente modificato sia al centro.
function sintesiFocusTabellaCella(key) {
  if (!key) return;
  const wrap = document.querySelector(".sint-table-wrap");
  const cell = document.querySelector('.sint-cell[data-key="' + key + '"]');
  if (!wrap || !cell) return;
  const w = wrap.getBoundingClientRect();
  const c = cell.getBoundingClientRect();
  wrap.scrollTop += c.top - w.top - (wrap.clientHeight - c.height) / 2;
  wrap.scrollLeft += c.left - w.left - (wrap.clientWidth - c.width) / 2;
}

window.sintesiFocusTabellaCella = sintesiFocusTabellaCella;

function sintesiScrollToEdited(consuma) {
  const id = state.sintesiEditedPeriodoId;
  if (!id) return false;
  const row = document.querySelector(
    '.sint-dett-table tr[data-pid="' + id + '"]',
  );
  if (!row) return false;
  row.scrollIntoView({ behavior: "auto", block: "nearest" });
  row.classList.add("flash");
  setTimeout(function () {
    row.classList.remove("flash");
  }, 1200);
  if (consuma) state.sintesiEditedPeriodoId = null;
  return true;
}

window.sintesiScrollToEdited = sintesiScrollToEdited;

// Chiamata alla chiusura del modal: riporta la vista sulla riga modificata
function sintesiRiportaAlDettaglio() {
  if (state.page !== "sintesi" || !state.sintesiActiveCellKey) return;
  setTimeout(function () {
    if (!sintesiScrollToEdited(false)) {
      const panel = document.getElementById("sint-dettaglio");
      if (panel && panel.innerHTML)
        panel.scrollIntoView({ behavior: "auto", block: "nearest" });
    }
  }, 150);
}

window.sintesiRiportaAlDettaglio = sintesiRiportaAlDettaglio;

function sintesiToggleDettaglio(key, clienteId, adempimentoId) {
  state.sintesiActiveCellKey = state.sintesiActiveCellKey === key ? null : key;
  renderSintesiTabella();
  if (state.sintesiActiveCellKey) {
    setTimeout(function () {
      const panel = document.getElementById("sint-dettaglio");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 30);
  }
}

window.sintesiToggleDettaglio = sintesiToggleDettaglio;

function sintesiCloseDettaglio() {
  state.sintesiActiveCellKey = null;
  const panel = document.getElementById("sint-dettaglio");
  if (panel) {
    panel.style.display = "none";
    panel.innerHTML = "";
  }
  document.querySelectorAll(".sint-cell.active").forEach(function (el) {
    el.classList.remove("active");
  });
}

window.sintesiCloseDettaglio = sintesiCloseDettaglio;
