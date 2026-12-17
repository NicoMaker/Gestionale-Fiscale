// ═══════════════════════════════════════════════════════════════
// HELPER INTERNO: costruisce l'HTML dei periodi ordinati per un cliente
// ═══════════════════════════════════════════════════════════════

function _buildPeriodiOrdinatiHtml(periodi) {
  const periodiOrdinati = periodi.slice().sort(function (a, b) {
    if (a.data_scadenza && b.data_scadenza) {
      const dateA = new Date(a.data_scadenza);
      const dateB = new Date(b.data_scadenza);
      if (dateA - dateB !== 0) return dateA - dateB;
      return a.adempimento_nome.localeCompare(b.adempimento_nome, "it", {
        sensitivity: "base",
      });
    }
    if (a.data_scadenza) return -1;
    if (b.data_scadenza) return 1;
    return a.adempimento_nome.localeCompare(b.adempimento_nome, "it", {
      sensitivity: "base",
    });
  });

  let html = "";
  for (let i = 0; i < periodiOrdinati.length; i++) {
    html += renderPeriodoPill(periodiOrdinati[i]);
  }
  return html;
}
