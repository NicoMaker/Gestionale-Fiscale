module.exports = [
  `CREATE TABLE IF NOT EXISTS adempimenti_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codice TEXT NOT NULL,
    nome TEXT NOT NULL,
    descrizione TEXT,
    scadenza_tipo TEXT CHECK(scadenza_tipo IN ('annuale','semestrale','trimestrale','mensile')),
    is_contabilita INTEGER DEFAULT 0,
    has_rate INTEGER DEFAULT 0,
    is_checkbox INTEGER DEFAULT 0,
    is_text_only INTEGER DEFAULT 0,
    rate_labels TEXT,
    anno_validita INTEGER DEFAULT NULL,
    attivo INTEGER DEFAULT 1
  )`,
  `INSERT OR IGNORE INTO adempimenti_new
    SELECT id, codice, nome, descrizione, scadenza_tipo,
      is_contabilita, has_rate, is_checkbox,
      COALESCE(is_text_only, 0), rate_labels, anno_validita, attivo
    FROM adempimenti`,
  `DROP TABLE adempimenti`,
  `ALTER TABLE adempimenti_new RENAME TO adempimenti`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_adempimenti_codice_attivo ON adempimenti(codice) WHERE attivo = 1`,
];
