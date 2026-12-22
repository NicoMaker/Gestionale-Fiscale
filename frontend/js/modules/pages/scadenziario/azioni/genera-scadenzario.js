// ═══════════════════════════════════════════════════════════════
// SCADENZARIO-AZIONI.JS — Genera, copia, aggiungi adempimento,
//                          adempimento personalizzato, esposizioni globali
// Dipende da: scadenzario-render.js
// ═══════════════════════════════════════════════════════════════
// ─── AZIONI ───────────────────────────────────────────────────
function generaScadenzario() {
  if (!state.selectedCliente) return;

  const mancanti = getAdempimentiMancanti();

  if (!state.adempimenti || state.adempimenti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:adempimenti");
      socket.once("res:adempimenti", ({ success, data }) => {
        if (success) {
          state.adempimenti = data;
          generaScadenzario();
        }
      });
    }
    return;
  }

  if (
    mancanti.length === 0 &&
    state.scadenzario &&
    state.scadenzario.length > 0
  ) {
    showNotif(
      "✅ Tutti gli adempimenti sono già stati generati per quest'anno",
      "success",
    );
    return;
  }

  const idAdpDaGenerare =
    mancanti.length > 0
      ? mancanti.map((a) => a.id)
      : state.adempimenti.map((a) => a.id);

  if (typeof socket !== "undefined") {
    socket.emit("genera:tutti", {
      anno: state.anno,
      adempimenti: idAdpDaGenerare,
      id_cliente: state.selectedCliente.id,
    });
    showNotif(
      `⚡ Generazione di ${idAdpDaGenerare.length} adempiment${idAdpDaGenerare.length === 1 ? "o" : "i"} in corso...`,
      "info",
    );
  }
}

function openCopia() {
  if (!state.selectedCliente) return;
  document.getElementById("copia-cliente-id").value = state.selectedCliente.id;
  document.getElementById("copia-modalita").value = "singolo";
  document.getElementById("copia-da").value = state.anno - 1;
  document.getElementById("copia-a").value = state.anno;
  document.getElementById("copia-info").innerHTML =
    `Copia adempimenti per <strong>${state.selectedCliente.nome}</strong>`;
  openModal("modal-copia");
}

function openCopiaTutti() {
  document.getElementById("copia-cliente-id").value = "";
  document.getElementById("copia-modalita").value = "tutti";
  document.getElementById("copia-da").value = state.anno - 1;
  document.getElementById("copia-a").value = state.anno;
  document.getElementById("copia-info").innerHTML =
    `Copia adempimenti per <strong>tutti i clienti</strong>`;
  openModal("modal-copia");
}

function eseguiCopia() {
  const modalita = document.getElementById("copia-modalita").value;
  const da = parseInt(document.getElementById("copia-da").value);
  const a = parseInt(document.getElementById("copia-a").value);
  if (modalita === "singolo") {
    const id = parseInt(document.getElementById("copia-cliente-id").value);
    if (typeof socket !== "undefined") {
      socket.emit("copia:scadenzario", {
        id_cliente: id,
        anno_da: da,
        anno_a: a,
      });
    }
  } else {
    if (typeof socket !== "undefined") {
      socket.emit("copia:tutti", { anno_da: da, anno_a: a });
    }
  }
}

function openGeneraTutti() {
  document.getElementById("genera-tutti-anno").value = state.anno;

  if (!state.adempimenti || state.adempimenti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:adempimenti");
    }
    const container = document.getElementById("genera-tutti-adempimenti-list");
    if (container) {
      container.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text3);">
        <div>📋 Caricamento adempimenti...</div>
      </div>`;
    }
  } else {
    renderAdempimentiSelection();
  }

  openModal("modal-genera-tutti");
}
