function eseguiCopiaAppunti() {
  const anno_da = parseInt(document.getElementById("copia-appunti-da").value);
  const anno_a = parseInt(document.getElementById("copia-appunti-a").value);
  const id_cliente = document.getElementById("copia-appunti-cliente").value;

  if (isNaN(anno_da) || isNaN(anno_a)) {
    showNotif("Anni non validi", "error");
    return;
  }

  socket.emit("copia:appunti_anno", {
    anno_da,
    anno_a,
    id_cliente: id_cliente || null,
  });
  closeModal("modal-copia-appunti");
}

// Socket listeners
if (typeof socket !== "undefined") {
  socket.on("res:appunti", ({ success, data }) => {
    console.log("📡 res:appunti ricevuto", success, data?.length);
    if (success && state.page === "appunti") {
      renderAppuntiTabella(data);
    }
  });
  socket.on("res:create:appunto", ({ success }) => {
    if (success) {
      filterAppunti();
      showNotif("Scadenza studio creata con successo", "success");
    }
  });
  socket.on("res:update:appunto", ({ success }) => {
    if (success) {
      filterAppunti();
      showNotif("Scadenza studio aggiornata", "success");
    }
  });
  socket.on("res:delete:appunto", ({ success }) => {
    if (success) {
      filterAppunti();
      showNotif("Scadenza studio eliminata", "success");
    }
  });
  socket.on("res:toggle:appunto_completato", ({ success }) => {
    if (success) filterAppunti();
  });
  socket.on("res:copia:appunti_anno", ({ success, copiati }) => {
    if (success) {
      filterAppunti();
      showNotif(`✅ Copiate ${copiati} scadenze studio`, "success");
    }
  });
  socket.on("broadcast:appunti_updated", () => {
    if (state.page === "appunti") filterAppunti();
  });
}

// Esposizioni globali
window.filterAppuntiClientiSelect = filterAppuntiClientiSelect;

window.filterAppuntiModalClientiSelect = filterAppuntiModalClientiSelect;

window.renderAppuntiPage = renderAppuntiPage;

window.filterAppunti = filterAppunti;

window.openNuovoAppunto = openNuovoAppunto;

window.openAppunto = openAppunto;

window.saveAppunto = saveAppunto;

window.deleteAppunto = deleteAppunto;

window.toggleAppuntoCompletato = toggleAppuntoCompletato;

window.openCopiaAppunti = openCopiaAppunti;

window.eseguiCopiaAppunti = eseguiCopiaAppunti;
