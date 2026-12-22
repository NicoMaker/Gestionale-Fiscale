function renderScadenzarioSelect(clienti) {
  const opts = (clienti || [])
    .map(
      (c) =>
        `<option value="${c.id}" ${state.selectedCliente?.id === c.id ? "selected" : ""}>[${c.tipologia_codice || "?"}] ${c.nome}</option>`,
    )
    .join("");

  document.getElementById("topbar-actions").innerHTML = `
    <select class="select topbar-select" id="sel-cliente" onchange="onClienteChange()" title="Seleziona il cliente" style="min-width:200px;max-width:260px">
      <option value="">-- Seleziona Cliente --</option>${opts}
    </select>
    <div class="year-sel">
      <button onclick="changeAnnoScad(-1)" title="Anno precedente">&#9664;</button>
      <span class="year-num">${state.anno}</span>
      <button onclick="changeAnnoScad(1)" title="Anno successivo">&#9654;</button>
    </div>
    <select class="select topbar-select" id="scad-filtro-adp" multiple onchange="applyScadFiltriAdp()" title="Filtra per uno o più adempimenti" style="min-width:160px;max-width:220px" data-placeholder="📋 Tutti adempimenti">
    </select>
    <!-- ⭐ FILTRO STATO CON SEARCHABLE MULTISELECT -->
    <select class="select topbar-select" id="scad-filtro-stato" multiple onchange="applyScadFiltri()" style="min-width:160px;max-width:200px" data-placeholder="📋 Tutti gli stati">
      <option value="da_fare">☐ Da fare</option>
      <option value="in_corso">🔄 In corso</option>
      <option value="completato">✅ Completato</option>
      <option value="n_a">➖ N/A</option>
    </select>
    `;

  initSearchableSelect("sel-cliente");

  // Inizializza i multiselect
  const statoSelect = document.getElementById("scad-filtro-stato");
  if (statoSelect && !statoSelect.dataset.ssinit) {
    initSearchableMultiSelect("scad-filtro-stato");
  }

  if (state.selectedCliente) loadScadenzario();
  else
    document.getElementById("content").innerHTML =
      `<div class="empty"><div class="empty-icon">📅</div><p>Seleziona un cliente dalla lista in alto</p></div>`;
}

function onClienteChange() {
  const id = parseInt(document.getElementById("sel-cliente").value);
  if (typeof socket !== "undefined") {
    socket.emit("get:cliente", { id, anno: state.anno });
    socket.once("res:cliente", ({ success, data }) => {
      if (success && data) {
        state.selectedCliente = data;
        state.adpInseriti = [];
        const adpSel = document.getElementById("scad-filtro-adp");
        if (adpSel) {
          adpSel.innerHTML = "";
          if (adpSel._ssRefresh) adpSel._ssRefresh();
        }
        loadScadenzario();
      }
    });
  } else {
    state.selectedCliente = state.clienti.find((c) => c.id === id) || null;
    state.adpInseriti = [];
    const adpSel = document.getElementById("scad-filtro-adp");
    if (adpSel) {
      adpSel.innerHTML = "";
      if (adpSel._ssRefresh) adpSel._ssRefresh();
    }
    if (state.selectedCliente) loadScadenzario();
  }
}

function changeAnnoScad(d) {
  state.anno += d;
  document
    .querySelectorAll(".year-num")
    .forEach((el) => (el.textContent = state.anno));
  if (state.selectedCliente) {
    if (typeof socket !== "undefined") {
      socket.emit("get:cliente", {
        id: state.selectedCliente.id,
        anno: state.anno,
      });
      socket.once("res:cliente", ({ success, data }) => {
        if (success && data) {
          state.selectedCliente = data;
          loadScadenzario();
        }
      });
    } else {
      loadScadenzario();
    }
  }
}

function loadScadenzario() {
  if (typeof socket !== "undefined") {
    if (!state.adempimenti || state.adempimenti.length === 0) {
      socket.emit("get:adempimenti");
    }
    socket.emit("get:scadenzario", {
      id_cliente: state.selectedCliente.id,
      anno: state.anno,
      filtri: { stato: "" }, // non inviamo filtro stato, lo applichiamo lato client
    });
    socket.emit("get:adempimenti_cliente", {
      id_cliente: state.selectedCliente.id,
      anno: state.anno,
    });
  }
}

function applyScadFiltriAdp() {
  if (!state.scadenzario) return;
  renderScadenzarioTabella(state.scadenzario);
}

function applyScadFiltri() {
  if (!state.scadenzario) return;
  renderScadenzarioTabella(state.scadenzario);
}

function filterAdpButtons() {
  const searchInput = document.getElementById("adp-filter-search");
  const container = document.getElementById("adp-buttons-container");
  if (!searchInput || !container) return;

  const query = searchInput.value.toLowerCase().trim();
  const buttons = container.querySelectorAll(".adempimento-filter-btn");

  buttons.forEach((button) => {
    const codice = button.getAttribute("data-adp-codice") || "";
    const nome = button.getAttribute("data-adp-nome") || "";

    if (query === "" || codice.includes(query) || nome.includes(query)) {
      button.style.display = "";
    } else {
      button.style.display = "none";
    }
  });
}
