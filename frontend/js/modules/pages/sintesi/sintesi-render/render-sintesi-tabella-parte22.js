function renderSintesiTabellaParte22(ctx16, ctx15) {
  for (let i = 0; i < ctx15.clientiVisibili.length; i++) {
    const c = ctx15.clientiVisibili[i];
    const tipColor =
      c.tipologia_colore ||
      (typeof getTipologiaColor === "function"
        ? getTipologiaColor(c.tipologia_codice)
        : "#888");
    let cellsHtml = "";

    for (let j = 0; j < ctx15.columns.length; j++) {
      const a = ctx15.columns[j];
      const key = c.id + "|" + a.id;
      const st = ctx15.statiClienti[c.id][a.id] || { kind: "na", label: "N/A" };
      const isActive = state.sintesiActiveCellKey === key;

      // Se ci sono filtri attivi, nascondi le celle che NON corrispondono
      const isHidden =
        ctx15.statoFiltriAttivi.length > 0 &&
        ctx15.statoFiltriAttivi.indexOf(st.kind) === -1;

      const periodi = ctx15.lookup[key] || [];
      const sortedP = periodi.slice().sort(function (a, b) {
        if (a.mese != null && b.mese != null) return a.mese - b.mese;
        if (a.trimestre != null && b.trimestre != null)
          return a.trimestre - b.trimestre;
        if (a.semestre != null && b.semestre != null)
          return a.semestre - b.semestre;
        return 0;
      });

      let doneCount = 0;
      const pillsHtml = sortedP
        .map(function (p) {
          const pStato = p.stato || "da_fare";
          if (pStato === "completato") doneCount++;
          const pInfo = _SINT_STATO_INFO[pStato] || _SINT_STATO_INFO.da_fare;
          const pShort =
            typeof getPeriodoShort === "function" ? getPeriodoShort(p) : "-";
          const bgColor =
            pStato === "completato"
              ? "var(--green)"
              : pStato === "in_corso"
                ? "var(--yellow)"
                : pStato === "n_a"
                  ? "var(--t3)"
                  : "var(--red)";
          return (
            '<span style="display:inline-flex;align-items:center;gap:2px;padding:2px 5px;border-radius:4px;font-size:10px;font-weight:700;background:' +
            bgColor +
            "22;border:1px solid " +
            bgColor +
            "55;color:" +
            bgColor +
            ';line-height:1.2">' +
            pInfo.icon +
            " " +
            escAttr(pShort) +
            "</span>"
          );
        })
        .join("");

      let cellContent;
      if (periodi.length > 0) {
        cellContent =
          '<div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center">' +
          pillsHtml +
          "</div>" +
          '<div style="font-size:10px;color:var(--t3);margin-top:3px;font-weight:700">' +
          doneCount +
          "/" +
          periodi.length +
          "</div>";
      } else {
        cellContent =
          st.kind === "na"
            ? '<span style="font-size:11px">N/A</span>'
            : "<span>—</span>";
      }

      let cellClass = "sint-cell sint-cell-" + st.kind;
      if (isActive) cellClass += " active";
      if (isHidden) cellClass += " sint-cell-hidden";

      cellsHtml +=
        '<td class="sint-td"><button type="button" class="' +
        cellClass +
        '" data-key="' +
        key +
        '" onclick="sintesiToggleDettaglio(\'' +
        key +
        "'," +
        c.id +
        "," +
        a.id +
        ')"' +
        ' title="' +
        escAttr(c.nome + " · " + a.nome + " — " + st.label) +
        (isHidden ? " (nascosto dal filtro)" : "") +
        '">' +
        cellContent +
        "</button></td>";
    }

    ctx16.rowsHtml +=
      '<tr><td class="sint-td-cliente" style="border-left:3px solid ' +
      tipColor +
      '"><div class="sint-cliente-nome">' +
      escAttr(c.nome) +
      '</div><div class="sint-cliente-sub">' +
      (c.codice_fiscale || c.partita_iva || "-") +
      (c.tipologia_codice
        ? ' · <span style="color:' +
          tipColor +
          '">' +
          c.tipologia_codice +
          "</span>"
        : "") +
      "</div></td>" +
      cellsHtml +
      "</tr>";
  }
}

function renderSintesiTabellaParte32(ctx16, ctx15) {
  ctx15.bodyHtml =
    '<div class="sint-table-wrap"><table class="sint-table">' +
    '<thead><tr><th class="sint-th-corner">Cliente</th>' +
    ctx16.theadCols +
    "</tr></thead><tbody>" +
    ctx16.rowsHtml +
    "</tbody></table></div>";
}
