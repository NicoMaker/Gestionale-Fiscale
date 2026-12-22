// ═══════════════════════════════════════════════════════════════
// PAGINA-BIANCA-RENDER.JS — Stato, cleanup, stampa, socket listeners,
//                            ricerca clienti, render pagina e lista
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// PAGINA-BIANCA.JS — Gestione Note (ex Pagina Bianca)
// ═══════════════════════════════════════════════════════════════

let paginaBiancaFilter = {
  tipo: "studio",
  id_cliente: [], // array di id cliente (multi‑select)
  search: "",
};

// Rimuove spazi/tabulazioni accidentali a inizio riga (es. testo incollato
// da Word/Excel) così le righe di un elenco risultano sempre allineate,
// mantenendo comunque gli "a capo" originali.
function formatNoteContenuto(testo) {
  if (!testo) return testo;
  return testo
    .split("\n")
    .map((riga) => riga.replace(/^[ \t]+/, ""))
    .join("\n");
}

let paginaBiancaCurrentEntry = null;

let paginaBiancaEditMode = false;

let paginaBiancaListenersRegistered = false;

let paginaBiancaClientiSearchTerm = "";

// ═══════════════════════════════════════════════════════════════
// CLEANUP — Rimuove i listener quando si esce dalla pagina
// ═══════════════════════════════════════════════════════════════
function cleanupPaginaBianca() {
  if (typeof socket !== "undefined" && paginaBiancaListenersRegistered) {
    socket.off("res:pagina_bianca");
    socket.off("res:create:pagina_bianca");
    socket.off("res:update:pagina_bianca");
    socket.off("res:delete:pagina_bianca");
    socket.off("res:delete:pagina_bianca:bulk");
    socket.off("broadcast:pagina_bianca_updated");
    paginaBiancaListenersRegistered = false;
  }

  paginaBiancaFilter = {
    tipo: "studio",
    id_cliente: [],
    search: "",
  };
  paginaBiancaCurrentEntry = null;
  paginaBiancaEditMode = false;
  paginaBiancaClientiSearchTerm = "";

  const modal = document.getElementById("modal-pagina-bianca");
  if (modal && modal.classList.contains("open")) {
    modal.classList.remove("open");
  }
}

function stampaPaginaBiancaParte1(ctx11) {
  // Ottieni gli appunti attualmente visualizzati
  const container = document.getElementById("pagina-bianca-list");
  if (!container) return { v: undefined };

  ctx11.appuntiHTML = container.innerHTML;
  ctx11.titoloPagina =
    document.getElementById("page-title")?.textContent || "Note";
  ctx11.tipoFiltro =
    paginaBiancaFilter.tipo === "studio"
      ? "🏢 Appunti Studio"
      : "👤 Appunti Clienti";
  const clienteNome =
    (paginaBiancaFilter.id_cliente || []).length > 0 && state.clienti
      ? state.clienti
          .filter((c) => paginaBiancaFilter.id_cliente.includes(String(c.id)))
          .map((c) => c.nome)
          .join(", ")
      : "";
  ctx11.filtroInfo =
    paginaBiancaFilter.tipo === "cliente" && clienteNome
      ? ` - Clienti: ${clienteNome}`
      : paginaBiancaFilter.tipo === "cliente"
        ? " - Tutti i clienti"
        : "";
  ctx11.searchTerm = paginaBiancaFilter.search
    ? ` - Cerca: "${paginaBiancaFilter.search}"`
    : "";

  // Stampa tramite iframe nascosto: evita l'apertura di una nuova scheda/finestra
  // (che mostrava per un istante una pagina vuota/di sistema prima della stampa)
  // e porta l'utente direttamente alla finestra di stampa del browser.
  const oldFrame = document.getElementById("print-frame-pagina-bianca");
  if (oldFrame) oldFrame.remove();

  ctx11.printFrame = document.createElement("iframe");
  ctx11.printFrame.id = "print-frame-pagina-bianca";
  ctx11.printFrame.style.position = "fixed";
  ctx11.printFrame.style.right = "0";
  ctx11.printFrame.style.bottom = "0";
  ctx11.printFrame.style.width = "0";
  ctx11.printFrame.style.height = "0";
  ctx11.printFrame.style.border = "0";
  document.body.appendChild(ctx11.printFrame);

  ctx11.printDoc = ctx11.printFrame.contentWindow.document;
  ctx11.printDoc.open();
}
