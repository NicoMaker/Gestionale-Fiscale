const { runQuery, queryAll, queryOne } = require("../../config/database");
const {
  inserisciAdempimentoSeAssente,
  inserisciAdempimentoSeAssenteConDettagli,
} = require("../adempimentiRepository");

function generaTuttiClientiAnno(anno, adempimentiSelezionati = null) {
  const clienti = queryAll(`SELECT id, nome FROM clienti WHERE attivo = 1`);
  let adempimenti;

  if (adempimentiSelezionati && adempimentiSelezionati.length > 0) {
    const placeholders = adempimentiSelezionati.map(() => "?").join(",");
    // ⭐ Filtra anche qui per anno_validita
    adempimenti = queryAll(
      `SELECT * FROM adempimenti WHERE attivo = 1 AND id IN (${placeholders})
       AND (anno_validita IS NULL OR anno_validita = ?)`,
      [...adempimentiSelezionati, anno],
    );
  } else {
    // ⭐ Filtra per anno_validita
    adempimenti = queryAll(
      `SELECT * FROM adempimenti WHERE attivo = 1
       AND (anno_validita IS NULL OR anno_validita = ?)`,
      [anno],
    );
  }

  let totaleInseriti = 0;
  let totaleMantenuti = 0;
  const dettagliCompleti = [];

  clienti.forEach((c) => {
    adempimenti.forEach((a) => {
      const risultato = inserisciAdempimentoSeAssenteConDettagli(c.id, a, anno);
      totaleInseriti += risultato.inseriti;
      totaleMantenuti += risultato.mantenuti;

      if (risultato.dettagli.length > 0) {
        dettagliCompleti.push({
          cliente: c.nome,
          cliente_id: c.id,
          adempimento: a.nome,
          adempimento_id: a.id,
          dettagli: risultato.dettagli,
        });
      }
    });
  });

  return {
    inseriti: totaleInseriti,
    mantenuti: totaleMantenuti,
    dettagli: dettagliCompleti,
    riepilogo: `Generati ${totaleInseriti} nuovi adempimenti, mantenuti ${totaleMantenuti} adempimenti esistenti`,
  };
}

function inserisciAdempimentoForzato(id_cliente, adp, anno) {
  let inseriti = 0;

  if (adp.scadenza_tipo === "trimestrale") {
    runQuery(
      `DELETE FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ?`,
      [id_cliente, adp.id, anno],
    );
    for (let t = 1; t <= 4; t++) {
      runQuery(
        `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, trimestre, stato) VALUES (?,?,?,?,?)`,
        [id_cliente, adp.id, anno, t, "da_fare"],
      );
      inseriti++;
    }
  } else if (adp.scadenza_tipo === "semestrale") {
    runQuery(
      `DELETE FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ?`,
      [id_cliente, adp.id, anno],
    );
    for (let s = 1; s <= 2; s++) {
      runQuery(
        `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, semestre, stato) VALUES (?,?,?,?,?)`,
        [id_cliente, adp.id, anno, s, "da_fare"],
      );
      inseriti++;
    }
  } else if (adp.scadenza_tipo === "mensile") {
    runQuery(
      `DELETE FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ?`,
      [id_cliente, adp.id, anno],
    );
    for (let m = 1; m <= 12; m++) {
      runQuery(
        `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, mese, stato) VALUES (?,?,?,?,?)`,
        [id_cliente, adp.id, anno, m, "da_fare"],
      );
      inseriti++;
    }
  } else {
    runQuery(
      `DELETE FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? AND mese IS NULL AND trimestre IS NULL AND semestre IS NULL`,
      [id_cliente, adp.id, anno],
    );
    runQuery(
      `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, stato) VALUES (?,?,?,?)`,
      [id_cliente, adp.id, anno, "da_fare"],
    );
    inseriti++;
  }
  return inseriti;
}

module.exports = { generaTuttiClientiAnno, inserisciAdempimentoForzato };
