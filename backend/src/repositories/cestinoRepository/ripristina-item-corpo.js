// ═══════════════════════════════════════════════════════════════
// cestino.js — Modulo backend gestione cestino
// ═══════════════════════════════════════════════════════════════

const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");

function ripristinaItemCorpo(ctx20) {
  // Verifica che il cliente e l'adempimento di riferimento esistano ancora
  const cliente = queryOne(`SELECT id FROM clienti WHERE id = ?`, [
    ctx20.dati.id_cliente,
  ]);
  if (!cliente)
    throw new Error(
      `Cliente #${ctx20.dati.id_cliente} non trovato — ripristina prima il cliente`,
    );
  const adp = queryOne(`SELECT id FROM adempimenti WHERE id = ?`, [
    ctx20.dati.id_adempimento,
  ]);
  if (!adp)
    throw new Error(
      `Adempimento #${ctx20.dati.id_adempimento} non trovato — ripristina prima l'adempimento`,
    );

  runQuery(
    `INSERT OR REPLACE INTO adempimenti_cliente
          (id, id_cliente, id_adempimento, anno, mese, trimestre, semestre,
           stato, importo, note, data_scadenza, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      ctx20.item.record_id,
      ctx20.dati.id_cliente,
      ctx20.dati.id_adempimento,
      ctx20.dati.anno,
      ctx20.dati.mese || null,
      ctx20.dati.trimestre || null,
      ctx20.dati.semestre || null,
      ctx20.dati.stato || "da_fare",
      ctx20.dati.importo || null,
      ctx20.dati.note || null,
      ctx20.dati.data_scadenza || null,
      new Date().toISOString(),
    ],
  );
  return { b: 1 };
}

module.exports = { ripristinaItemCorpo };
