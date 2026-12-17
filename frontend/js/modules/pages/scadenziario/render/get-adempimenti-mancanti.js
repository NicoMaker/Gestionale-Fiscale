// ═══════════════════════════════════════════════════════════════
// SCADENZARIO-RENDER.JS — Render pagina, select cliente, tabella
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// SCADENZARIO.JS — Scadenzario singolo cliente con configurazione annuale
// ═══════════════════════════════════════════════════════════════

function getAdempimentiMancanti() {
  if (!state.selectedCliente) return [];
  const annoCorrente = state.anno;
  return state.adempimenti.filter(
    (a) =>
      !state.adpInseriti.includes(a.id) &&
      (a.anno_validita == null || Number(a.anno_validita) === annoCorrente),
  );
}

function hasDatiDaGenerare() {
  if (!state.selectedCliente) return false;
  if (!state.scadenzario || state.scadenzario.length === 0) return true;
  return getAdempimentiMancanti().length > 0;
}

function renderBtnAddAdp(id_cliente) {
  const mancanti = getAdempimentiMancanti();
  const totaleInseriti = state.adempimentiCliente
    ? state.adempimentiCliente.length
    : 0;
  const totaleAdp = state.adempimenti ? state.adempimenti.length : 0;

  if (mancanti.length > 0) {
    return `<button class="btn btn-sm btn-purple" onclick="openAddAdp(${id_cliente})" title="Aggiungi un adempimento mancante (${mancanti.length} disponibili)">
      + Adempimento <span class="badge-count">${mancanti.length}</span>
    </button>`;
  }

  if (totaleInseriti > 0) {
    return `<button class="btn btn-sm" onclick="openAddAdp(${id_cliente})" title="Gestisci ed elimina adempimenti esistenti" style="background: var(--surface3); border-color: var(--border); color: var(--text1);">
      🗑️ Gestisci adempimenti
    </button>`;
  }

  return `<button class="btn btn-sm btn-purple" onclick="openAddAdp(${id_cliente})" title="Aggiungi adempimenti">
    + Adempimento
  </button>`;
}

function getScadFiltroAdpIds() {
  const sel = document.getElementById("scad-filtro-adp");
  if (!sel) return [];
  return Array.from(sel.selectedOptions || []).map((o) => o.value);
}

// ⭐ Clic su una pill "Adempimenti del cliente" AGGIUNGE/TOGLIE quell'adempimento
// dal filtro multiplo, senza deselezionare gli altri già scelti.
function filtraScadPerAdp(idAdp) {
  const sel = document.getElementById("scad-filtro-adp");
  if (!sel) return;

  const idStr = String(idAdp);
  const opt = Array.from(sel.options).find((o) => o.value === idStr);
  if (opt) opt.selected = !opt.selected;
  if (sel._ssRefresh) sel._ssRefresh();

  if (state.scadenzario) {
    renderScadenzarioTabella(state.scadenzario);
  }

  _aggiornaPillFiltroAdpUI();
}

function _aggiornaPillFiltroAdpUI() {
  const selezionati = new Set(getScadFiltroAdpIds());
  document.querySelectorAll(".adempimento-filter-btn").forEach((btn) => {
    const btnId = btn
      .getAttribute("onclick")
      .match(/filtraScadPerAdp\((\d+)\)/)?.[1];
    btn.classList.toggle("active", !!(btnId && selezionati.has(btnId)));
  });
}

function aggiornaFiltroAdpScad(data) {
  const sel = document.getElementById("scad-filtro-adp");
  if (!sel) return;
  const currentValues = new Set(getScadFiltroAdpIds());

  const adpSet = {};
  data.forEach((r) => {
    adpSet[r.id_adempimento] = r.adempimento_nome;
  });

  sel.innerHTML = Object.entries(adpSet)
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(
      ([id, nome]) =>
        `<option value="${id}" ${currentValues.has(String(id)) ? "selected" : ""}>${nome}</option>`,
    )
    .join("");

  sel.dataset.placeholder = "📋 Tutti adempimenti";

  if (!sel.dataset.ssinit) {
    initSearchableMultiSelect("scad-filtro-adp");
  } else if (sel._ssRefresh) {
    sel._ssRefresh();
  }
}

function renderScadenzarioPage() {
  const annoCorrente = state.anno;
  if (typeof socket !== "undefined") {
    socket.emit("get:clienti", { anno: annoCorrente });
    socket.once("res:clienti", ({ success, data }) => {
      if (success && data) {
        state.clienti = data;
        renderScadenzarioSelect(data);
      }
    });
  } else {
    renderScadenzarioSelect(state.clienti);
  }
}
