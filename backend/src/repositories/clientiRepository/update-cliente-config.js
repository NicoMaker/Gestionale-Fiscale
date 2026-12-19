const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const { spostaInCestino } = require("../cestinoRepository");
const { saveConfigCliente, checkNomeExists } = require("./save-config-cliente");

function updateClienteConfig(data) {
  console.log("📝 updateClienteConfig chiamato con:", {
    id: data.id,
    anno: data.anno,
    id_tipologia: data.id_tipologia,
    col2_value: data.col2_value,
    col3_value: data.col3_value,
    periodicita: data.periodicita,
  });

  if (!data.id || data.id <= 0) {
    console.error("❌ ID cliente non valido in updateClienteConfig:", data.id);
    throw new Error("ID cliente non valido");
  }

  saveConfigCliente({
    id_cliente: data.id,
    anno: data.anno,
    id_tipologia: data.id_tipologia,
    id_sottotipologia: data.id_sottotipologia,
    col2_value: data.col2_value,
    col3_value: data.col3_value,
    periodicita: data.periodicita,
  });
}

function updateClienteAnagrafica(data) {
  const nomeEsistente = checkNomeExists(data.nome, data.id);
  if (nomeEsistente) {
    throw new Error(
      `NOME_DUPLICATO: Esiste già un cliente con nome "${data.nome}"`,
    );
  }

  runQuery(
    `UPDATE clienti SET 
      nome = ?, codice_fiscale = ?, partita_iva = ?, email = ?, telefono = ?,
      indirizzo = ?, citta = ?, cap = ?, provincia = ?, pec = ?, sdi = ?,
      iban = ?, note = ?, referente = ?, contabilita = ?, updated_at = datetime('now')
    WHERE id = ?`,
    [
      data.nome,
      data.codice_fiscale || null,
      data.partita_iva || null,
      data.email || null,
      data.telefono || null,
      data.indirizzo || null,
      data.citta || null,
      data.cap || null,
      data.provincia || null,
      data.pec || null,
      data.sdi || null,
      data.iban || null,
      data.note || null,
      data.referente || null,
      data.contabilita || 0,
      data.id,
    ],
  );
}

function deleteCliente(id) {
  const count = queryOne(
    `SELECT COUNT(*) as cnt FROM adempimenti_cliente WHERE id_cliente = ?`,
    [id],
  );
  if (count.cnt > 0) {
    throw new Error(
      `Impossibile eliminare il cliente: ha ${count.cnt} adempimenti associati.`,
    );
  }
  // Salva nel cestino prima di disattivare
  const cliente = queryOne(`SELECT * FROM clienti WHERE id = ?`, [id]);
  if (cliente) {
    spostaInCestino({ tabella: "clienti", record_id: id, dati_json: cliente });
  }
  runQuery(`UPDATE clienti SET attivo = 0 WHERE id = ?`, [id]);
}

function canDeleteCliente(id) {
  const count = queryOne(
    `SELECT COUNT(*) as cnt FROM adempimenti_cliente WHERE id_cliente = ?`,
    [id],
  );
  return { canDelete: count.cnt === 0, adempimentiCount: count.cnt };
}

module.exports = {
  updateClienteConfig,
  updateClienteAnagrafica,
  deleteCliente,
  canDeleteCliente,
};
