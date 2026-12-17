const { createSchemaParte1 } = require("./create-schema-parte1");

function createSchemaParte2(ctx19) {
  ctx19.db.run(
    `CREATE INDEX IF NOT EXISTS idx_adempimenti_cliente_cliente ON adempimenti_cliente(id_cliente)`,
  );
  ctx19.db.run(
    `CREATE INDEX IF NOT EXISTS idx_adempimenti_cliente_anno ON adempimenti_cliente(anno)`,
  );

  // ── APPUNTI ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS appunti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titolo TEXT NOT NULL,
    contenuto TEXT,
    id_cliente INTEGER,
    data_inserimento TEXT DEFAULT (datetime('now')),
    data_scadenza TEXT,
    priorita TEXT CHECK(priorita IN ('bassa','media','alta')) DEFAULT 'media',
    completato INTEGER DEFAULT 0,
    FOREIGN KEY (id_cliente) REFERENCES clienti(id)
  )`);

  // ── PAGINA BIANCA ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS pagina_bianca (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL CHECK(tipo IN ('studio', 'cliente')),
    titolo TEXT NOT NULL,
    contenuto TEXT,
    allegati TEXT,
    id_cliente INTEGER,
    data_creazione TEXT DEFAULT (datetime('now')),
    data_modifica TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (id_cliente) REFERENCES clienti(id)
  )`);

  ctx19.db.run(`CREATE TRIGGER IF NOT EXISTS update_pagina_bianca_modifica 
  AFTER UPDATE ON pagina_bianca
  BEGIN
    UPDATE pagina_bianca SET data_modifica = datetime('now') WHERE id = NEW.id;
  END`);

  // ── CESTINO ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS cestino (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tabella TEXT NOT NULL,
    record_id INTEGER,
    dati_json TEXT NOT NULL,
    eliminato_da TEXT DEFAULT 'utente',
    data_eliminazione TEXT DEFAULT (datetime('now'))
  )`);

  ctx19.db.run(
    `CREATE INDEX IF NOT EXISTS idx_cestino_tabella ON cestino(tabella)`,
  );
  ctx19.db.run(
    `CREATE INDEX IF NOT EXISTS idx_cestino_data ON cestino(data_eliminazione DESC)`,
  );
}

// ═══════════════════════════════════════════════════════════════
// seedData.js — Schema iniziale e dati di seed
// ═══════════════════════════════════════════════════════════════

function createSchema(db) {
  const ctx19 = { db: db };
  createSchemaParte1(ctx19);
  createSchemaParte2(ctx19);
}

module.exports = { createSchemaParte2, createSchema };
