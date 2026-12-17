

function getClientiConDettagliRamoCorpo(ctx22) {
  if (!ctx22.ft) {
    // Fallback legacy: usa i singoli valori stringa (compatibilità vecchio formato)
    if (ctx22.filtri.tipologia && ctx22.filtri.tipologia.trim()) {
      const tipoList = ctx22.filtri.tipologia
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (tipoList.length === 1) {
        ctx22.sql += ` AND t.codice = ?`;
        ctx22.params.push(tipoList[0]);
      } else if (tipoList.length > 1) {
        const placeholders = tipoList.map(() => "?").join(",");
        ctx22.sql += ` AND t.codice IN (${placeholders})`;
        ctx22.params.push(...tipoList);
      }
    }
    if (ctx22.filtri.col2 && ctx22.filtri.col2.trim()) {
      const col2List = ctx22.filtri.col2
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (col2List.length === 1) {
        ctx22.sql += ` AND cfg.col2_value = ?`;
        ctx22.params.push(col2List[0]);
      } else if (col2List.length > 1) {
        const placeholders = col2List.map(() => "?").join(",");
        ctx22.sql += ` AND cfg.col2_value IN (${placeholders})`;
        ctx22.params.push(...col2List);
      }
    }
    if (ctx22.filtri.col3 && ctx22.filtri.col3.trim()) {
      const col3List = ctx22.filtri.col3
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (col3List.length === 1) {
        ctx22.sql += ` AND cfg.col3_value = ?`;
        ctx22.params.push(col3List[0]);
      } else if (col3List.length > 1) {
        const placeholders = col3List.map(() => "?").join(",");
        ctx22.sql += ` AND cfg.col3_value IN (${placeholders})`;
        ctx22.params.push(...col3List);
      }
    }
    if (ctx22.filtri.periodicita && ctx22.filtri.periodicita.trim()) {
      const perList = ctx22.filtri.periodicita
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (perList.length === 1) {
        ctx22.sql += ` AND cfg.periodicita = ?`;
        ctx22.params.push(perList[0]);
      } else if (perList.length > 1) {
        const placeholders = perList.map(() => "?").join(",");
        ctx22.sql += ` AND cfg.periodicita IN (${placeholders})`;
        ctx22.params.push(...perList);
      }
    }
  }
}

module.exports = { getClientiConDettagliRamoCorpo };
