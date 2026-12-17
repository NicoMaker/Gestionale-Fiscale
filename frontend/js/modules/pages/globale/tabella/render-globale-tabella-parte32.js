function renderGlobaleTabellaParte32(ctx9, ctx8, gIdx) {
  for (let cFilIdx = 0; cFilIdx < ctx9.clientiFiltrati.length; cFilIdx++) {
    const client = ctx9.clientiFiltrati[cFilIdx];
    const tipColor =
      client.tipologia_colore || getTipologiaColor(client.tipologia_codice);
    const avatar = getAvatar(client.nome);
    let compC = 0,
      inCC = 0,
      daFC = 0,
      naC = 0;
    for (let perIdx = 0; perIdx < client.periodi.length; perIdx++) {
      const statoPer = client.periodi[perIdx].stato;
      if (statoPer === "completato") compC++;
      else if (statoPer === "in_corso") inCC++;
      else if (statoPer === "da_fare") daFC++;
      else if (statoPer === "n_a") naC++;
    }
    const totC = client.periodi.length;
    const pC = totC > 0 ? Math.round((compC / totC) * 100) : 0;
    const pgColor =
      pC === 100 ? "var(--green)" : pC > 50 ? "var(--yellow)" : "var(--red)";

    let situazioneBadges = "";
    if (compC > 0)
      situazioneBadges +=
        '<span style="font-size:10px;color:var(--green);background:color-mix(in srgb, var(--green) 7%, transparent);border:1px solid color-mix(in srgb, var(--green) 20%, transparent);border-radius:10px;padding:1px 6px">✅ ' +
        compC +
        "</span>";
    if (inCC > 0)
      situazioneBadges +=
        '<span style="font-size:10px;color:var(--yellow);background:color-mix(in srgb, var(--yellow) 7%, transparent);border:1px solid color-mix(in srgb, var(--yellow) 20%, transparent);border-radius:10px;padding:1px 6px">🔄 ' +
        inCC +
        "</span>";
    if (daFC > 0)
      situazioneBadges +=
        '<span style="font-size:10px;color:var(--red);background:color-mix(in srgb, var(--red) 7%, transparent);border:1px solid color-mix(in srgb, var(--red) 20%, transparent);border-radius:10px;padding:1px 6px">' +
        daFC +
        "</span>";
    if (naC > 0)
      situazioneBadges +=
        '<span style="font-size:10px;color:var(--t3);background:var(--s3);border:1px solid var(--b0);border-radius:10px;padding:1px 6px">➖ ' +
        naC +
        "</span>";

    const classBadgesHtml = _renderGlobaleClienteClassBadges(client);
    const sottotipoLabel = client.sottotipologia_nome || "";

    // Mappa periodo-chiave → pill HTML, per posizionare ogni pillola
    // nella colonna corretta della riga di questo cliente.
    const pillByCol = {};
    for (let mpIdx = 0; mpIdx < client.periodi.length; mpIdx++) {
      const mpR = client.periodi[mpIdx];
      pillByCol[getPeriodoShort(mpR)] = renderPeriodoPill(mpR);
    }

    let rigaCelleHtml = "";
    for (let cc = 0; cc < ctx9.colsGrp.length; cc++) {
      const pillCell = pillByCol[ctx9.colsGrp[cc]];
      rigaCelleHtml += '<td class="gxlv-td">' + (pillCell || "") + "</td>";
    }

    const bandFillGrp = cFilIdx % 2 === 1 ? " gxlv-band" : "";

    ctx9.clientiHtml +=
      '<tr class="gxlv-tr' +
      bandFillGrp +
      '">' +
      '<td class="gxlv-td-cliente">' +
      '<div class="glob-cliente-header" style="border:none;padding:0;background:none">' +
      '<div class="gcr-avatar" style="border-color:' +
      tipColor +
      ";color:" +
      tipColor +
      ";background:" +
      tipColor +
      '15">' +
      avatar +
      "</div>" +
      '<div style="flex:1;min-width:0">' +
      '<div class="gcr-nome">' +
      escAttr(client.nome) +
      "</div>" +
      '<div class="gcr-cf">' +
      (client.cf || client.piva || "-") +
      "</div>" +
      (sottotipoLabel
        ? '<div style="font-size:10px;color:var(--t3);margin-top:2px">🏷️ ' +
          sottotipoLabel +
          "</div>"
        : "") +
      '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px">' +
      classBadgesHtml +
      "</div>" +
      (situazioneBadges
        ? '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' +
          situazioneBadges +
          "</div>"
        : "") +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:6px">' +
      '<div class="mini-bar" style="width:56px"><div class="mini-fill" style="width:' +
      pC +
      "%;background:" +
      pgColor +
      '"></div></div>' +
      '<span style="font-size:11px;font-family:var(--mono);color:' +
      pgColor +
      ';min-width:36px;text-align:right">' +
      compC +
      "/" +
      totC +
      "</span>" +
      '<button class="btn btn-xs" onclick="event.stopPropagation();editCliente(' +
      client.id +
      ')" title="Modifica dati cliente" style="font-size:11px;padding:2px 6px;border:1px solid var(--accent,#2563eb);color:var(--accent,#2563eb);background:transparent;border-radius:5px;cursor:pointer;white-space:nowrap;margin-left:auto">✏️</button>' +
      '<button class="btn btn-xs" onclick="event.stopPropagation();attivaModalitaSelezioneGlobale(' +
      client.id +
      ')" title="Seleziona periodi di questo cliente per eliminarli" style="font-size:11px;padding:2px 6px;border:1px solid var(--red,#dc2626);color:var(--red,#dc2626);background:transparent;border-radius:5px;cursor:pointer;white-space:nowrap">☑</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</td>" +
      rigaCelleHtml +
      "</tr>";
  }
}
