const { runQuery, queryAll, queryOne } = require("../../config/database");
const { spostaInCestino } = require("../cestinoRepository");
const {
  inserisciAdempimentoSeAssenteConDettagli,
} = require("./inserisci-adempimento-se-assente-con-dettagli");

function applicaAdempimentiAClienti(adempimenti_ids, clienti_ids, anno) {
  let totaleInseriti = 0,
    totaleSkipped = 0;
  for (const adpId of adempimenti_ids) {
    const adp = queryOne(
      `SELECT * FROM adempimenti WHERE id = ? AND attivo = 1`,
      [adpId],
    );
    if (!adp) continue;
    // Coerenza con scadenziario/stats: non applicare un adempimento vincolato
    // a un anno diverso da quello richiesto.
    if (
      adp.anno_validita !== null &&
      adp.anno_validita !== undefined &&
      String(adp.anno_validita) !== String(anno)
    ) {
      totaleSkipped += clienti_ids.length;
      continue;
    }
    for (const clienteId of clienti_ids) {
      const risultato = inserisciAdempimentoSeAssenteConDettagli(
        clienteId,
        adp,
        anno,
      );
      totaleInseriti += risultato.inseriti;
      totaleSkipped += risultato.mantenuti;
    }
  }
  return {
    inseriti: totaleInseriti,
    skipped: totaleSkipped,
    clienti: clienti_ids.length,
    adempimenti: adempimenti_ids.length,
  };
}

function eliminaAdempimentiDaClienti(adempimenti_ids, clienti_ids, anno) {
  let eliminati = 0,
    nonTrovati = 0;
  for (const adpId of adempimenti_ids) {
    for (const clienteId of clienti_ids) {
      const esistenti = queryAll(
        `SELECT ac.*, a.nome as adempimento_nome, a.codice as adempimento_codice,
                c.nome as cliente_nome
         FROM adempimenti_cliente ac
         JOIN adempimenti a ON ac.id_adempimento = a.id
         JOIN clienti c ON ac.id_cliente = c.id
         WHERE ac.id_adempimento = ? AND ac.id_cliente = ? AND ac.anno = ?`,
        [adpId, clienteId, anno],
      );
      if (esistenti.length === 0) {
        nonTrovati++;
        continue;
      }
      esistenti.forEach((r) =>
        spostaInCestino({
          tabella: "adempimenti_cliente",
          record_id: r.id,
          dati_json: r,
        }),
      );
      runQuery(
        `DELETE FROM adempimenti_cliente WHERE id_adempimento = ? AND id_cliente = ? AND anno = ?`,
        [adpId, clienteId, anno],
      );
      eliminati += esistenti.length;
    }
  }
  return { eliminati, nonTrovati };
}

function eliminaAdempimentiClienteBulk(ids_righe) {
  let eliminati = 0;
  for (const id of ids_righe) {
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
      runQuery(`DELETE FROM adempimenti_cliente WHERE id = ?`, [id]);
      eliminati++;
    }
  }
  return { eliminati };
}

module.exports = {
  applicaAdempimentiAClienti,
  eliminaAdempimentiDaClienti,
  eliminaAdempimentiClienteBulk,
};
