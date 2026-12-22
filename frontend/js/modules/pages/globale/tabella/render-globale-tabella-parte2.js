function renderGlobaleTabellaParte2(ctx8) {
  if (ctx8.selectedClienteIds.length && state.clienti) {
    const clientiTrovati = state.clienti.filter(function (c) {
      return ctx8.selectedClienteIds.indexOf(parseInt(c.id)) !== -1;
    });
    if (clientiTrovati.length) {
      const clienteSelLabel =
        clientiTrovati.length === 1
          ? escAttr(clientiTrovati[0].nome)
          : clientiTrovati.length +
            " clienti selezionati (" +
            clientiTrovati
              .map(function (c) {
                return escAttr(c.nome);
              })
              .join(", ") +
            ")";
      ctx8.clienteSelBadge =
        '<div style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;margin-left:10px;padding:5px 12px;background:color-mix(in srgb, var(--accent) 9%, transparent);border:1px solid color-mix(in srgb, var(--accent) 27%, transparent);border-radius:20px;font-size:12px;color:var(--accent);max-width:520px">' +
        "<span>👤 Cliente" +
        (clientiTrovati.length > 1 ? "i" : "") +
        ":</span>" +
        '<strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
        clienteSelLabel +
        "</strong>" +
        '<button onclick="state.globaleSelectedClienti=[];resetGlobaleClienteSel();applyGlobaleFiltri()" style="background:none;border:none;color:var(--accent);cursor:pointer;font-size:13px;padding:0 2px;line-height:1" title="Rimuovi filtro cliente">✕</button>' +
        "</div>";
    }
  }

  // ⬇️ RIMOSSO searchBadge

  ctx8.navAdpHtml = "";
  if (ctx8.adpFiltroAttivi.length > 0) {
    ctx8.navAdpHtml =
      '<div class="glob-nav-adp" style="margin-top:14px;text-align:center;display:flex;flex-wrap:wrap;gap:6px;justify-content:center">' +
      ctx8.adpFiltroAttivi
        .map(function (nome) {
          return (
            '<span style="display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:13px;color:var(--accent);background:var(--accent-d);padding:4px 12px;border-radius:20px">' +
            nome +
            "<button onclick=\"_globToggleAdpFiltro('" +
            nome.replace(/'/g, "\\'") +
            '\')" style="background:none;border:none;color:var(--accent);cursor:pointer;font-size:13px;padding:0;line-height:1" title="Rimuovi questo filtro">✕</button>' +
            "</span>"
          );
        })
        .join("") +
      "</div>";
  }

  ctx8.tipFiltroHtml = "";
  if (typeof renderTipologieFiltroPanel === "function") {
    ctx8.tipFiltroHtml =
      '<div class="glob-tip-filtro-wrap" style="margin-bottom:14px">' +
      '<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--s2);border:1px solid var(--b0);border-radius:var(--r-sm);cursor:pointer;" onclick="toggleGlobTipFiltroPanel(event)">' +
      '<span style="font-size:12px;font-weight:700;color:var(--t2);text-transform:uppercase;letter-spacing:.06em">🏷️ Filtro Tipologie Clienti</span>' +
      '<span id="glob-tip-filtro-count" style="display:' +
      (ctx8.showTipBadge ? "inline-flex" : "none") +
      ";align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;background:" +
      (ctx8.isNone ? "var(--red)" : "var(--accent)") +
      ';color:#fff;border-radius:10px;font-size:11px;font-weight:700">' +
      ctx8.tipFiltroCountDisplay +
      "</span>" +
      (ctx8.tipFiltroIsNone
        ? '<span style="font-size:11px;color:var(--red);font-weight:700">⚠️ Nessuno selezionato</span>'
        : "") +
      '<div id="glob-tip-filtro-toggle-btn" style="margin-left:auto" onclick="event.stopPropagation()">' +
      (_globTipFiltroPanelOpen
        ? '<button class="btn btn-xs btn-secondary" onclick="event.stopPropagation(); closeGlobTipFiltroPanel(event)">✕ Chiudi</button>'
        : '<button class="btn btn-xs btn-secondary" onclick="event.stopPropagation(); toggleGlobTipFiltroPanel(event)">▼ Espandi</button>') +
      "</div>" +
      "</div>" +
      '<div id="glob-tip-filtro-container" style="display:' +
      (_globTipFiltroPanelOpen ? "block" : "none") +
      ';margin-top:8px" onclick="event.stopPropagation()">' +
      renderTipologieFiltroPanel() +
      "</div>" +
      "</div>";
  }

  // NOTA: headerCard viene costruito più avanti (dopo il ciclo di raggruppamento
  // e filtro), così i numeri Totale/Comp./Da fare/In corso/Progresso riflettono
  // esattamente ciò che è filtrato/visibile in tabella, non i totali grezzi
  // restituiti dal server prima dei filtri locali (tipologia, stato cliente).

  // RAGGRUPPA PER ADEMPIMENTO E CLIENTE
  ctx8.grouped = {};
  for (let idxData = 0; idxData < ctx8.data.length; idxData++) {
    const rowData = ctx8.data[idxData];
    storeRow(rowData);
    const adpKey = rowData.adempimento_nome;
    if (!ctx8.grouped[adpKey]) {
      ctx8.grouped[adpKey] = {
        nome: rowData.adempimento_nome,
        codice: rowData.adempimento_codice,
        clienti: {},
      };
    }
    const group = ctx8.grouped[adpKey];
    const cliKey = rowData.cliente_id;
    if (!group.clienti[cliKey]) {
      group.clienti[cliKey] = {
        id: rowData.cliente_id,
        nome: rowData.cliente_nome,
        cf: rowData.cliente_cf,
        piva: rowData.cliente_piva,
        tipologia_codice: rowData.cliente_tipologia_codice,
        tipologia_colore: rowData.cliente_tipologia_colore,
        sottotipologia_nome: rowData.cliente_sottotipologia_nome,
        periodicita: rowData.cliente_periodicita,
        col2: rowData.cliente_col2,
        col3: rowData.cliente_col3,
        periodi: [],
      };
    }
    group.clienti[cliKey].periodi.push(rowData);
  }

  ctx8.gruppi = [];
}

function renderGlobaleTabellaParte3(ctx8) {
  for (const key in ctx8.grouped) {
    if (ctx8.grouped.hasOwnProperty(key)) ctx8.gruppi.push(ctx8.grouped[key]);
  }
  ctx8.gruppi.sort(function (a, b) {
    return a.nome.localeCompare(b.nome, "it", { sensitivity: "base" });
  });

  // ── Totali "visibili": calcolati SOLO sui clienti/periodi che superano
  // tutti i filtri (cliente selezionato, stato cliente, tipologia) — così
  // il riquadro Totale/Comp./Da fare/In corso/Progresso in alto rispecchia
  // esattamente quello che si vede in tabella, invece dei totali grezzi.
  ctx8.visTotale = 0;
  ctx8.visComp = 0;
  ctx8.visDaF = 0;
  ctx8.visInC = 0;
  ctx8.visClientiSet = {};
  ctx8.visAdpSet = {};

  ctx8.content = "";
}
