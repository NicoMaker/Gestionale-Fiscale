function renderScadenzarioTabellaParte3(ctx12) {
  ctx12.gruppiOrdinati.forEach((g) => {
    const compG = g.rows.filter((r) => r.stato === "completato").length;
    const totG = g.rows.length;
    const pG = totG > 0 ? Math.round((compG / totG) * 100) : 0;
    const pgColorG =
      pG === 100 ? "var(--green)" : pG > 50 ? "var(--yellow)" : "var(--red)";

    const rowsOrdinati = [...g.rows].sort((a, b) => {
      if (a.data_scadenza && b.data_scadenza) {
        const dateA = new Date(a.data_scadenza);
        const dateB = new Date(b.data_scadenza);
        if (dateA - dateB !== 0) return dateB - dateA;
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

    const periodiHtml = rowsOrdinati.map((r) => renderPeriodoPill(r)).join("");
    const isMensile = g.rows.length > 4;
    ctx12.content += `<div class="adp-card">
      <div class="adp-card-header">
        <span class="adp-codice">${g.codice}</span>
        <span class="adp-nome">${g.nome}</span>
        <span class="adp-tipo-badge">${g.scadenza_tipo}</span>
        <div style="margin-left:auto;display:flex;align-items:center;gap:10px">
          <div class="mini-bar" style="width:70px"><div class="mini-fill" style="width:${pG}%;background:${pgColorG}"></div></div>
          <span style="font-size:13px;font-family:var(--mono);color:${pgColorG}">${compG}/${totG}</span>
        </div>
      </div>
      <div class="adp-card-periodi${isMensile ? " periodi-mensili" : ""}">${periodiHtml}</div>
    </div>`;
  });

  if (!ctx12.content)
    ctx12.content = `<div class="empty">
      <div class="empty-icon">📅</div>
      <p>Nessun adempimento per ${state.anno}</p>
    </div>`;

  document.getElementById("content").innerHTML =
    ctx12.configAnnoInfo +
    ctx12.clienteCard +
    `<div id="scad-content">${ctx12.content}</div>`;

  _aggiornaPillFiltroAdpUI();

  if (typeof _pillBulkAttivo !== "undefined" && _pillBulkAttivo) {
    _renderBarraBulkPill();
    _aggiornaPillBulkUI();
  }
}

// ─── RENDER TABELLA ───────────────────────────────────────────
function renderScadenzarioTabella(data) {
  const ctx12 = { data: data };
  const esito6 = renderScadenzarioTabellaParte1(ctx12);
  if (esito6 && "v" in esito6) return esito6.v;
  renderScadenzarioTabellaParte2(ctx12);
  renderScadenzarioTabellaParte3(ctx12);
}
