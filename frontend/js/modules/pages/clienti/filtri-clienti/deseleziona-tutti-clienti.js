function deselezionaTuttiClienti() {
  document.querySelectorAll(".clienti-bulk-cb").forEach((el) => {
    el.checked = false;
  });
  const selAll = document.getElementById("clienti-select-all");
  if (selAll) {
    selAll.checked = false;
    selAll.indeterminate = false;
  }
  aggiornaClientiBulkToolbar();
}

function eliminaClientiSelezionati() {
  const cbs = document.querySelectorAll(".clienti-bulk-cb:checked");
  if (cbs.length === 0) return;
  const ids = Array.from(cbs).map((cb) => parseInt(cb.dataset.id));

  if (typeof socket === "undefined") return;
  socket.emit("check:clienti:bulk", { ids });
  socket.once("res:check:clienti:bulk", ({ success, results }) => {
    if (!success) {
      showNotif("Errore durante il controllo", "error");
      return;
    }

    const eliminabili = results.filter((r) => r.canDelete);
    const nonEliminabili = results.filter((r) => !r.canDelete);

    let msg = `Stai per eliminare ${eliminabili.length} client${eliminabili.length === 1 ? "e" : "i"}`;
    if (nonEliminabili.length > 0) {
      msg += `\n\n⚠️ ${nonEliminabili.length} non eliminabil${nonEliminabili.length === 1 ? "e" : "i"} (hanno adempimenti):\n`;
      msg += nonEliminabili
        .map((r) => `• ${r.nome} (${r.adempimentiCount} adempimenti)`)
        .join("\n");
    }
    if (eliminabili.length === 0) {
      showNotif(
        "Nessun cliente selezionato può essere eliminato (hanno tutti adempimenti associati)",
        "warning",
      );
      return;
    }
    msg += "\n\nConfermi?";
    if (!confirm(msg)) return;
    socket.emit("delete:clienti:bulk", { ids: eliminabili.map((r) => r.id) });
    socket.once("res:delete:clienti:bulk", ({ ok, failed }) => {
      deselezionaTuttiClienti();
    });
  });
}

window.aggiornaClientiBulkToolbar = aggiornaClientiBulkToolbar;

window.toggleSelezionaTuttiClienti = toggleSelezionaTuttiClienti;

window.deselezionaTuttiClienti = deselezionaTuttiClienti;

window.eliminaClientiSelezionati = eliminaClientiSelezionati;

// Fine clienti-filtri.js
