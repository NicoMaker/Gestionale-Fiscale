function avviaOAggiorna(tentativi = 0) {
  if (typeof renderPage !== "function") {
    if (tentativi < 100) setTimeout(() => avviaOAggiorna(tentativi + 1), 50);
    return;
  }
  if (!_avvioScadenzeFatto) {
    _avvioScadenzeFatto = true;
    renderPage("appunti");
  } else if (typeof refreshPage === "function") {
    refreshPage();
  }
}

function getClienteSaveErrorMessage(error) {
  if (!error) return "Errore durante il salvataggio del cliente";
  if (error.includes("NOME_DUPLICATO")) return "Nome già esistente";
  return error;
}

// ═══════════════════════════════════════════════════════════════
// SOCKET.JS — Gestione connessione e tutti gli eventi Socket.IO
// ═══════════════════════════════════════════════════════════════

const socket = io();

let _avvioScadenzeFatto = false;

// ─── CONNESSIONE ──────────────────────────────────────────────
socket.on("connect", () => {
  const el = document.getElementById("conn-status");
  const dot = el?.querySelector(".conn-dot");
  const text = el?.querySelector(".sidebar-footer-text");
  if (dot) {
    dot.classList.remove("disconnected");
    dot.classList.add("connected");
  }
  if (text) text.textContent = "Online";
  socket.emit("get:tipologie");
  // All'avvio si apre UNA sola volta la pagina Scadenze Studio.
  // Alle riconnessioni successive (rete assente, riavvio server) NON si cambia
  // pagina: si aggiorna solo quella in cui si sta lavorando.
  // NB: socket.js è caricato PRIMA di nav.js/script.js, quindi alla prima
  // connessione renderPage può non essere ancora definita: si attende.
  avviaOAggiorna();
});

socket.on("disconnect", () => {
  const el = document.getElementById("conn-status");
  const dot = el?.querySelector(".conn-dot");
  const text = el?.querySelector(".sidebar-footer-text");
  if (dot) {
    dot.classList.remove("connected");
    dot.classList.add("disconnected");
  }
  if (text) text.textContent = "Offline";
});

// ─── NOTIFICHE ────────────────────────────────────────────────
socket.on("notify", ({ type, msg }) => showNotif(msg, type));

// ─── BROADCAST ────────────────────────────────────────────────
socket.on("broadcast:scadenzario_updated", ({ id_cliente, anno }) => {
  if (state.page === "scadenzario" && state.selectedCliente) {
    if (!id_cliente || state.selectedCliente.id === id_cliente)
      if (!anno || state.anno === anno) loadScadenzario();
  }
  // 🔄 Ricarica la sintesi se siamo in quella pagina
  if (state.page === "sintesi") {
    if (!anno || state.anno === anno) loadSintesi();
  }
});

socket.on("broadcast:globale_updated", ({ anno }) => {
  if (state.page === "scadenzario_globale")
    if (!anno || state.anno === anno) loadGlobale();
  if (state.page === "sintesi") if (!anno || state.anno === anno) loadSintesi();
});

socket.on("broadcast:stats_updated", ({ anno }) => {
  if (state.page === "dashboard")
    if (!anno || state.anno === anno)
      socket.emit("get:stats", { anno: state.anno });
});

socket.on("broadcast:clienti_updated", () => {
  if (state.page === "clienti") {
    setTimeout(() => {
      if (typeof applyClientiFiltriImmediate === "function")
        applyClientiFiltriImmediate();
      else {
        const search =
          document.getElementById("global-search-clienti")?.value || "";
        const annoFiltro =
          parseInt(document.getElementById("filter-anno")?.value) || state.anno;
        socket.emit("get:clienti", { search, anno: annoFiltro });
      }
    }, 100);
  }
  // 🔄 Ricarica la sintesi
  if (state.page === "sintesi") loadSintesi();
});

socket.on("broadcast:appunti_updated", () => {
  if (state.page === "appunti" && typeof filterAppunti === "function")
    filterAppunti();
});

socket.on("broadcast:adempimenti_updated", () => {
  socket.emit("get:adempimenti");
  socket.once("res:adempimenti", ({ success }) => {
    if (
      success &&
      document
        .getElementById("modal-applica-adempimenti")
        ?.classList.contains("open") &&
      typeof renderApplicaAdempimentiModal === "function"
    )
      renderApplicaAdempimentiModal();
  });
  // 🔄 Ricarica la sintesi
  if (state.page === "sintesi") loadSintesi();
});

// ─── RISPOSTA DATI ────────────────────────────────────────────
socket.on("res:tipologie", ({ success, data }) => {
  if (success) state.tipologie = data;
});

socket.on("res:clienti", ({ success, data }) => {
  if (!success) return;
  state.clienti = data;
  if (state._pending === "clienti") {
    state._pending = null;
    renderClientiPage();
  } else if (state._pending === "scadenzario") {
    state._pending = null;
    if (state._gotoClienteId) {
      state.selectedCliente =
        state.clienti.find((c) => c.id === state._gotoClienteId) || null;
      state._gotoClienteId = null;
    }
    renderScadenzarioPage();
  } else if (state.page === "clienti") renderClientiPage();
});
