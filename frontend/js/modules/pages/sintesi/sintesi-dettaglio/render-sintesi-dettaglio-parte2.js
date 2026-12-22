function _renderSintesiDettaglioParte2(ctx13) {
  ctx13.panel.innerHTML =
    '<div class="sint-dett-head"><div>' +
    '<div class="sint-dett-cliente">👤 ' +
    escAttr(ctx13.cliente ? ctx13.cliente.nome : "—") +
    "</div>" +
    '<div class="sint-dett-adp">📋 ' +
    escAttr(
      ctx13.adp
        ? ctx13.adp.codice
          ? ctx13.adp.codice + " — " + ctx13.adp.nome
          : ctx13.adp.nome
        : "—",
    ) +
    " · Anno " +
    state.anno +
    "</div>" +
    "</div>" +
    '<button type="button" class="btn btn-xs btn-secondary" onclick="sintesiCloseDettaglio()">✕ Chiudi</button>' +
    "</div>" +
    ctx13.gridHtml +
    '<div style="overflow-x:auto"><table class="sint-dett-table">' +
    "<thead><tr><th>Periodo</th><th>Stato</th><th>Scadenza</th><th>Completato il</th><th style='text-align:center'>Azioni</th></tr></thead>" +
    "<tbody>" +
    ctx13.rowsHtml +
    "</tbody></table></div>";
  ctx13.panel.style.display = "block";

  document.querySelectorAll(".sint-cell.active").forEach(function (el) {
    el.classList.remove("active");
  });
  const key = ctx13.clienteId + "|" + ctx13.adempimentoId;
  const cellEl = document.querySelector('.sint-cell[data-key="' + key + '"]');
  if (cellEl) cellEl.classList.add("active");
}

function _renderSintesiDettaglio(clienteId, adempimentoId) {
  const ctx13 = { clienteId: clienteId, adempimentoId: adempimentoId };
  const esito7 = _renderSintesiDettaglioParte1(ctx13);
  if (esito7 && "v" in esito7) return esito7.v;
  _renderSintesiDettaglioParte2(ctx13);
}

function _sintesiDettScrollTo(idx) {
  const row = document.querySelector(
    '.sint-dett-table tr[data-pidx="' + idx + '"]',
  );
  if (!row) return;
  row.scrollIntoView({ behavior: "smooth", block: "center" });
  row.classList.add("flash");
  setTimeout(function () {
    row.classList.remove("flash");
  }, 900);
}

window._sintesiDettScrollTo = _sintesiDettScrollTo;

// ═══════════════════════════════════════════════════════════════
// STAMPA LISTA COMPLETA - RISPETTA TUTTI I FILTRI (incluso multi‑tipo)
// ═══════════════════════════════════════════════════════════════

function stampaSintesiCompleta() {
  const data = _sintesiCache;

  if (!data.sintesiData || data.sintesiData.length === 0) {
    showNotif("⏳ Caricamento dati in corso...", "info");
    socket.emit("get:sintesi", { anno: state.anno });
    socket.once("res:sintesi", function (res) {
      if (res.success) {
        state.sintesiData = res.data;
        _sintesiCache.sintesiData = res.data;
        _sintesiCache.lookup = null;
        _generaFinestraStampa();
      }
    });
    return;
  }
  _generaFinestraStampa();
}
