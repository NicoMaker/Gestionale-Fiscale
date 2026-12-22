function renderScadenzarioTabellaParte2(ctx12) {
  const adempimentiButtons =
    state.adempimentiCliente && state.adempimentiCliente.length > 0
      ? `
    <div class="adempimenti-buttons-section" style="margin-top:16px;padding:16px;background:var(--surface2);border-radius:8px;border:1px solid var(--border)">
      <div style="font-size:13px;font-weight:600;color:var(--text2);margin-bottom:12px;display:flex;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:6px">
          📋 Adempimenti del cliente
          <span style="font-size:11px;color:var(--text3);font-weight:400">(clicca per filtrare)</span>
        </div>
        <div class="search-wrap" style="width:200px;margin:0">
          <input 
            class="input" 
            id="adp-filter-search" 
            placeholder="Cerca adempimenti..." 
            oninput="filterAdpButtons()" 
            title="Cerca adempimenti per codice o nome"
            style="font-size:12px;padding:4px 8px;height:28px"
          >
        </div>
      </div>
      <div class="adempimenti-buttons-grid" id="adp-buttons-container" style="display:flex;flex-wrap:wrap;gap:8px">
        ${state.adempimentiCliente
          .map(
            (adp) => `
          <button 
            class="btn btn-sm adempimento-filter-btn" 
            data-adp-codice="${escAttr(adp.codice.toLowerCase())}"
            data-adp-nome="${escAttr(adp.nome.toLowerCase())}"
            onclick="filtraScadPerAdp(${adp.id})"
            title="Filtra per ${escAttr(adp.nome)} (clic per aggiungere/togliere dal filtro)"
            style="background:var(--surface3);border:1px solid var(--border);color:var(--text1);font-size:12px;padding:6px 12px;border-radius:6px;transition:all 0.2s"
          >
            <span style="font-weight:600">${adp.codice}</span>
            <span style="margin-left:4px;opacity:0.8">${adp.nome}</span>
          </button>
        `,
          )
          .join("")}
        <button 
          class="btn btn-sm" 
          onclick="resetScadFiltri()"
          title="Rimuovi tutti i filtri"
          style="background:var(--red);border:1px solid var(--red);color:white;font-size:12px;padding:6px 12px;border-radius:6px"
        >
          ✕ Cancella filtri
        </button>
      </div>
    </div>
  `
      : "";

  ctx12.clienteCard = `<div class="cliente-preview-card" style="border-left-color:${ctx12.tipColor}">
    <div class="cpc-inner">
      <div class="cpc-avatar" style="border-color:${ctx12.tipColor};color:${ctx12.tipColor};background:${ctx12.tipColor}22">${ctx12.avatar}</div>
      <div class="cpc-info">
        <div class="cpc-nome">${escAttr(ctx12.c.nome)}</div>
        <div style="font-size:11px;color:var(--text3);margin-top:2px">Configurazione per l'anno <strong>${state.anno}</strong></div>
        ${ctx12.filtroBadge ? `<div style="margin-top:6px">${ctx12.filtroBadge}</div>` : ""}
        <div class="cpc-badges">
          <span class="badge b-${(ctx12.c.tipologia_codice || "").toLowerCase()}" title="${TIPOLOGIE_INFO[ctx12.c.tipologia_codice]?.desc || ""}">${ctx12.c.tipologia_codice || "-"}</span>
          ${ctx12.sottotipoLabel ? `<span class="badge b-categoria">${ctx12.sottotipoLabel}</span>` : ""}
          ${ctx12.c.col2_value ? `<span class="badge-info">${ctx12.col2Map[ctx12.c.col2_value] || ctx12.c.col2_value}</span>` : ""}
          ${ctx12.c.col3_value ? `<span class="badge-info">${ctx12.col3Map[ctx12.c.col3_value] || ctx12.c.col3_value}</span>` : ""}
          ${ctx12.c.periodicita && ctx12.c.col2_value !== "privato" ? `<span class="badge-per">${ctx12.c.periodicita === "mensile" ? "📅 Mensile" : ctx12.c.periodicita === "annuale" ? "📅 Annuale" : "📆 Trimestrale"}</span>` : ""}
        </div>
        <div class="cpc-meta-row">
          ${ctx12.c.codice_fiscale ? `<span class="cpc-meta-chip">CF: <strong>${ctx12.c.codice_fiscale}</strong></span>` : ""}
          ${ctx12.c.partita_iva ? `<span class="cpc-meta-chip">P.IVA: <strong>${ctx12.c.partita_iva}</strong></span>` : ""}
          ${ctx12.c.email ? `<span class="cpc-meta-chip">📧 ${ctx12.c.email}</span>` : ""}
          ${ctx12.c.telefono ? `<span class="cpc-meta-chip">📞 ${ctx12.c.telefono}</span>` : ""}
        </div>
      </div>
      <div class="cpc-stats">
        <div class="cpc-stat-item"><div class="cpc-stat-num">${ctx12.totale}</div><div class="cpc-stat-lbl">Totale</div></div>
        <div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--green)">${ctx12.comp}</div><div class="cpc-stat-lbl">Comp.</div></div>
        <div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--red)">${ctx12.daF}</div><div class="cpc-stat-lbl">Da fare</div></div>
        <div class="cpc-stat-item"><div class="cpc-stat-num" style="color:var(--yellow)">${ctx12.inC}</div><div class="cpc-stat-lbl">In corso</div></div>
        <div class="cpc-stat-item">
          <div class="cpc-stat-num" style="color:${ctx12.pgColor}">${ctx12.perc}%</div>
          <div class="cpc-stat-lbl">Progresso</div>
          <div class="mini-bar" style="margin-top:5px;width:55px"><div class="mini-fill" style="width:${ctx12.perc}%;background:${ctx12.pgColor}"></div></div>
        </div>
      </div>
    </div>
    <div class="cpc-actions no-print">
      <button class="btn btn-sm btn-cyan" onclick="openCopia()">📋 Copia</button>
      ${renderBtnAddAdp(ctx12.c.id)}
      <button class="btn btn-sm btn-purple" onclick="openPaginaBiancaPerCliente(${ctx12.c.id}, '${escAttr(ctx12.c.nome)}')" title="Appunti per questo cliente">📄 Appunti</button>
      <button class="btn btn-sm" onclick="editCliente(${ctx12.c.id})" title="Modifica dati cliente" style="border:1px solid var(--accent);color:var(--accent);background:transparent">✏️ Modifica cliente</button>
      <button class="btn btn-sm" onclick="attivaModalitaSelezione('scad')" title="Seleziona periodi per eliminarli" style="border:1px solid var(--red,#dc2626);color:var(--red,#dc2626);background:transparent">☑ Seleziona periodi</button>
      <button class="btn btn-print btn-sm" style="margin-left:auto" onclick="window.print()">🖨️ Stampa</button>
    </div>
    ${renderClienteDatiRiferimento(ctx12.c)}
  </div>
  ${adempimentiButtons}`;

  // Raggruppa per adempimento
  const grouped = {};
  ctx12.dataFiltrata.forEach((r) => {
    storeRow(r);
    const key = r.id_adempimento;
    if (!grouped[key])
      grouped[key] = {
        nome: r.adempimento_nome,
        codice: r.adempimento_codice,
        scadenza_tipo: r.scadenza_tipo,
        is_contabilita: r.is_contabilita,
        has_rate: r.has_rate,
        is_checkbox: r.is_checkbox,
        rows: [],
      };
    grouped[key].rows.push(r);
  });

  ctx12.gruppiOrdinati = Object.values(grouped).sort((a, b) =>
    a.nome.localeCompare(b.nome, "it", { sensitivity: "base" }),
  );

  ctx12.content = "";
}
