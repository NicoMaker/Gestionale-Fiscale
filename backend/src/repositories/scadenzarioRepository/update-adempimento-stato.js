const { runQuery, queryAll, queryOne } = require("../../config/database");
const {
  inserisciAdempimentoSeAssente,
  inserisciAdempimentoSeAssenteConDettagli,
} = require("../adempimentiRepository");
const { spostaInCestino } = require("../cestinoRepository");

function updateAdempimentoStato(data) {
  runQuery(
    `UPDATE adempimenti_cliente SET
      stato = ?, data_scadenza = ?, data_completamento = ?, note = ?,
      importo = ?, importo_saldo = ?, importo_acconto1 = ?, importo_acconto2 = ?,
      importo_iva = ?, importo_contabilita = ?, cont_completata = ?, iva_completata = ?
    WHERE id = ?`,
    [
      data.stato,
      data.data_scadenza || null,
      data.data_completamento || null,
      data.note || null,
      data.importo || null,
      data.importo_saldo || null,
      data.importo_acconto1 || null,
      data.importo_acconto2 || null,
      data.importo_iva || null,
      data.importo_contabilita || null,
      data.cont_completata ? 1 : 0,
      data.iva_completata ? 1 : 0,
      data.id,
    ],
  );
  return queryOne(
    `SELECT id_cliente, anno FROM adempimenti_cliente WHERE id = ?`,
    [data.id],
  );
}

function deleteAdempimentoCliente(id) {
  const row = queryOne(
    `SELECT ac.*, a.nome as adempimento_nome, a.codice as adempimento_codice,
            c.nome as cliente_nome
     FROM adempimenti_cliente ac
     JOIN adempimenti a ON ac.id_adempimento = a.id
     JOIN clienti c ON ac.id_cliente = c.id
     WHERE ac.id = ?`,
    [id],
  );
  if (row) {
    spostaInCestino({
      tabella: "adempimenti_cliente",
      record_id: id,
      dati_json: row,
    });
  }
  runQuery(`DELETE FROM adempimenti_cliente WHERE id = ?`, [id]);
  return row ? { id_cliente: row.id_cliente, anno: row.anno } : null;
}

function addAdempimentoCliente(data) {
  const adp = queryOne(`SELECT * FROM adempimenti WHERE id = ?`, [
    data.id_adempimento,
  ]);
  if (!adp) throw new Error("Adempimento non trovato");
  return inserisciAdempimentoSeAssente(data.id_cliente, adp, data.anno);
}

module.exports = {
  updateAdempimentoStato,
  deleteAdempimentoCliente,
  addAdempimentoCliente,
};
