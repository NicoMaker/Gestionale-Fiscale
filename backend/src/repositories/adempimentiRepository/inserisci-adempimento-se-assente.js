const { runQuery, queryAll, queryOne } = require("../../config/database");

function inserisciAdempimentoSeAssente(id_cliente, adp, anno) {
  let inseriti = 0;
  const esistenti = queryAll(
    `
    SELECT id, mese, trimestre, semestre FROM adempimenti_cliente 
    WHERE id_cliente = ? AND id_adempimento = ? AND anno = ?`,
    [id_cliente, adp.id, anno],
  );

  if (adp.is_text_only) {
    const esiste = esistenti.find(
      (e) => e.mese === null && e.trimestre === null && e.semestre === null,
    );
    if (!esiste) {
      runQuery(
        `
        INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, stato, note) 
        VALUES (?,?,?,?,?)`,
        [id_cliente, adp.id, anno, "text_only", ""],
      );
      inseriti++;
    }
  } else if (adp.scadenza_tipo === "trimestrale") {
    for (let t = 1; t <= 4; t++) {
      const esiste = esistenti.find((e) => e.trimestre === t);
      if (!esiste) {
        runQuery(
          `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, trimestre, stato) VALUES (?,?,?,?,?)`,
          [id_cliente, adp.id, anno, t, "da_fare"],
        );
        inseriti++;
      }
    }
  } else if (adp.scadenza_tipo === "semestrale") {
    for (let s = 1; s <= 2; s++) {
      const esiste = esistenti.find((e) => e.semestre === s);
      if (!esiste) {
        runQuery(
          `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, semestre, stato) VALUES (?,?,?,?,?)`,
          [id_cliente, adp.id, anno, s, "da_fare"],
        );
        inseriti++;
      }
    }
  } else if (adp.scadenza_tipo === "mensile") {
    for (let m = 1; m <= 12; m++) {
      const esiste = esistenti.find((e) => e.mese === m);
      if (!esiste) {
        runQuery(
          `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, mese, stato) VALUES (?,?,?,?,?)`,
          [id_cliente, adp.id, anno, m, "da_fare"],
        );
        inseriti++;
      }
    }
  } else {
    const esiste = esistenti.find(
      (e) => e.mese === null && e.trimestre === null && e.semestre === null,
    );
    if (!esiste) {
      runQuery(
        `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, stato) VALUES (?,?,?,?)`,
        [id_cliente, adp.id, anno, "da_fare"],
      );
      inseriti++;
    }
  }
  return inseriti;
}

module.exports = { inserisciAdempimentoSeAssente };
