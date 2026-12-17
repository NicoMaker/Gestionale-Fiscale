// ═══════════════════════════════════════════════════════════════
// cestino.js — Modulo backend gestione cestino
// ═══════════════════════════════════════════════════════════════

const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const { ripristinaItemParte1 } = require("./giorni-retention");
const { ripristinaItemParte2 } = require("./ripristina-item-parte2");

function ripristinaItemParte3(ctx20) {
  // Rimuovi dal cestino dopo il ripristino riuscito
  runQuery(`DELETE FROM cestino WHERE id = ?`, [ctx20.id]);
  return { v: ctx20.item };
}

// ── Ripristino singolo ─────────────────────────────────────────
// Ripristina un elemento dal cestino nella tabella di origine.
// Restituisce l'item ripristinato (con dati_json già parsato).
function ripristinaItem(id) {
  const ctx20 = { id: id };
  ripristinaItemParte1(ctx20);
  ripristinaItemParte2(ctx20);
  const esito9 = ripristinaItemParte3(ctx20);
  if (esito9 && "v" in esito9) return esito9.v;
}

module.exports = { ripristinaItemParte3, ripristinaItem };
