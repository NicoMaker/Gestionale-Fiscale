// ═══════════════════════════════════════════════════════════════
// cestino.js — Modulo backend gestione cestino
// ═══════════════════════════════════════════════════════════════

const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const { ripristinaItemCorpo } = require("./ripristina-item-corpo");

function ripristinaItemParte2(ctx20) {
  switch (ctx20.item.tabella) {
    case "clienti": {
      // Verifica che non esista già un cliente con lo stesso ID
      const esistente = queryOne(`SELECT id FROM clienti WHERE id = ?`, [
        ctx20.item.record_id,
      ]);
      if (esistente) throw new Error("Esiste già un cliente con questo ID");
      runQuery(
        `INSERT INTO clienti (id, nome, codice_fiscale, partita_iva, email, tipologia,
          col2, col3, col4, attivo, note, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          ctx20.item.record_id,
          ctx20.dati.nome || "",
          ctx20.dati.codice_fiscale || null,
          ctx20.dati.partita_iva || null,
          ctx20.dati.email || null,
          ctx20.dati.tipologia || null,
          ctx20.dati.col2 || null,
          ctx20.dati.col3 || null,
          ctx20.dati.col4 || null,
          ctx20.dati.attivo !== undefined ? ctx20.dati.attivo : 1,
          ctx20.dati.note || null,
          ctx20.dati.created_at || new Date().toISOString(),
          new Date().toISOString(),
        ],
      );
      break;
    }

    case "adempimenti": {
      const esistente = queryOne(`SELECT id FROM adempimenti WHERE id = ?`, [
        ctx20.item.record_id,
      ]);
      if (esistente) throw new Error("Esiste già un adempimento con questo ID");
      runQuery(
        `INSERT INTO adempimenti (id, nome, codice, descrizione, scadenza_tipo,
          periodicita, attivo, created_at)
         VALUES (?,?,?,?,?,?,?,?)`,
        [
          ctx20.item.record_id,
          ctx20.dati.nome || "",
          ctx20.dati.codice || null,
          ctx20.dati.descrizione || null,
          ctx20.dati.scadenza_tipo || null,
          ctx20.dati.periodicita || null,
          ctx20.dati.attivo !== undefined ? ctx20.dati.attivo : 1,
          ctx20.dati.created_at || new Date().toISOString(),
        ],
      );
      break;
    }

    case "adempimenti_cliente": {
      const esito10 = ripristinaItemCorpo(ctx20);
      if (esito10 && esito10.b) break;
    }

    case "appunti": {
      runQuery(
        `INSERT OR REPLACE INTO appunti
          (id, id_cliente, titolo, contenuto, data_scadenza, completato, anno, created_at)
         VALUES (?,?,?,?,?,?,?,?)`,
        [
          ctx20.item.record_id,
          ctx20.dati.id_cliente || null,
          ctx20.dati.titolo || "",
          ctx20.dati.contenuto || "",
          ctx20.dati.data_scadenza || null,
          ctx20.dati.completato || 0,
          ctx20.dati.anno || new Date().getFullYear(),
          ctx20.dati.created_at || new Date().toISOString(),
        ],
      );
      break;
    }

    case "pagina_bianca": {
      runQuery(
        `INSERT OR REPLACE INTO pagina_bianca
          (id, tipo, id_cliente, titolo, contenuto, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?)`,
        [
          ctx20.item.record_id,
          ctx20.dati.tipo || "studio",
          ctx20.dati.id_cliente || null,
          ctx20.dati.titolo || "",
          ctx20.dati.contenuto || "",
          ctx20.dati.created_at || new Date().toISOString(),
          new Date().toISOString(),
        ],
      );
      break;
    }

    default:
      throw new Error(
        `Tabella non supportata per il ripristino: ${ctx20.item.tabella}`,
      );
  }
}

module.exports = { ripristinaItemParte2 };
