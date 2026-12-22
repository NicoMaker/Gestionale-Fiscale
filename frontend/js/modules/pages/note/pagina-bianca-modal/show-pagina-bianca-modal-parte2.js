function showPaginaBiancaModalParte2(ctx10) {
  // Se è in modifica
  if (paginaBiancaEditMode && paginaBiancaCurrentEntry) {
    socket.emit("get:pagina_bianca_singolo", { id: paginaBiancaCurrentEntry });
    socket.once("res:pagina_bianca_singolo", ({ success, data }) => {
      if (success && data) {
        document.getElementById("pb-id").value = data.id;
        document.getElementById("pb-titolo").value = data.titolo || "";
        document.getElementById("pb-contenuto").value = formatNoteContenuto(
          data.contenuto || "",
        );
        document.getElementById("pb-modal-title").textContent =
          "✏️ Modifica Nota";

        if (data.tipo === "cliente") {
          if (ctx10.radioCliente) ctx10.radioCliente.checked = true;
          document.getElementById("pb-cliente-group").style.display = "block";
          if (data.id_cliente && ctx10.clienteSelect) {
            ctx10.clienteSelect.value = data.id_cliente;
            filterModalClientiSelect();
          }
        } else {
          if (ctx10.radioStudio) ctx10.radioStudio.checked = true;
          document.getElementById("pb-cliente-group").style.display = "none";
        }
      }
    });
  }

  openModal("modal-pagina-bianca");
}

function showPaginaBiancaModal() {
  const ctx10 = {};
  showPaginaBiancaModalParte1(ctx10);
  showPaginaBiancaModalParte2(ctx10);
}

function onPaginaBiancaTipoChange() {
  const tipo = document.querySelector('input[name="pb-tipo"]:checked')?.value;
  const clienteGroup = document.getElementById("pb-cliente-group");
  const titleSpan = document.getElementById("pb-modal-title");

  if (clienteGroup) {
    clienteGroup.style.display = tipo === "cliente" ? "block" : "none";
  }

  if (titleSpan) {
    titleSpan.textContent =
      tipo === "cliente" ? "✏️ Nuova Nota Cliente" : "✏️ Nuova Nota Studio";
  }
}

function savePaginaBiancaAppunto() {
  const id = document.getElementById("pb-id").value;
  const tipo = document.querySelector('input[name="pb-tipo"]:checked')?.value;
  const titolo = document.getElementById("pb-titolo").value.trim() || null;
  // Allinea il contenuto fin dal primo salvataggio: rimuove eventuali spazi/tab
  // ad inizio riga (es. testo incollato da Word/Excel) mantenendo gli "a capo".
  const contenuto = formatNoteContenuto(
    document.getElementById("pb-contenuto").value,
  );
  let id_cliente = null;

  if (tipo === "cliente") {
    id_cliente = document.getElementById("pb-id-cliente").value;
    if (!id_cliente) {
      showNotif("Seleziona un cliente per l'appunto", "error");
      return;
    }
    id_cliente = parseInt(id_cliente);
  }

  const data = {
    tipo,
    titolo,
    contenuto: contenuto || null,
    id_cliente: id_cliente || null,
  };

  if (id) {
    data.id = parseInt(id);
    socket.emit("update:pagina_bianca", data);
  } else {
    socket.emit("create:pagina_bianca", data);
  }

  closeModal("modal-pagina-bianca");
}

function deletePaginaBiancaAppunto(id) {
  if (confirm("Eliminare questa nota definitivamente?")) {
    socket.emit("delete:pagina_bianca", { id });
  }
}

function openPaginaBiancaPerCliente(clienteId, clienteNome) {
  paginaBiancaFilter = {
    tipo: "cliente",
    id_cliente: [String(clienteId)],
    search: "",
  };
  paginaBiancaClientiSearchTerm = "";

  document
    .querySelectorAll(".nav-item")
    .forEach((x) => x.classList.remove("active"));
  const nav = document.querySelector('[data-page="pagina_bianca"]');
  if (nav) nav.classList.add("active");

  state.page = "pagina_bianca";
  document.getElementById("page-title").textContent = `Note`;
  if (typeof setPageTitleIcon === "function") setPageTitleIcon("pagina_bianca");

  setupPaginaBiancaSocketListeners();
  renderPaginaBiancaPage();
}

// ═══════════════════════════════════════════════════════════════
// INIZIALIZZAZIONE
// ═══════════════════════════════════════════════════════════════
setupPaginaBiancaSocketListeners();

// ═══════════════════════════════════════════════════════════════
// ESPOSIZIONI GLOBALI
// ═══════════════════════════════════════════════════════════════
window.renderPaginaBiancaPage = renderPaginaBiancaPage;

window.setPaginaBiancaTipo = setPaginaBiancaTipo;

window.filterPaginaBianca = filterPaginaBianca;

window.resetPaginaBiancaFiltri = resetPaginaBiancaFiltri;

window.openPaginaBiancaEditor = openPaginaBiancaEditor;

window.savePaginaBiancaAppunto = savePaginaBiancaAppunto;

window.deletePaginaBiancaAppunto = deletePaginaBiancaAppunto;

window.onPaginaBiancaTipoChange = onPaginaBiancaTipoChange;

window.openPaginaBiancaPerCliente = openPaginaBiancaPerCliente;

window.debounceFilterPaginaBianca = debounceFilterPaginaBianca;

window.cleanupPaginaBianca = cleanupPaginaBianca;
