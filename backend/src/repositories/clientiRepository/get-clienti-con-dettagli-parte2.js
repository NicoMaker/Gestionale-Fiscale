const {
  getClientiConDettagliRamoCorpo,
} = require("./get-clienti-con-dettagli-ramo-corpo");

function getClientiConDettagliParte2(ctx22) {
  if (
    ctx22.ft &&
    !ctx22.ft.nessuno &&
    ctx22.ft.combinazioni &&
    ctx22.ft.combinazioni.length > 0
  ) {
    // ── FIX BUG "deseleziono un chip e sparisce tutto" ──────────────
    // Prima si costruivano 4 liste indipendenti (tipologie, col2_values,
    // col3_values, periodicita_values) messe in AND tra loro. Questo NON
    // rappresenta correttamente "quali percorsi specifici sono selezionati":
    // se anche un solo tipo/combinazione veniva tolto, capitava che una
    // delle liste perdesse un valore ancora necessario ad ALTRI tipi
    // (es. deselezionando un chip di un tipo, spariva un valore di col3
    // che serviva anche a clienti di un tipo completamente diverso), oppure,
    // nel caso di Privato/Socio (che non hanno col3, quindi col3_value è
    // NULL nel DB), bastava che fosse attivo un QUALSIASI filtro su col3
    // per escluderli sempre, anche se i loro chip erano ancora selezionati.
    //
    // Ora si costruisce un OR di combinazioni ESATTE: una clausola per ogni
    // percorso/chip effettivamente attivo. Deselezionare un chip toglie
    // *solo* quella combinazione precisa; tutti gli altri tipi/clienti
    // restano intatti perché ognuno ha la propria clausola indipendente.
    const orClauses = [];
    ctx22.ft.combinazioni.forEach((c) => {
      const conds = [];
      if (c.tipologia) {
        conds.push("t.codice = ?");
        ctx22.params.push(c.tipologia);
      }
      if (c.col2) {
        conds.push("cfg.col2_value = ?");
        ctx22.params.push(c.col2);
      } else {
        conds.push("cfg.col2_value IS NULL");
      }
      if (c.col3) {
        conds.push("cfg.col3_value = ?");
        ctx22.params.push(c.col3);
      } else {
        conds.push("cfg.col3_value IS NULL");
      }
      if (c.periodicita) {
        conds.push("cfg.periodicita = ?");
        ctx22.params.push(c.periodicita);
      } else {
        conds.push("cfg.periodicita IS NULL");
      }
      orClauses.push(`(${conds.join(" AND ")})`);
    });
    if (orClauses.length > 0) {
      ctx22.sql += ` AND (${orClauses.join(" OR ")})`;
    }
  } else if (ctx22.ft && !ctx22.ft.nessuno) {
    // ── FALLBACK legacy (compatibilità con client vecchi senza "combinazioni") ──
    // ── FIX: applica IN (...) invece di = ? per valori multipli ──
    if (ctx22.ft.tipologie && ctx22.ft.tipologie.length > 0) {
      const placeholders = ctx22.ft.tipologie.map(() => "?").join(",");
      ctx22.sql += ` AND t.codice IN (${placeholders})`;
      ctx22.params.push(...ctx22.ft.tipologie);
    }
    if (ctx22.ft.col2_values && ctx22.ft.col2_values.length > 0) {
      const placeholders = ctx22.ft.col2_values.map(() => "?").join(",");
      // col2_value può essere NULL per tipologie senza col2 (SP, SC, ASS)
      // Se nella lista ci sono tipologie senza col2, dobbiamo includere anche NULL
      const hasNullCol2 =
        ctx22.ft.tipologie &&
        ctx22.ft.tipologie.some((t) => ["SP", "SC", "ASS"].includes(t));
      if (hasNullCol2) {
        ctx22.sql += ` AND (cfg.col2_value IN (${placeholders}) OR cfg.col2_value IS NULL)`;
      } else {
        ctx22.sql += ` AND cfg.col2_value IN (${placeholders})`;
      }
      ctx22.params.push(...ctx22.ft.col2_values);
    }
    if (ctx22.ft.col3_values && ctx22.ft.col3_values.length > 0) {
      const placeholders = ctx22.ft.col3_values.map(() => "?").join(",");
      ctx22.sql += ` AND cfg.col3_value IN (${placeholders})`;
      ctx22.params.push(...ctx22.ft.col3_values);
    }
    if (ctx22.ft.periodicita_values && ctx22.ft.periodicita_values.length > 0) {
      const placeholders = ctx22.ft.periodicita_values.map(() => "?").join(",");
      // periodicita può essere NULL per annuali forfettari che non hanno il campo
      const hasAnnuale = ctx22.ft.periodicita_values.includes("annuale");
      if (hasAnnuale) {
        ctx22.sql += ` AND (cfg.periodicita IN (${placeholders}) OR cfg.periodicita IS NULL)`;
      } else {
        ctx22.sql += ` AND cfg.periodicita IN (${placeholders})`;
      }
      ctx22.params.push(...ctx22.ft.periodicita_values);
    }
  } else {
    getClientiConDettagliRamoCorpo(ctx22);
  }
}

module.exports = { getClientiConDettagliParte2 };
