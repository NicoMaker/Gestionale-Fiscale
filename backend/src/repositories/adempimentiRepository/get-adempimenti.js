const { runQuery, queryAll, queryOne } = require("../../config/database");
const { spostaInCestino } = require("../cestinoRepository");

function getAdempimenti() {
  return queryAll(`SELECT * FROM adempimenti WHERE attivo = 1 ORDER BY nome`);
}

function getAdempimentiCliente(id_cliente, anno) {
  return queryAll(
    `
    SELECT DISTINCT 
      a.id, a.codice, a.nome, a.descrizione, a.scadenza_tipo,
      a.is_contabilita, a.has_rate, a.is_checkbox, a.is_text_only, a.rate_labels, a.anno_validita
    FROM adempimenti a
    INNER JOIN adempimenti_cliente ac ON a.id = ac.id_adempimento
    WHERE ac.id_cliente = ? AND ac.anno = ? AND a.attivo = 1
    ORDER BY a.nome
  `,
    [id_cliente, anno],
  );
}

function createAdempimento(data) {
  const esistente = queryOne(
    `SELECT id FROM adempimenti WHERE codice = ? AND attivo = 1`,
    [data.codice],
  );
  if (esistente) {
    throw new Error(`Codice adempimento "${data.codice}" già esistente`);
  }

  const rl = data.rate_labels ? JSON.stringify(data.rate_labels) : null;
  const annoValidita = data.anno_validita ? parseInt(data.anno_validita) : null;

  runQuery(
    `
    INSERT INTO adempimenti (codice, nome, descrizione, scadenza_tipo, 
      is_contabilita, has_rate, is_checkbox, is_text_only, rate_labels, anno_validita) 
    VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [
      data.codice,
      data.nome,
      data.descrizione || null,
      data.scadenza_tipo,
      data.is_contabilita || 0,
      data.has_rate || 0,
      data.is_checkbox || 0,
      data.is_text_only || 0,
      rl,
      annoValidita,
    ],
  );
  return queryOne(`SELECT last_insert_rowid() as id`).id;
}

function updateAdempimento(data) {
  const rl = data.rate_labels ? JSON.stringify(data.rate_labels) : null;
  const annoValidita = data.anno_validita ? parseInt(data.anno_validita) : null;

  runQuery(
    `
    UPDATE adempimenti SET 
      codice = ?, nome = ?, descrizione = ?, scadenza_tipo = ?, 
      is_contabilita = ?, has_rate = ?, is_checkbox = ?, is_text_only = ?, rate_labels = ?, anno_validita = ?
    WHERE id = ?`,
    [
      data.codice,
      data.nome,
      data.descrizione || null,
      data.scadenza_tipo,
      data.is_contabilita || 0,
      data.has_rate || 0,
      data.is_checkbox || 0,
      data.is_text_only || 0,
      rl,
      annoValidita,
      data.id,
    ],
  );
}

function deleteAdempimento(id) {
  const count = queryOne(
    `SELECT COUNT(*) as cnt FROM adempimenti_cliente WHERE id_adempimento = ?`,
    [id],
  );
  if (count.cnt > 0) {
    throw new Error(
      `Impossibile eliminare l'adempimento: è assegnato a ${count.cnt} clienti.`,
    );
  }
  const adp = queryOne(`SELECT * FROM adempimenti WHERE id = ?`, [id]);
  if (adp) {
    spostaInCestino({ tabella: "adempimenti", record_id: id, dati_json: adp });
  }
  runQuery(`UPDATE adempimenti SET attivo = 0 WHERE id = ?`, [id]);
}

function canDeleteAdempimento(id) {
  const count = queryOne(
    `SELECT COUNT(*) as cnt FROM adempimenti_cliente WHERE id_adempimento = ?`,
    [id],
  );
  return { canDelete: count.cnt === 0, clientiCount: count.cnt };
}

module.exports = {
  getAdempimenti,
  getAdempimentiCliente,
  createAdempimento,
  updateAdempimento,
  deleteAdempimento,
  canDeleteAdempimento,
};
