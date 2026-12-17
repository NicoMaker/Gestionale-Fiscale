function renderSintesiTabellaFunzioni1(ctx15) {
  ctx15._sintStatBoxHtml = function _sintStatBoxHtml(
    kind,
    count,
    color,
    iconaLabel,
  ) {
    const active = _sintesiStatoFiltri[kind] || false;
    return (
      '<button type="button" class="gpc-stat-btn' +
      (active ? " active" : "") +
      '" onclick="toggleSintesiStatoFiltro(\'' +
      kind +
      '\')" title="Filtra: mostra solo clienti con almeno un adempimento ' +
      escAttr(iconaLabel.toLowerCase()) +
      '" style="cursor:pointer;">' +
      '<div style="font-family:var(--mono);font-weight:800;color:' +
      color +
      ';font-size:16px">' +
      count +
      "</div>" +
      '<div style="font-size:10.5px;color:var(--t3)">' +
      iconaLabel +
      "</div>" +
      "</button>"
    );
  };

  ctx15._sintLegendItemHtml = function _sintLegendItemHtml(kind, label) {
    const active = _sintesiStatoFiltri[kind] || false;
    return (
      '<button type="button" class="sint-legend-item' +
      (active ? " active" : "") +
      '" onclick="toggleSintesiStatoFiltro(\'' +
      kind +
      '\')" title="Filtra: mostra solo clienti con almeno un adempimento ' +
      escAttr(label.toLowerCase()) +
      '" style="cursor:pointer;">' +
      '<span class="sint-legend-dot ' +
      kind +
      '"></span>' +
      label +
      "</button>"
    );
  };
}
