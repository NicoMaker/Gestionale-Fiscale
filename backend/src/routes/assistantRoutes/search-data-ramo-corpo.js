const { queryAll, queryOne } = require("../../config/database");
const { SEARCH_PAGE_SIZE } = require("./router");

function searchDataRamoCorpo(ctx28) {
  if (ctx28.entity === "tipologie") {
    ctx28.label = "Tipologie clienti";
    ctx28.rows = queryAll(
      `SELECT id, codice, nome, descrizione, colore FROM tipologie_cliente WHERE (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice LIKE ? ESCAPE '\\' OR descrizione LIKE ? ESCAPE '\\') ORDER BY nome LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "configurazioni") {
    ctx28.label = `Configurazioni annuali — ${ctx28.selectedYear}`;
    ctx28.rows = queryAll(
      `SELECT cc.id, c.nome AS cliente, cc.anno, t.nome AS tipologia, st.nome AS sottotipologia, cc.col2_value, cc.col3_value, cc.periodicita
       FROM clienti_config_annuale cc
       JOIN clienti c ON c.id = cc.id_cliente
       LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia
       LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
       WHERE (? = 0 OR c.attivo = 1)
         AND (? = 0 OR cc.anno = ?)
         AND (? = 0 OR c.nome LIKE ? ESCAPE '\\' OR t.nome LIKE ? ESCAPE '\\' OR st.nome LIKE ? ESCAPE '\\' OR cc.col2_value LIKE ? ESCAPE '\\' OR cc.col3_value LIKE ? ESCAPE '\\' OR cc.periodicita LIKE ? ESCAPE '\\')
       ORDER BY c.nome, cc.anno DESC LIMIT ? OFFSET ?`,
      [
        ctx28.activeOnly === false ? 0 : 1,
        ctx28.year ? 1 : 0,
        ctx28.selectedYear,
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "sottotipologie") {
    ctx28.label = "Sottotipologie clienti";
    ctx28.rows = queryAll(
      `SELECT st.id, st.codice, st.nome, st.is_separator, st.ordine, t.nome AS tipologia
       FROM sottotipologie st
       JOIN tipologie_cliente t ON t.id = st.id_tipologia
       WHERE (? = 0 OR st.nome LIKE ? ESCAPE '\\' OR st.codice LIKE ? ESCAPE '\\' OR t.nome LIKE ? ESCAPE '\\')
       ORDER BY t.nome, st.ordine, st.nome LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "cestino") {
    ctx28.label = "Elementi nel cestino";
    ctx28.rows = queryAll(
      `SELECT id, tabella, record_id, dati_json, data_eliminazione FROM cestino
       WHERE (? = 0 OR tabella LIKE ? ESCAPE '\\' OR CAST(record_id AS TEXT) LIKE ? ESCAPE '\\' OR dati_json LIKE ? ESCAPE '\\')
       ORDER BY data_eliminazione DESC LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    ).map((row) => {
      let data = {};
      try {
        data = JSON.parse(row.dati_json || "{}");
      } catch {}
      const itemLabel =
        data.nome ||
        data.titolo ||
        data.codice ||
        (data.id_cliente && data.id_adempimento
          ? `Cliente #${data.id_cliente} · adempimento #${data.id_adempimento}${data.anno ? ` · ${data.anno}` : ""}`
          : `Record #${row.record_id}`);
      return {
        id: row.id,
        tabella: row.tabella,
        record_id: row.record_id,
        elemento: itemLabel,
        data_eliminazione: row.data_eliminazione,
      };
    });
  }
}

module.exports = { searchDataRamoCorpo };
