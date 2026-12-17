function renderSintesiTabellaParte2(ctx15) {
  const clientiCountUnit = ctx15.clienti.length === 1 ? "e" : "i";

  // ─── Header ────────────────────────────────────────────────────

  ctx15.headerCard =
    '<div class="globale-preview-card">' +
    '<div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;width:100%">' +
    '<div class="gpc-left">' +
    '<div class="gpc-globe">🧮</div>' +
    "<div>" +
    '<div class="gpc-title">Sintesi Adempimenti ' +
    state.anno +
    "</div>" +
    '<div class="gpc-sub"><span class="count-num">' +
    ctx15.clientiCountLabel +
    "</span> client" +
    clientiCountUnit +
    " · " +
    ctx15.columns.length +
    " adempiment" +
    (ctx15.columns.length === 1 ? "o" : "i") +
    " in colonna · " +
    ctx15.percCompletato +
    "% completato</div>" +
    "</div>" +
    "</div>" +
    '<div class="gpc-stats">' +
    ctx15._sintStatBoxHtml(
      "done",
      ctx15.doneCells,
      "var(--green)",
      "✅ Fatti",
    ) +
    ctx15._sintStatBoxHtml(
      "partial",
      ctx15.partialCells,
      "var(--yellow)",
      "🔄 Parziali",
    ) +
    ctx15._sintStatBoxHtml("todo", ctx15.todoCells, "var(--red)", "Da fare") +
    ctx15._sintStatBoxHtml("na", ctx15.naCells, "var(--t3)", "N/A") +
    "</div>" +
    "</div>" +
    '<div style="font-size:11px;color:var(--t3);margin-top:8px">📖 Filtri stato: mostrano le celle che corrispondono allo stato selezionato. Le altre celle sono nascoste.</div>' +
    "</div>";

  // ─── Legenda ───────────────────────────────────────────────────

  ctx15.legend =
    '<div class="sint-legend">' +
    ctx15._sintLegendItemHtml("done", "Completato per tutti i periodi") +
    ctx15._sintLegendItemHtml("partial", "🔄 Parzialmente completato") +
    ctx15._sintLegendItemHtml("todo", "Da fare / non iniziato") +
    ctx15._sintLegendItemHtml("na", "N/A — non applicato") +
    (ctx15.statoFiltriAttivi.length > 0
      ? '<button type="button" class="sint-legend-clear" onclick="resetSintesiStatoFiltro()">✕ Rimuovi filtro stato</button>'
      : "") +
    '<span style="color:var(--t3);font-size:11px;">· Clicca per filtrare le celle</span>' +
    "</div>";

  // ─── Tabella ───────────────────────────────────────────────────
  ctx15.bodyHtml = "";
}

function renderSintesiTabellaParte12(ctx16, ctx15) {
  ctx16.theadCols = ctx15.columns
    .map(function (a) {
      return (
        '<th class="sint-th" title="' +
        escAttr(a.nome) +
        '">' +
        '<span class="sint-th-cod">' +
        escAttr(a.codice || "") +
        "</span>" +
        '<span class="sint-th-nome">' +
        escAttr(a.nome) +
        "</span>" +
        "</th>"
      );
    })
    .join("");

  ctx16.rowsHtml = "";
}
