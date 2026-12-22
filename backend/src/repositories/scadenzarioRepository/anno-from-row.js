const { runQuery, queryAll, queryOne } = require("../../config/database");

function _annoFromRow(anno) {
  return anno || new Date().getFullYear();
}

function getScadenzarioConDettagliCliente(id_cliente, anno, filtri = {}) {
  let sql = `
    SELECT
      ac.*,
      a.codice as adempimento_codice,
      a.nome as adempimento_nome,
      a.scadenza_tipo,
      a.is_contabilita,
      a.has_rate,
      a.rate_labels,
      a.is_checkbox,
      a.anno_validita,
      c.id as cliente_id,
      c.nome as cliente_nome,
      c.codice_fiscale as cliente_cf,
      c.partita_iva as cliente_piva,
      c.email as cliente_email,
      c.telefono as cliente_tel,
      COALESCE(cfg.id_tipologia, cfg_last.id_tipologia) as cliente_id_tipologia,
      COALESCE(t.codice, t_last.codice)   as cliente_tipologia_codice,
      COALESCE(t.colore, t_last.colore)   as cliente_tipologia_colore,
      COALESCE(s.codice, s_last.codice)   as cliente_sottotipologia_codice,
      COALESCE(s.nome,   s_last.nome)     as cliente_sottotipologia_nome,
      COALESCE(cfg.periodicita,   cfg_last.periodicita)   as cliente_periodicita,
      COALESCE(cfg.col2_value,    cfg_last.col2_value)    as cliente_col2,
      COALESCE(cfg.col3_value,    cfg_last.col3_value)    as cliente_col3
    FROM adempimenti_cliente ac
    JOIN adempimenti a ON ac.id_adempimento = a.id
    JOIN clienti c ON ac.id_cliente = c.id
    LEFT JOIN clienti_config_annuale cfg
      ON cfg.id_cliente = c.id AND cfg.anno = ?
    LEFT JOIN clienti_config_annuale cfg_last
      ON cfg_last.id = (
        SELECT id FROM clienti_config_annuale
        WHERE id_cliente = c.id AND anno <= ?
        ORDER BY anno DESC LIMIT 1
      )
    LEFT JOIN tipologie_cliente t      ON t.id      = cfg.id_tipologia
    LEFT JOIN sottotipologie   s      ON s.id      = cfg.id_sottotipologia
    LEFT JOIN tipologie_cliente t_last ON t_last.id = cfg_last.id_tipologia
    LEFT JOIN sottotipologie   s_last ON s_last.id  = cfg_last.id_sottotipologia
    WHERE ac.id_cliente = ? AND ac.anno = ?
      AND (a.anno_validita IS NULL OR a.anno_validita = ?)
  `;
  const params = [anno, anno, id_cliente, anno, anno];

  if (filtri.stato && filtri.stato !== "tutti") {
    sql += ` AND ac.stato = ?`;
    params.push(filtri.stato);
  }
  if (filtri.search?.trim()) {
    const s = `%${filtri.search.trim()}%`;
    sql += ` AND (a.nome LIKE ? OR a.codice LIKE ?)`;
    params.push(s, s);
  }

  sql += ` ORDER BY ac.data_scadenza DESC NULLS LAST, a.nome COLLATE NOCASE, c.nome COLLATE NOCASE, ac.mese, ac.trimestre, ac.semestre`;
  return queryAll(sql, params);
}

module.exports = { _annoFromRow, getScadenzarioConDettagliCliente };
