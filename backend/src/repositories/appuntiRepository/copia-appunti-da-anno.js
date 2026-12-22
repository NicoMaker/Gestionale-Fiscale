const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");

function copiaAppuntiDaAnno(anno_da, anno_a, id_cliente = null) {
  let sql = `
    SELECT * FROM appunti
    WHERE strftime('%Y', data_scadenza) = ?
  `;
  const params = [String(anno_da)];

  if (id_cliente) {
    sql += ` AND id_cliente = ?`;
    params.push(id_cliente);
  }

  const appunti = queryAll(sql, params);
  let copiati = 0;

  appunti.forEach((ap) => {
    let nuovaScadenza = null;
    if (ap.data_scadenza) {
      const date = new Date(ap.data_scadenza);
      date.setFullYear(anno_a);
      nuovaScadenza = date.toISOString().split("T")[0];
    }

    runQuery(
      `
      INSERT INTO appunti (titolo, contenuto, id_cliente, data_scadenza, priorita, completato)
      VALUES (?,?,?,?,?,?)
    `,
      [ap.titolo, ap.contenuto, ap.id_cliente, nuovaScadenza, ap.priorita, 0],
    );
    copiati++;
  });

  return copiati;
}

module.exports = { copiaAppuntiDaAnno };
