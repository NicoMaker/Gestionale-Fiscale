// ─── SOCKET LISTENER bulk-row ─────────────────────────────────
document.addEventListener("DOMContentLoaded", function () {
  if (typeof socket === "undefined") return;

  socket.on("res:elimina:adempimenti_cliente_bulk", function (data) {
    if (data.success) {
      showNotif(
        "🗑️ Eliminat" +
          (data.eliminati === 1 ? "o" : "i") +
          " " +
          data.eliminati +
          " adempiment" +
          (data.eliminati === 1 ? "o" : "i"),
        "success",
      );
      _scadBulkMode = false;
      _aggiornaUIBulkMode();
      if (typeof loadScadenzario === "function") loadScadenzario();
    } else {
      showNotif(
        "❌ Errore: " + (data.error || "Eliminazione fallita"),
        "error",
      );
    }
  });
});

// ══════════════════════════════════════════════════════════════
//  B) MODALE AGGIUNGI / ELIMINA ADEMPIMENTO
// ══════════════════════════════════════════════════════════════

// Stato corrente della tab attiva nella modale
let _addAdpTabAttiva = null; // null = nessuna tab scelta, obbligatorio cliccare

// ══════════════════════════════════════════════════════════════
//  ESPOSIZIONE GLOBALE
// ══════════════════════════════════════════════════════════════

window.toggleScadBulkMode = toggleScadBulkMode;

window.toggleSelezionaTuttiBulk = toggleSelezionaTuttiBulk;

window._aggiornaBulkCounter = _aggiornaBulkCounter;

window.eliminaBulkScadenzario = eliminaBulkScadenzario;

window.patchScadBulk = patchScadBulk;

window.switchAddAdpTab = switchAddAdpTab;

window.resetAddAdpTab = resetAddAdpTab;

window.popolaDelAdpList = popolaDelAdpList;

window.filtraDelAdpList = filtraDelAdpList;

window._aggiornaDelAdpCounter = _aggiornaDelAdpCounter;

window.toggleSelezionaTuttiDelAdp = toggleSelezionaTuttiDelAdp;

window.selezionaTuttiDelAdp = selezionaTuttiDelAdp;

window.deselezionaTuttiDelAdp = deselezionaTuttiDelAdp;

window.eseguiEliminaAdpCliente = eseguiEliminaAdpCliente;
