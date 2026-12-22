const { runQuery, queryAll, queryOne } = require("../../config/database");
const { inserisciAdempimentoForzato } = require("./genera-tutti-clienti-anno");

function rigeneraTuttiClientiAnno(anno, adempimentiSelezionati = null) {
  const clienti = queryAll(`SELECT id FROM clienti WHERE attivo = 1`);
  let adempimenti;

  if (adempimentiSelezionati && adempimentiSelezionati.length > 0) {
    const placeholders = adempimentiSelezionati.map(() => "?").join(",");
    adempimenti = queryAll(
      `SELECT * FROM adempimenti WHERE attivo = 1 AND id IN (${placeholders})
       AND (anno_validita IS NULL OR anno_validita = ?)`,
      [...adempimentiSelezionati, anno],
    );
  } else {
    adempimenti = queryAll(
      `SELECT * FROM adempimenti WHERE attivo = 1
       AND (anno_validita IS NULL OR anno_validita = ?)`,
      [anno],
    );
  }

  let tot = 0;
  clienti.forEach((c) => {
    adempimenti.forEach((a) => {
      tot += inserisciAdempimentoForzato(c.id, a, anno);
    });
  });
  return tot;
}

function copiaScadenzarioCliente(id_cliente, anno_da, anno_a) {
  const righe = queryAll(
    `SELECT * FROM adempimenti_cliente WHERE id_cliente = ? AND anno = ?`,
    [id_cliente, anno_da],
  );
  let tot = 0;
  righe.forEach((r) => {
    // ⭐ Non copiare adempimenti vincolati a un anno specifico diverso da anno_a
    const adp = queryOne(`SELECT anno_validita FROM adempimenti WHERE id = ?`, [
      r.id_adempimento,
    ]);
    if (
      adp &&
      adp.anno_validita !== null &&
      adp.anno_validita !== undefined &&
      String(adp.anno_validita) !== String(anno_a)
    ) {
      return; // skip: era valido solo per anno_da
    }

    const ex = queryOne(
      `SELECT id FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? AND COALESCE(mese,0) = COALESCE(?,0) AND COALESCE(trimestre,0) = COALESCE(?,0) AND COALESCE(semestre,0) = COALESCE(?,0)`,
      [id_cliente, r.id_adempimento, anno_a, r.mese, r.trimestre, r.semestre],
    );
    if (!ex) {
      try {
        runQuery(
          `INSERT INTO adempimenti_cliente (id_cliente, id_adempimento, anno, mese, trimestre, semestre, stato, data_scadenza, data_completamento, note, importo, importo_saldo, importo_acconto1, importo_acconto2, importo_iva, importo_contabilita, cont_completata, iva_completata)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [
            r.id_cliente,
            r.id_adempimento,
            anno_a,
            r.mese,
            r.trimestre,
            r.semestre,
            "da_fare", // ⭐ stato sempre "da fare"
            r.data_scadenza, // ⭐ data di scadenza mantenuta
            r.data_completamento, // ⭐ data di completamento mantenuta
            null, // ⭐ note NON copiate
            null, // ⭐ importo NON copiato
            null, // ⭐ importo_saldo NON copiato
            null, // ⭐ importo_acconto1 NON copiato
            null, // ⭐ importo_acconto2 NON copiato
            null, // ⭐ importo_iva NON copiato
            null, // ⭐ importo_contabilita NON copiato
            0, // ⭐ cont_completata NON copiata
            0, // ⭐ iva_completata NON copiata
          ],
        );
        tot++;
      } catch (e) {}
    }
  });
  return tot;
}

function copiaTuttiClienti(anno_da, anno_a) {
  let tot = 0;
  queryAll(`SELECT id FROM clienti WHERE attivo = 1`).forEach((c) => {
    tot += copiaScadenzarioCliente(c.id, anno_da, anno_a);
  });
  return tot;
}

module.exports = {
  rigeneraTuttiClientiAnno,
  copiaScadenzarioCliente,
  copiaTuttiClienti,
};
