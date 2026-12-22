function _getCol2DisplayMap() {
  const cfg = _globCfg();
  const map = {};
  const percorsi = cfg.percorsi || {};
  const keys = Object.keys(percorsi);
  for (let k = 0; k < keys.length; k++) {
    const arr = percorsi[keys[k]];
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (!p.col2Label) continue;
      const db =
        p.col2Label === "Ditta Individuale"
          ? "ditta"
          : p.col2Label.toLowerCase();
      const short =
        p.col2Label === "Ditta Individuale"
          ? "Ditta Ind."
          : p.col2Label === "Professionista"
            ? "Prof."
            : p.col2Label;
      map[db] = short;
    }
  }
  return map;
}

function _getCol3DisplayMap() {
  const cfg = _globCfg();
  const map = {};
  const percorsi = cfg.percorsi || {};
  const keys = Object.keys(percorsi);
  for (let k = 0; k < keys.length; k++) {
    const arr = percorsi[keys[k]];
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (!p.col3Label) continue;
      const db = p.col3Label.toLowerCase();
      const short =
        p.col3Label.indexOf("Ordin") === 0
          ? "Ord."
          : p.col3Label.indexOf("Sempl") === 0
            ? "Sempl."
            : p.col3Label === "Forfettario"
              ? "Forf."
              : p.col3Label;
      map[db] = short;
    }
  }
  return map;
}

function _renderGlobaleClienteClassBadges(c) {
  const cfg = _globCfg();
  const col2Map = _getCol2DisplayMap();
  const col3Map = _getCol3DisplayMap();
  const tipColor = c.tipologia_colore || getTipologiaColor(c.tipologia_codice);
  const perAll = (cfg.periodicitaIva || []).concat(
    cfg.periodicitaAnnuale || [],
  );
  let badges =
    '<span class="badge b-' +
    (c.tipologia_codice || "").toLowerCase() +
    '" style="font-size:11px" title="' +
    ((TIPOLOGIE_INFO[c.tipologia_codice] || {}).desc || "") +
    '">' +
    (c.tipologia_codice || "-") +
    "</span>";
  if (c.col2)
    badges +=
      '<span class="badge-info" style="font-size:10px">' +
      (col2Map[c.col2] || c.col2) +
      "</span>";
  if (c.col3)
    badges +=
      '<span class="badge-info" style="font-size:10px">' +
      (col3Map[c.col3] || c.col3) +
      "</span>";
  if (c.periodicita && c.col2 !== "privato") {
    let perObj = null;
    for (let i = 0; i < perAll.length; i++) {
      if (perAll[i].value === c.periodicita) {
        perObj = perAll[i];
        break;
      }
    }
    badges +=
      '<span class="badge-per" style="font-size:10px">' +
      (perObj ? perObj.label : c.periodicita) +
      "</span>";
  }
  return badges;
}

function escapeHtmlForSelect(str) {
  if (!str) return str;
  return str.replace(/[&<>]/g, function (m) {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    return m;
  });
}
