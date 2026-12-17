const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const { getConfigClientePerAnno } = require("./get-config-cliente-per-anno");

function copiaConfigClienteAnno(id_cliente, anno_da, anno_a) {
  const configDa = queryOne(
    `SELECT * FROM clienti_config_annuale WHERE id_cliente = ? AND anno = ?`,
    [id_cliente, anno_da],
  );

  if (!configDa) {
    throw new Error(`Nessuna configurazione trovata per l'anno ${anno_da}`);
  }

  const esiste = queryOne(
    `SELECT id FROM clienti_config_annuale WHERE id_cliente = ? AND anno = ?`,
    [id_cliente, anno_a],
  );

  if (esiste) {
    runQuery(
      `UPDATE clienti_config_annuale SET 
        id_tipologia = ?, id_sottotipologia = ?,
        col2_value = ?, col3_value = ?, periodicita = ?
      WHERE id_cliente = ? AND anno = ?`,
      [
        configDa.id_tipologia,
        configDa.id_sottotipologia,
        configDa.col2_value,
        configDa.col3_value,
        configDa.periodicita,
        id_cliente,
        anno_a,
      ],
    );
  } else {
    runQuery(
      `INSERT INTO clienti_config_annuale 
        (id_cliente, anno, id_tipologia, id_sottotipologia, col2_value, col3_value, periodicita) 
       VALUES (?,?,?,?,?,?,?)`,
      [
        id_cliente,
        anno_a,
        configDa.id_tipologia,
        configDa.id_sottotipologia,
        configDa.col2_value,
        configDa.col3_value,
        configDa.periodicita,
      ],
    );
  }

  return getConfigClientePerAnno(id_cliente, anno_a);
}

module.exports = { copiaConfigClienteAnno };
