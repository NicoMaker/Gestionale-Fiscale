function deselezionaTuttiAdp() {
  document.querySelectorAll(".adp-bulk-cb").forEach((cb) => {
    cb.checked = false;
  });
  aggiornaAdpBulkToolbar();
}

function eliminaAdpSelezionati() {
  const cbs = document.querySelectorAll(".adp-bulk-cb:checked");
  if (cbs.length === 0) return;
  const ids = Array.from(cbs).map((cb) => parseInt(cb.dataset.id));

  if (typeof socket === "undefined") return;
  socket.emit("check:adempimenti:bulk", { ids });
  socket.once("res:check:adempimenti:bulk", ({ success, results }) => {
    if (!success) {
      showNotif("Errore durante il controllo", "error");
      return;
    }

    const eliminabili = results.filter((r) => r.canDelete);
    const nonEliminabili = results.filter((r) => !r.canDelete);

    let msg = `Stai per eliminare ${eliminabili.length} adempiment${eliminabili.length === 1 ? "o" : "i"}`;
    if (nonEliminabili.length > 0) {
      msg += `\n\n⚠️ ${nonEliminabili.length} non eliminabil${nonEliminabili.length === 1 ? "e" : "i"} (assegnati a clienti):\n`;
      msg += nonEliminabili
        .map((r) => `• ${r.nome} (${r.clientiCount} clienti)`)
        .join("\n");
    }
    if (eliminabili.length === 0) {
      showNotif(
        "Nessun adempimento selezionato può essere eliminato (sono tutti assegnati a dei clienti)",
        "warning",
      );
      return;
    }
    msg += "\n\nConfermi?";
    if (!confirm(msg)) return;
    socket.emit("delete:adempimenti:bulk", {
      ids: eliminabili.map((r) => r.id),
    });
    socket.once("res:delete:adempimenti:bulk", () => {
      deselezionaTuttiAdp();
    });
  });
}

window.aggiornaAdpBulkToolbar = aggiornaAdpBulkToolbar;

window.toggleSelezionaTuttiAdp = toggleSelezionaTuttiAdp;

window.deselezionaTuttiAdp = deselezionaTuttiAdp;

window.eliminaAdpSelezionati = eliminaAdpSelezionati;
