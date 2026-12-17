// ═══════════════════════════════════════════════════════════════
// DASHBOARD-RENDER.JS — Filtri stato/search, pannello tipologie,
//                        aggiornamento contenuto, render principale
// Dipende da: dashboard-applica.js
// ═══════════════════════════════════════════════════════════════
// ─── VISTA GLOBALE ────────────────────────────────────────────

// ─── SELEZIONE MULTIPLA CARD ADEMPIMENTO (DASHBOARD) ──────────

// ─── FILTRI STATO / SEARCH ────────────────────────────────────

// ─── PANNELLO TIPOLOGIE DASHBOARD ─────────────────────────────
// Riusa renderTipologieFiltroPanel() da clienti.js (zero duplicazione).
// Un MutationObserver intercetta ogni re-render del pannello (causato dai
// toggle di clienti.js) e aggiorna i contatori + le card della dashboard.

let _dashTipFiltroPanelOpen = false;

let _dashFiltroObserver = null; // MutationObserver attivo

// ─── CONDIVISIONE STORAGE CON CLIENTI.JS ─────────────────────
// Usa le stesse funzioni di storage definite in clienti.js

// ─── FILTRO TIPOLOGIE SU ADEMPIMENTI ─────────────────────────

// ─── AGGIORNAMENTO CONTENUTO DASHBOARD ───────────────────────

// ─── RENDER PRINCIPALE ────────────────────────────────────────

// ─── SOCKET LISTENERS ─────────────────────────────────────────

if (typeof socket !== "undefined") {
  socket.on("res:clienti_senza_adempimenti", function (data) {
    if (data.success) renderClientiSenzaAdempimenti(data.data);
  });
  socket.on("res:applica:adempimenti_a_clienti", function (data) {
    if (data.success) {
      let msg =
        "✅ Applicati " +
        data.inseriti +
        " adempimenti a " +
        data.clienti +
        " clienti";
      if (data.dettagli && data.dettagli.skipped > 0)
        msg += " — " + data.dettagli.skipped + " già esistenti";
      showNotif(msg, "success");
      socket.emit("get:stats", { anno: state.anno });
      caricaClientiSenzaAdempimenti();
    } else {
      showNotif("❌ Errore: " + (data.error || "Operazione fallita"), "error");
    }
  });

  socket.on("res:elimina:adempimenti_a_clienti", function (data) {
    if (data.success) {
      let msg =
        "🗑️ Eliminati " +
        data.eliminati +
        " record da " +
        data.clienti +
        " clienti";
      if (data.nonTrovati > 0)
        msg += " (" + data.nonTrovati + " già assenti, ignorati)";
      showNotif(msg, "success");
      socket.emit("get:stats", { anno: state.anno });
      caricaClientiSenzaAdempimenti();
    } else {
      showNotif(
        "❌ Errore eliminazione: " + (data.error || "Operazione fallita"),
        "error",
      );
    }
  });
}

// ─── ESPOSIZIONE GLOBALE ──────────────────────────────────────

// Le esposizioni globali delle funzioni di applica sono in applica-modal.js
// (che viene caricato dopo questo file — caricaClientiSenzaAdempimenti è
// esportata lì, dove è effettivamente definita)
window.goVistaGlobaleAdp = goVistaGlobaleAdp;

window.toggleDashAdpCard = toggleDashAdpCard;

window.clearDashAdpSelezione = clearDashAdpSelezione;

window.apriVistaGlobaleDaSelezione = apriVistaGlobaleDaSelezione;

window.onDashFiltroStatoAdp = onDashFiltroStatoAdp;

window.resetDashFiltri = resetDashFiltri;

// Il pulsante "Tutti" e il tasto u chiamavano setDashCat('tutti'), mai definita.
window.setDashCat = function (cat) {
  if (!cat || cat === "tutti") resetDashFiltri();
};

window.onDashAdpSearch = onDashAdpSearch;

window.toggleDashTipFiltroPanel = toggleDashTipFiltroPanel;

window.closeDashTipFiltroPanel = closeDashTipFiltroPanel;

window._aggiornaDashPanelVisibility = _aggiornaDashPanelVisibility;

window._aggiornaDashTipFiltroCounter = _aggiornaDashTipFiltroCounter;

window._refreshDashTipFiltroPanel = _refreshDashTipFiltroPanel;
