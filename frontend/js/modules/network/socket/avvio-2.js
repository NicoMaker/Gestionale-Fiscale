socket.on("res:create:cliente", ({ success, error }) => {
  if (success) {
    closeModal("modal-cliente");
    const annoFiltro =
      parseInt(document.getElementById("filter-anno")?.value) || state.anno;
    state._pending = "clienti";
    socket.emit("get:clienti", { anno: annoFiltro });
  } else {
    showNotif(getClienteSaveErrorMessage(error), "error");
  }
});

socket.on("res:update:cliente", ({ success, error }) => {
  if (success) {
    closeModal("modal-cliente");
    refreshPage();
  } else {
    showNotif(getClienteSaveErrorMessage(error), "error");
  }
});

socket.on("res:delete:cliente", ({ success }) => {
  if (success) refreshPage();
});

socket.on("res:delete:clienti:bulk", ({ success }) => {
  if (success) refreshPage();
});

// ─── RISPOSTA CRUD ADEMPIMENTI DEF ────────────────────────────
socket.on("res:create:adempimento", ({ success, error }) => {
  if (success) {
    closeModal("modal-adp-def");
    state._pending = "adempimenti";
    socket.emit("get:adempimenti");
  } else showNotif(error, "error");
});

socket.on("res:update:adempimento", ({ success, error }) => {
  if (success) {
    closeModal("modal-adp-def");
    state._pending = "adempimenti";
    socket.emit("get:adempimenti");
  } else showNotif(error, "error");
});

socket.on("res:delete:adempimento", ({ success }) => {
  if (success) {
    state._pending = "adempimenti";
    socket.emit("get:adempimenti");
  }
});

socket.on("res:delete:adempimenti:bulk", ({ success }) => {
  if (success) {
    state._pending = "adempimenti";
    socket.emit("get:adempimenti");
  }
});

// ─── RISPOSTA SCADENZARIO ─────────────────────────────────────
socket.on("res:genera:scadenzario", ({ success }) => {
  if (success && state.selectedCliente) loadScadenzario();
  // 🔄 Ricarica la sintesi
  if (state.page === "sintesi") loadSintesi();
});

socket.on(
  "res:genera:tutti",
  ({ success, inseriti, mantenuti, riepilogo, dettagli }) => {
    if (success) {
      closeModal("modal-genera-tutti");
      alert(
        riepilogo ||
          `Generati ${inseriti} nuovi adempimenti, mantenuti ${mantenuti} adempimenti esistenti`,
      );
      if (state.page === "scadenzario_globale") loadGlobale();
      if (state.selectedCliente) loadScadenzario();
      // 🔄 Ricarica la sintesi
      if (state.page === "sintesi") loadSintesi();
    }
  },
);

socket.on("res:rigenera:tutti", ({ success }) => {
  if (success) {
    closeModal("modal-genera-tutti");
    if (state.page === "scadenzario_globale") loadGlobale();
    else if (state.page === "scadenzario" && state.selectedCliente)
      loadScadenzario();
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  }
});

socket.on("res:copia:scadenzario", ({ success, error, copiati }) => {
  closeModal("modal-copia"); // ⭐ chiudi sempre, non solo in caso di successo
  if (success) {
    if (copiati > 0) {
      showNotif(
        `✅ Copia completata: ${copiati} adempiment${copiati === 1 ? "o" : "i"} copiat${copiati === 1 ? "o" : "i"}`,
        "success",
      );
    } else {
      showNotif(
        "ℹ️ Nessun adempimento copiato: erano già tutti presenti nell'anno di destinazione",
        "info",
      );
    }
    loadScadenzario();
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  } else {
    showNotif(`❌ Copia non riuscita${error ? ": " + error : ""}`, "error");
  }
});

socket.on("res:copia:tutti", ({ success, error, copiati }) => {
  closeModal("modal-copia"); // ⭐ chiudi sempre, non solo in caso di successo
  if (success) {
    if (copiati > 0) {
      showNotif(
        `✅ Copia completata: ${copiati} adempiment${copiati === 1 ? "o" : "i"} copiat${copiati === 1 ? "o" : "i"} per tutti i clienti`,
        "success",
      );
    } else {
      showNotif(
        "ℹ️ Nessun adempimento copiato: erano già tutti presenti nell'anno di destinazione",
        "info",
      );
    }
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  } else {
    showNotif(`❌ Copia non riuscita${error ? ": " + error : ""}`, "error");
  }
});
