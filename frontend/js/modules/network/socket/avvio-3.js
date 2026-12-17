socket.on("res:update:adempimento_stato", ({ success, error }) => {
  if (success) {
    closeModal("modal-adempimento");
    // Sintesi: resta aperto sul dettaglio dell'adempimento appena modificato
    if (typeof sintesiRiportaAlDettaglio === "function")
      sintesiRiportaAlDettaglio();
    if (state.page === "scadenzario") loadScadenzario();
    if (state.page === "scadenzario_globale") loadGlobale();
    if (state.page === "dashboard")
      socket.emit("get:stats", { anno: state.anno });
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  } else {
    showNotif(
      "❌ Errore nel salvataggio: " + (error || "sconosciuto"),
      "error",
    );
  }
});

socket.on("res:delete:adempimento_cliente", ({ success }) => {
  if (success) {
    closeModal("modal-adempimento");
    if (state.page === "scadenzario") loadScadenzario();
    if (state.page === "scadenzario_globale") loadGlobale();
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  }
});

socket.on("res:add:adempimento_cliente", ({ success }) => {
  if (success) {
    closeModal("modal-add-adp");
    loadScadenzario();
    // 🔄 Ricarica la sintesi
    if (state.page === "sintesi") loadSintesi();
  }
});

socket.on(
  "res:create:adempimento_personalizzato",
  ({ success, id, codice, generati_per_clienti, messaggio }) => {
    if (success) {
      closeModal("modal-adempimento-personalizzato");
      alert(messaggio || `Adempimento personalizzato creato con successo!`);
      if (typeof socket !== "undefined") socket.emit("get:adempimenti");
      if (generati_per_clienti > 0) {
        if (state.page === "scadenzario_globale") loadGlobale();
        else if (state.page === "scadenzario" && state.selectedCliente)
          loadScadenzario();
      }
      // 🔄 Ricarica la sintesi
      if (state.page === "sintesi") loadSintesi();
    } else {
      alert("Errore nella creazione dell'adempimento personalizzato");
    }
  },
);

socket.on("res:adempimenti_cliente", ({ success, data }) => {
  if (success) {
    state.adempimentiCliente = data;
    if (state.scadenzario) renderScadenzarioTabella(state.scadenzario);
  }
});

// ─── RISPOSTA APPLICA ADEMPIMENTI A CLIENTI ───────────────────
socket.on(
  "res:applica:adempimenti_a_clienti",
  ({ success, inseriti, clienti, adempimenti, dettagli, error }) => {
    if (success) {
      let msg = `✅ Applicati ${inseriti} adempimenti a ${clienti} clienti (${adempimenti} adempimenti diversi)`;
      if (dettagli && dettagli.skipped > 0)
        msg += ` — ${dettagli.skipped} già esistenti (mantenuti)`;
      showNotif(msg, "success");
      if (state.page === "dashboard") {
        socket.emit("get:stats", { anno: state.anno });
        if (window.caricaClientiSenzaAdempimenti)
          window.caricaClientiSenzaAdempimenti();
      }
      if (state.page === "scadenzario_globale") loadGlobale();
      if (state.selectedCliente) loadScadenzario();
      // 🔄 Ricarica la sintesi
      if (state.page === "sintesi") loadSintesi();
    } else {
      showNotif(`❌ Errore: ${error || "Applicazione fallita"}`, "error");
    }
  },
);

// ─── CLIENTI SENZA ADEMPIMENTI ────────────────────────────────
socket.on("res:clienti_senza_adempimenti", ({ success, data }) => {
  if (success && window.renderClientiSenzaAdempimenti)
    window.renderClientiSenzaAdempimenti(data);
});

// ─── RISPOSTA ELIMINA ADEMPIMENTI DA CLIENTI ───────────────────
socket.on(
  "res:elimina:adempimenti_a_clienti",
  ({ success, eliminati, nonTrovati, error }) => {
    if (success) {
      let msg = `🗑️ Eliminati ${eliminati} record da clienti selezionati`;
      if (nonTrovati > 0) msg += ` (${nonTrovati} già assenti, ignorati)`;
      showNotif(msg, "success");
      if (state.page === "dashboard") {
        socket.emit("get:stats", { anno: state.anno });
        if (window.caricaClientiSenzaAdempimenti)
          window.caricaClientiSenzaAdempimenti();
      }
      if (state.page === "scadenzario_globale") loadGlobale();
      if (state.selectedCliente) loadScadenzario();
      // 🔄 Ricarica la sintesi
      if (state.page === "sintesi") loadSintesi();
    } else {
      showNotif(`❌ Errore: ${error || "Eliminazione fallita"}`, "error");
    }
  },
);
