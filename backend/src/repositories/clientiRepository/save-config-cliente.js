const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");

function saveConfigCliente(data) {
  console.log("📝 saveConfigCliente chiamato con:", data);

  if (!data.id_cliente || data.id_cliente <= 0) {
    console.error("❌ id_cliente non valido:", data.id_cliente);
    throw new Error("ID cliente non valido");
  }

  const anno = parseInt(data.anno);
  if (isNaN(anno)) {
    console.error("❌ Anno non valido:", data.anno);
    throw new Error("Anno non valido");
  }

  const exists = queryOne(
    `SELECT id FROM clienti_config_annuale WHERE id_cliente = ? AND anno = ?`,
    [data.id_cliente, anno],
  );

  if (exists) {
    console.log("📝 Aggiornamento config esistente per anno", anno);
    runQuery(
      `UPDATE clienti_config_annuale SET 
        id_tipologia = ?, id_sottotipologia = ?,
        col2_value = ?, col3_value = ?, periodicita = ?
      WHERE id_cliente = ? AND anno = ?`,
      [
        data.id_tipologia,
        data.id_sottotipologia || null,
        data.col2_value || null,
        data.col3_value || null,
        data.periodicita || null,
        data.id_cliente,
        anno,
      ],
    );
  } else {
    console.log("📝 Creazione nuova config per anno", anno);
    runQuery(
      `INSERT INTO clienti_config_annuale 
        (id_cliente, anno, id_tipologia, id_sottotipologia, col2_value, col3_value, periodicita) 
       VALUES (?,?,?,?,?,?,?)`,
      [
        data.id_cliente,
        anno,
        data.id_tipologia,
        data.id_sottotipologia || null,
        data.col2_value || null,
        data.col3_value || null,
        data.periodicita || null,
      ],
    );
  }

  const verificato = queryOne(
    `SELECT * FROM clienti_config_annuale WHERE id_cliente = ? AND anno = ?`,
    [data.id_cliente, anno],
  );
  console.log("✅ Verifica salvataggio:", verificato);
}

function checkNomeExists(nome, excludeId = null) {
  const nomeNorm = (nome || "").trim().toLowerCase();
  let sql = `SELECT id, nome FROM clienti WHERE LOWER(TRIM(nome)) = ? AND attivo = 1`;
  const params = [nomeNorm];

  if (excludeId) {
    sql += ` AND id != ?`;
    params.push(excludeId);
  }

  return queryOne(sql, params);
}

function getClienteInattivoByNome(nome) {
  const nomeNorm = (nome || "").trim().toLowerCase();
  return queryOne(
    `SELECT id, nome
     FROM clienti
     WHERE LOWER(TRIM(nome)) = ? AND attivo = 0
     ORDER BY id DESC
     LIMIT 1`,
    [nomeNorm],
  );
}

function getClienteAttivoByNome(nome) {
  const nomeNorm = (nome || "").trim().toLowerCase();
  return queryOne(
    `SELECT id, nome
     FROM clienti
     WHERE LOWER(TRIM(nome)) = ? AND attivo = 1
     ORDER BY id DESC
     LIMIT 1`,
    [nomeNorm],
  );
}

module.exports = {
  saveConfigCliente,
  checkNomeExists,
  getClienteInattivoByNome,
  getClienteAttivoByNome,
};
