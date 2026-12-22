socket.on("res:adempimenti", ({ success, data }) => {
  if (success) state.adempimenti = data;
  if (state._pending === "adempimenti") {
    state._pending = null;
    renderAdempimentiPage();
  } else if (state.page === "adempimenti") renderAdempimentiPage();
  const sel = document.getElementById("add-adp-select");
  if (sel && success) {
    const modalOpen = document
      .getElementById("modal-add-adp")
      ?.classList.contains("open");
    if (modalOpen) refreshAddAdpSelect();
    updatePeriodoOptions();
  }
  if (
    success &&
    document.getElementById("glob-filtro-adp") &&
    typeof renderGlobaleHeader === "function"
  ) {
    renderGlobaleHeader();
  }
});

socket.on("res:stats", ({ success, data }) => {
  if (success) {
    state.dashStats = data;
    renderDashboard(data);
  }
});

socket.on("res:scadenzario", ({ success, data }) => {
  if (success) {
    state.scadenzario = data;
    const inseriti = new Set();
    data.forEach((r) => inseriti.add(r.id_adempimento));
    state.adpInseriti = Array.from(inseriti);
    renderScadenzarioTabella(data);
    setTimeout(function () {
      if (typeof patchScadBulk === "function") patchScadBulk();
    }, 50);
  }
});

socket.on("res:scadenzario_globale", ({ success, data }) => {
  if (success) {
    state.scadGlobale = data;
    state.globaleStats = calcolaGlobaleStats(data);
    renderGlobaleHeader();
    renderGlobaleTabella(data);
  }
});

// ─── SINTESI ADEMPIMENTI ────────────────────────────────────────
socket.on("res:sintesi", ({ success, data, anno, error }) => {
  if (success) {
    state.sintesiData = data;
    state.sintesiAnno = anno;
    if (
      state.page === "sintesi" &&
      typeof renderSintesiTabella === "function"
    ) {
      renderSintesiTabella();
    }
  } else {
    showNotif("Errore caricamento sintesi: " + (error || ""), "error");
  }
});

// ─── APPUNTI ───────────────────────────────────────────────────
socket.on("res:appunti", ({ success, data }) => {
  if (
    success &&
    state.page === "appunti" &&
    typeof renderAppuntiTabella === "function"
  )
    renderAppuntiTabella(data);
});

socket.on("res:create:appunto", ({ success }) => {
  if (success && typeof filterAppunti === "function") {
    filterAppunti();
    showNotif("Appunto creato con successo", "success");
  }
});

socket.on("res:update:appunto", ({ success }) => {
  if (success && typeof filterAppunti === "function") {
    filterAppunti();
    showNotif("Appunto aggiornato", "success");
  }
});

socket.on("res:delete:appunto", ({ success }) => {
  if (success && typeof filterAppunti === "function") {
    filterAppunti();
    showNotif("Appunto eliminato", "success");
  }
});

socket.on("res:delete:appunti:bulk", ({ success }) => {
  if (success && typeof filterAppunti === "function") filterAppunti();
});

socket.on("res:toggle:appunto_completato", ({ success }) => {
  if (success && typeof filterAppunti === "function") filterAppunti();
});

socket.on("res:copia:appunti_anno", ({ success, copiati }) => {
  if (success && typeof filterAppunti === "function") {
    filterAppunti();
    showNotif(`✅ Copiati ${copiati} appunti`, "success");
  }
});

// ─── RISPOSTA ELIMINA BULK SCADENZARIO CLIENTE ───────────────
socket.on(
  "res:elimina:adempimenti_cliente_bulk",
  ({ success, eliminati, error }) => {
    if (success) {
      showNotif(
        "🗑️ Eliminat" +
          (eliminati === 1 ? "o" : "i") +
          " " +
          eliminati +
          " adempiment" +
          (eliminati === 1 ? "o" : "i"),
        "success",
      );
      if (typeof _scadBulkMode !== "undefined") {
        window._scadBulkMode = false;
        if (typeof _aggiornaUIBulkMode === "function") _aggiornaUIBulkMode();
      }
      if (state.page === "scadenzario") loadScadenzario();
      if (state.page === "scadenzario_globale") loadGlobale();
      if (state.page === "dashboard")
        socket.emit("get:stats", { anno: state.anno });
      // 🔄 Ricarica la sintesi
      if (state.page === "sintesi") loadSintesi();
    } else {
      showNotif(
        "❌ Errore eliminazione: " + (error || "Operazione fallita"),
        "error",
      );
    }
  },
);
