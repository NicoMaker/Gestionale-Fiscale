// ═══════════════════════════════════════════════════════════════════════════
//  seed-demo.js — MOTORE che genera il database demo `gestionale.db`
//  Posizione: backend/src/config/  (accanto a seed.js e demo-data.js)
// ───────────────────────────────────────────────────────────────────────────
//  Legge i dati da `demo-data.js` e li scrive nel database, rispettando lo
//  schema ufficiale del gestionale. Di norma NON serve modificare questo file:
//  per cambiare i dati modifica `demo-data.js`.
//
//  Comandi (dalla cartella backend/):
//     npm run dati          → genera solo il database demo
//     npm run dati:dev       → genera il database e avvia in sviluppo (nodemon)
//     npm run dati:start     → genera il database e avvia in produzione (node)
//
//  ⚠️  Sovrascrive backend/db/gestionale.db (con backup automatico datato).
// ═══════════════════════════════════════════════════════════════════════════

const initSqlJs = require("sql.js");
const path = require("path");
const fs = require("fs");
const { createSchema, seedData } = require("../seed");
const D = require("../demo-data"); // ← tutti i dati inventati stanno qui
const { DB_PATH } = require("./db-path");

async function mainParte1(ctx18) {
  console.log("\n🌱 Generazione database DEMO in corso...\n");
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const stamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .substring(0, 19);
    const bak = `${DB_PATH}.backup-${stamp}`;
    fs.copyFileSync(DB_PATH, bak);
    console.log(`💾 Backup del database esistente: ${path.basename(bak)}`);
  }

  ctx18.db = new SQL.Database();
  createSchema(ctx18.db); // schema ufficiale del gestionale
  seedData(ctx18.db); // tipologie + sottotipologie ufficiali

  ctx18.run = (sql, p = []) => ctx18.db.run(sql, p);
  ctx18.lastId = () => {
    const st = ctx18.db.prepare("SELECT last_insert_rowid() AS id");
    st.step();
    const id = st.getAsObject().id;
    st.free();
    return id;
  };
  ctx18.one = (sql, p = []) => {
    const st = ctx18.db.prepare(sql);
    st.bind(p);
    const r = st.step() ? st.getAsObject() : null;
    st.free();
    return r;
  };

  // Mappa sottotipologie → dettagli (tipologia, colonne) dal file del frontend
  const percorsi =
    require("../../../../frontend/json/tipologie-data.json").percorsi;

  // NOTA: il form reale dell'app salva col2_value/col3_value con valori
  // minuscoli normalizzati ("ditta", "ordinario", ...), non con l'etichetta
  // originale ("Ditta Individuale", "Ordinario"). Se il seed demo generasse
  // l'etichetta grezza, i clienti demo non verrebbero MAI trovati dal filtro
  // per tipologia (mismatch di formato) e sarebbero sempre esclusi non
  // appena si applicava un qualsiasi filtro parziale. Normalizziamo qui
  // allo stesso modo del form, per coerenza.
  const col2ToDb = (label) => {
    if (!label) return null;
    return label === "Ditta Individuale" ? "ditta" : label.toLowerCase();
  };
  const col3ToDb = (label) => (label ? label.toLowerCase() : null);

  ctx18.sottoMap = {};
  Object.entries(percorsi).forEach(([tipCod, arr]) => {
    arr.forEach((p) => {
      const tip = ctx18.one(
        `SELECT id FROM tipologie_cliente WHERE codice = ?`,
        [tipCod],
      );
      const sot = ctx18.one(`SELECT id FROM sottotipologie WHERE codice = ?`, [
        p.codice,
      ]);
      ctx18.sottoMap[p.codice] = {
        id_tipologia: tip ? tip.id : null,
        id_sottotipologia: sot ? sot.id : null,
        col2: col2ToDb(p.col2Label),
        col3: col3ToDb(p.col3Label),
      };
    });
  });

  // ── 1) ADEMPIMENTI ──────────────────────────────────────────────────────
  ctx18.adpMap = {};
  D.ADEMPIMENTI.forEach((a) => {
    ctx18.run(
      `INSERT INTO adempimenti (codice, nome, descrizione, scadenza_tipo, is_contabilita, has_rate, is_checkbox, is_text_only, rate_labels, anno_validita, attivo)
       VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
      [
        a.codice,
        a.nome,
        a.descrizione || null,
        a.scadenza_tipo,
        a.tipo === "contabilita" ? 1 : 0,
        a.tipo === "rate" ? 1 : 0,
        a.tipo === "checkbox" ? 1 : 0,
        a.tipo === "testo" ? 1 : 0,
        a.rate_labels ? JSON.stringify(a.rate_labels) : null,
        a.anno_validita || null,
      ],
    );
    ctx18.adpMap[a.codice] = {
      id: ctx18.lastId(),
      tipo: a.tipo,
      scadenza_tipo: a.scadenza_tipo,
      anno_validita: a.anno_validita || null,
    };
  });
  console.log(`✅ Adempimenti (catalogo): ${D.ADEMPIMENTI.length}`);

  // ── 2) CLIENTI + CONFIG ANNUALE ─────────────────────────────────────────
  ctx18.cliMap = {};
}

module.exports = { mainParte1 };
