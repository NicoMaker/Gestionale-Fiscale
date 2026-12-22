function renderGlobaleTabellaParte42(ctx9, ctx8, gIdx) {
  ctx8.content +=
    '<div class="table-wrap" style="margin-bottom:16px">' +
    '<div class="table-header">' +
    '<div style="display:flex;align-items:center;gap:12px;flex:1">' +
    '<strong style="font-size:15px">' +
    ctx9.g.nome +
    "</strong>" +
    '<span style="font-family:var(--mono);font-size:11px;color:var(--t3)">' +
    ctx9.g.codice +
    "</span>" +
    (ctx8.filtroClienteStato || ctx8.hasFiltroTipologie
      ? '<span style="font-size:11px;color:var(--t3);margin-left:8px">' +
        ctx9.clientiFiltrati.length +
        " client" +
        (ctx9.clientiFiltrati.length === 1 ? "e" : "i") +
        " visibil" +
        (ctx9.clientiFiltrati.length === 1 ? "e" : "i") +
        "</span>"
      : "") +
    "</div>" +
    '<div style="display:flex;align-items:center;gap:10px">' +
    '<div class="mini-bar" style="width:90px"><div class="mini-fill" style="width:' +
    ctx9.pG +
    '%"></div></div>' +
    '<span style="font-size:12px;font-family:var(--mono);color:var(--t2)">' +
    ctx9.compG +
    "/" +
    ctx9.totG +
    " (" +
    ctx9.pG +
    "%)</span>" +
    "</div>" +
    "</div>" +
    '<div class="gxlv-scroll">' +
    '<table class="gxlv-table">' +
    "<thead><tr>" +
    '<th class="gxlv-th gxlv-th-corner">Cliente</th>' +
    ctx9.theadColsHtml +
    "</tr></thead>" +
    "<tbody>" +
    ctx9.clientiHtml +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>";
}

function renderGlobaleTabellaParte4(ctx8) {
  for (let gIdx = 0; gIdx < ctx8.gruppi.length; gIdx++) {
    const ctx9 = {};
    const esito4 = renderGlobaleTabellaParte12(ctx9, ctx8, gIdx);
    if (esito4 && esito4.c) continue;
    renderGlobaleTabellaParte22(ctx9, ctx8, gIdx);
    renderGlobaleTabellaParte32(ctx9, ctx8, gIdx);
    renderGlobaleTabellaParte42(ctx9, ctx8, gIdx);
  }
}

function renderGlobaleTabellaParte5(ctx8) {
  const visPerc =
    ctx8.visTotale > 0 ? Math.round((ctx8.visComp / ctx8.visTotale) * 100) : 0;

  const headerCard =
    '<div class="globale-preview-card">' +
    '<div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;width:100%">' +
    '<div class="gpc-left">' +
    '<div class="gpc-globe">🌐</div>' +
    "<div>" +
    '<div class="gpc-title">Vista Globale ' +
    state.anno +
    "</div>" +
    '<div class="gpc-sub"><span class="count-num">' +
    Object.keys(ctx8.visClientiSet).length +
    "</span> clienti · " +
    Object.keys(ctx8.visAdpSet).length +
    " tipi adempimenti</div>" +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px">' +
    ctx8.filtroClienteStatoBadge +
    ctx8.clienteSelBadge +
    // ⬇️ RIMOSSO searchBadge
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="gpc-stats">' +
    '<div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--accent)">' +
    ctx8.visTotale +
    '</div><div class="cpc-stat-lbl">Totale</div></div>' +
    '<div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--green)">' +
    ctx8.visComp +
    '</div><div class="cpc-stat-lbl">Comp.</div></div>' +
    '<div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--red)">' +
    ctx8.visDaF +
    '</div><div class="cpc-stat-lbl">Da fare</div></div>' +
    '<div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--yellow)">' +
    ctx8.visInC +
    '</div><div class="cpc-stat-lbl">In corso</div></div>' +
    '<div class="cpc-stat-item">' +
    '<div class="cpc-stat-num" style="color:var(--green)">' +
    visPerc +
    "%</div>" +
    '<div class="cpc-stat-lbl">Progresso</div>' +
    '<div class="mini-bar" style="margin-top:4px;width:70px"><div class="mini-fill" style="width:' +
    visPerc +
    '%"></div></div>' +
    "</div>" +
    "</div>" +
    "</div>" +
    ctx8.navAdpHtml +
    "</div>" +
    ctx8.tipFiltroHtml;

  if (!ctx8.content) {
    const msgVuoto = ctx8.tipFiltroIsNone
      ? "Nessun filtro tipologia selezionato — clicca <strong>✦ Tutti</strong> nel pannello Tipologie per vedere i clienti"
      : ctx8.filtroClienteStato ||
          ctx8.hasFiltroTipologie ||
          ctx8.selectedClienteIds.length
        ? "Nessun cliente corrisponde ai filtri attivi per " + state.anno
        : "Nessun adempimento trovato per " + state.anno;

    ctx8.content =
      '<div class="empty">' +
      '<div class="empty-icon">🌐</div>' +
      '<p style="font-size:15px">' +
      msgVuoto +
      "</p>" +
      '<button class="btn btn-sm btn-primary" onclick="resetGlobaleFiltri()" style="margin-top:12px">⟳ Rimuovi filtri</button>' +
      "</div>";
  }

  document.getElementById("content").innerHTML = headerCard + ctx8.content;

  if (state.globalePreFiltroAdp) {
    state.globalePreFiltroAdp = "";
  }

  if (typeof _pillBulkAttivo !== "undefined" && _pillBulkAttivo) {
    _renderBarraBulkPill();
    _aggiornaPillBulkUI();
  }
}
