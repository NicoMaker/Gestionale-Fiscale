const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const {
  getConfigCorrente,
  getClientiConDettagliParte1,
} = require("./get-config-cliente-per-anno");
const {
  getClientiConDettagliParte2,
} = require("./get-clienti-con-dettagli-parte2");

function getClientiConDettagliParte3(ctx22) {
  if (ctx22.filtri.search?.trim()) {
    const s = `%${ctx22.filtri.search.trim()}%`;
    ctx22.sql += ` AND (c.nome LIKE ? OR c.codice_fiscale LIKE ? OR c.partita_iva LIKE ? OR c.email LIKE ? OR c.telefono LIKE ?)`;
    ctx22.params.push(s, s, s, s, s);
  }

  ctx22.sql += ` ORDER BY c.nome`;
  const results = queryAll(ctx22.sql, ctx22.params);

  // Per i clienti senza config per l'anno richiesto, eredita la più recente
  // MA solo se non stiamo filtrando per tipologia (altrimenti il fallback
  // potrebbe portare clienti che non soddisfano il filtro)
  const hasTipologiaFiltro =
    (ctx22.ft &&
      !ctx22.ft.nessuno &&
      ctx22.ft.tipologie &&
      ctx22.ft.tipologie.length > 0) ||
    (ctx22.filtri.tipologia && ctx22.filtri.tipologia.trim());

  for (const c of results) {
    if (!c.id_tipologia) {
      const lastConfig = getConfigCorrente(c.id, ctx22.anno);
      if (lastConfig) {
        c.id_tipologia = lastConfig.id_tipologia;
        c.tipologia_codice = lastConfig.tipologia_codice;
        c.tipologia_nome = lastConfig.tipologia_nome;
        c.tipologia_colore = lastConfig.tipologia_colore;
        c.id_sottotipologia = lastConfig.id_sottotipologia;
        c.sottotipologia_codice = lastConfig.sottotipologia_codice;
        c.sottotipologia_nome = lastConfig.sottotipologia_nome;
        c.col2_value = lastConfig.col2_value;
        c.col3_value = lastConfig.col3_value;
        c.periodicita = lastConfig.periodicita;
        c.config_anno = lastConfig.anno;
      }
    }
  }

  return { v: results };
}

function getClientiConDettagli(filtri = {}, anno = new Date().getFullYear()) {
  const ctx22 = { filtri: filtri, anno: anno };
  const esito11 = getClientiConDettagliParte1(ctx22);
  if (esito11 && "v" in esito11) return esito11.v;
  getClientiConDettagliParte2(ctx22);
  const esito12 = getClientiConDettagliParte3(ctx22);
  if (esito12 && "v" in esito12) return esito12.v;
}

function getClienteConDettagli(id, anno = new Date().getFullYear()) {
  const sql = `
    SELECT 
      c.id, c.nome, c.codice_fiscale, c.partita_iva, c.email, c.telefono,
      c.indirizzo, c.citta, c.cap, c.provincia, c.pec, c.sdi, c.iban,
      c.note, c.referente, c.attivo, c.contabilita, c.created_at, c.updated_at,
      cfg.anno as config_anno,
      cfg.id_tipologia, cfg.id_sottotipologia,
      cfg.col2_value, cfg.col3_value, cfg.periodicita,
      t.codice as tipologia_codice, t.nome as tipologia_nome, t.colore as tipologia_colore,
      s.codice as sottotipologia_codice, s.nome as sottotipologia_nome
    FROM clienti c 
    LEFT JOIN clienti_config_annuale cfg ON c.id = cfg.id_cliente AND cfg.anno = ?
    LEFT JOIN tipologie_cliente t ON cfg.id_tipologia = t.id
    LEFT JOIN sottotipologie s ON cfg.id_sottotipologia = s.id
    WHERE c.id = ? AND c.attivo = 1
  `;
  let result = queryOne(sql, [anno, id]);

  if (!result || !result.id_tipologia) {
    const lastConfig = getConfigCorrente(id, anno);
    if (lastConfig) {
      result = { ...result, ...lastConfig };
    }
  }

  return result;
}

function getConfigStoricoCliente(id_cliente) {
  return queryAll(
    `
    SELECT 
      cfg.*,
      t.codice as tipologia_codice, t.nome as tipologia_nome, t.colore as tipologia_colore,
      s.codice as sottotipologia_codice, s.nome as sottotipologia_nome
    FROM clienti_config_annuale cfg
    LEFT JOIN tipologie_cliente t ON cfg.id_tipologia = t.id
    LEFT JOIN sottotipologie s ON cfg.id_sottotipologia = s.id
    WHERE cfg.id_cliente = ?
    ORDER BY cfg.anno DESC
  `,
    [id_cliente],
  );
}

module.exports = {
  getClientiConDettagliParte3,
  getClientiConDettagli,
  getClienteConDettagli,
  getConfigStoricoCliente,
};
