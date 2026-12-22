function _renderSintesiDettaglioParte1(ctx13) {
  ctx13.panel = document.getElementById("sint-dettaglio");
  if (!ctx13.panel) return { v: undefined };

  ctx13.cliente = (state.clienti || []).find(function (c) {
    return c.id === ctx13.clienteId;
  });
  ctx13.adp = (state.adempimenti || []).find(function (a) {
    return a.id === ctx13.adempimentoId;
  });
  let periodi = (state.sintesiData || []).filter(function (r) {
    return (
      r.cliente_id === ctx13.clienteId &&
      r.id_adempimento === ctx13.adempimentoId
    );
  });
  periodi = _sintesiOrdinaPeriodi(periodi);

  // Popola lo store globale _rowStore (definito in adempimenti-pill.js)
  // così openAdpById(id) può recuperare il record completo.
  if (typeof storeRow === "function") {
    periodi.forEach(function (p) {
      storeRow(p);
    });
  }

  ctx13.gridHtml = "";
  let doneN = 0;
  const totN = periodi.length;
  if (periodi.length) {
    const chips = periodi
      .map(function (p, idx) {
        const stato = p.stato || "da_fare";
        if (stato === "completato") doneN++;
        const info = _SINT_STATO_INFO[stato] || _SINT_STATO_INFO.da_fare;
        const shortLabel =
          typeof getPeriodoShort === "function" ? getPeriodoShort(p) : "-";
        const fullLabel =
          typeof getPeriodoLabel === "function" ? getPeriodoLabel(p) : "-";
        const tooltip =
          fullLabel +
          " — " +
          info.label +
          (p.data_scadenza
            ? " · Scad. " + formattaDataItaliana(p.data_scadenza)
            : "") +
          (p.data_completamento
            ? " · Completato " + formattaDataItaliana(p.data_completamento)
            : "");
        return (
          '<button type="button" class="sint-dett-chip sint-dett-chip-' +
          stato +
          '" data-pidx="' +
          idx +
          '" onclick="_sintesiDettScrollTo(' +
          idx +
          ')" title="' +
          escAttr(tooltip) +
          '"><span class="sint-dett-chip-ico">' +
          info.icon +
          '</span><span class="sint-dett-chip-lbl">' +
          escAttr(shortLabel) +
          "</span></button>"
        );
      })
      .join("");
    ctx13.gridHtml =
      '<div class="sint-dett-grid-wrap">' +
      '<div class="sint-dett-grid-label">📅 Vista rapida — ' +
      totN +
      (totN === 1 ? " periodo" : " periodi") +
      " · " +
      doneN +
      "/" +
      totN +
      " completati</div>" +
      '<div class="sint-dett-grid">' +
      chips +
      "</div>" +
      "</div>";
  }

  ctx13.rowsHtml = "";
  if (!periodi.length) {
    ctx13.rowsHtml =
      '<tr><td colspan="5" style="text-align:center;color:var(--t3);padding:16px">➖ Adempimento non applicato / non generato per questo cliente nell\'anno ' +
      state.anno +
      "</td></tr>";
  } else {
    periodi.forEach(function (p, idx) {
      const stato = p.stato || "da_fare";
      const info = _SINT_STATO_INFO[stato] || _SINT_STATO_INFO.da_fare;
      const periodoLabel =
        typeof getPeriodoLabel === "function" ? getPeriodoLabel(p) : "-";
      ctx13.rowsHtml +=
        '<tr data-pidx="' +
        idx +
        '" data-pid="' +
        p.id +
        '"><td>' +
        escAttr(periodoLabel) +
        '</td><td><span style="color:' +
        info.color +
        ';font-weight:700">' +
        info.icon +
        " " +
        info.label +
        "</span></td><td>" +
        (p.data_scadenza ? formattaDataItaliana(p.data_scadenza) : "—") +
        "</td><td>" +
        (p.data_completamento
          ? formattaDataItaliana(p.data_completamento)
          : "—") +
        '</td><td style="text-align:center;white-space:nowrap">' +
        '<button class="btn btn-xs btn-secondary sint-dett-edit-btn" ' +
        'onclick="event.stopPropagation(); sintesiEditPeriodo(' +
        p.id +
        ')" ' +
        'title="Modifica questo periodo" ' +
        'style="padding:2px 8px;font-size:12px">✏️</button>' +
        "</td></tr>";
    });
  }
}
