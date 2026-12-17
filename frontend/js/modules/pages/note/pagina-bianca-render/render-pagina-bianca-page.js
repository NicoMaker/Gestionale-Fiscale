// ═══════════════════════════════════════════════════════════════
// RENDER PAGINA
// ═══════════════════════════════════════════════════════════════
function renderPaginaBiancaPage() {
  setupPaginaBiancaSocketListeners();

  const content = document.getElementById("content");
  if (!content) return;

  // Carica clienti se necessario
  if (!state.clienti || state.clienti.length === 0) {
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", (data) => {
      if (data.success) {
        state.clienti = data.data;
        renderPaginaBiancaPage();
      }
    });
    return;
  }

  // Costruisci l'HTML del filtro clienti con ricerca
  const clientiFilterHtml = `
    <div id="pb-cliente-select-wrapper" style="min-width: 260px; ${paginaBiancaFilter.tipo !== "cliente" ? "display: none;" : ""}">
      ${pbClienteSelectHtml()}
    </div>
  `;

  content.innerHTML = `
    <div class="pagina-bianca-container" style="max-width: 1200px; margin: 0 auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
        <div>
          <h1 style="font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">📝 Note</h1>
          <p style="color: var(--text2); font-size: 14px; margin-top: 4px;">Note libere, promemoria e appunti personali</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-print btn-sm" onclick="stampaPaginaBianca()" title="Stampa pagina" style="display: flex; align-items: center; gap: 6px;">
            🖨️ Stampa
          </button>
          <button class="btn btn-primary" onclick="openPaginaBiancaEditor()" style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 18px;">✏️</span> Nuova Nota
          </button>
        </div>
      </div>

      <div class="filtri-avanzati" style="margin-bottom: 20px; display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end;">
        <div style="min-width: 160px;">
          <label style="font-size: 12px; font-weight: 700; color: var(--text2); text-transform: uppercase;">Tipo</label>
          <div style="display: flex; gap: 8px; margin-top: 4px;">
            <button id="pb-filtro-studio" class="btn btn-sm ${paginaBiancaFilter.tipo === "studio" ? "btn-primary" : "btn-secondary"}" onclick="setPaginaBiancaTipo('studio')">🏢 Studio</button>
            <button id="pb-filtro-cliente" class="btn btn-sm ${paginaBiancaFilter.tipo === "cliente" ? "btn-primary" : "btn-secondary"}" onclick="setPaginaBiancaTipo('cliente')">👤 Cliente</button>
          </div>
        </div>
        ${clientiFilterHtml}
        <div style="flex: 1; min-width: 200px;">
          <label style="font-size: 12px; font-weight: 700; color: var(--text2); text-transform: uppercase;">Cerca</label>
          <input type="text" id="pb-search-input" class="input" placeholder="Cerca negli appunti..." value="${escAttr(paginaBiancaFilter.search)}" style="margin-top: 4px;" oninput="debounceFilterPaginaBianca()">
        </div>
        <button class="btn btn-sm btn-secondary" onclick="resetPaginaBiancaFiltri()" style="margin-bottom: 2px;">⟳ Reset</button>
      </div>

      <div id="pagina-bianca-list">
        <div style="text-align: center; padding: 60px; color: var(--text3);">
          <div style="font-size: 48px; margin-bottom: 16px;">📄</div>
          <p>Caricamento appunti...</p>
        </div>
      </div>
    </div>
  `;

  initPbClienteMultiSelect();

  loadPaginaBiancaAppunti();
}

function setPaginaBiancaTipo(tipo) {
  paginaBiancaFilter.tipo = tipo;
  if (tipo === "studio") {
    paginaBiancaFilter.id_cliente = [];
    paginaBiancaClientiSearchTerm = "";
  } else {
    paginaBiancaClientiSearchTerm = "";
  }
  renderPaginaBiancaPage();
}

function filterPaginaBianca() {
  const clienteSelect = document.getElementById("pb-filtro-cliente-select");
  if (clienteSelect) {
    paginaBiancaFilter.id_cliente = Array.from(
      clienteSelect.selectedOptions || [],
    ).map((o) => o.value);
  }
  const searchInput = document.getElementById("pb-search-input");
  if (searchInput) {
    paginaBiancaFilter.search = searchInput.value;
  }
  loadPaginaBiancaAppunti();
}

const debounceFilterPaginaBianca = debounce(() => {
  filterPaginaBianca();
}, 300);

function resetPaginaBiancaFiltri() {
  paginaBiancaFilter = {
    tipo: "studio",
    id_cliente: [],
    search: "",
  };
  paginaBiancaClientiSearchTerm = "";
  renderPaginaBiancaPage();
}

function loadPaginaBiancaAppunti() {
  if (typeof socket !== "undefined") {
    socket.emit("get:pagina_bianca", paginaBiancaFilter);
  }
}
