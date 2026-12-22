module.exports = [
  `ALTER TABLE sottotipologie ADD COLUMN is_separator INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti ADD COLUMN is_contabilita INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti ADD COLUMN has_rate INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti ADD COLUMN rate_labels TEXT`,
  `ALTER TABLE adempimenti ADD COLUMN is_checkbox INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti ADD COLUMN is_text_only INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti ADD COLUMN anno_validita INTEGER DEFAULT NULL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN importo_saldo REAL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN importo_acconto1 REAL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN importo_acconto2 REAL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN importo_iva REAL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN importo_contabilita REAL`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN cont_completata INTEGER DEFAULT 0`,
  `ALTER TABLE adempimenti_cliente ADD COLUMN iva_completata INTEGER DEFAULT 0`,
  `ALTER TABLE clienti ADD COLUMN periodicita TEXT`,
  `ALTER TABLE clienti ADD COLUMN col2_value TEXT`,
  `ALTER TABLE clienti ADD COLUMN col3_value TEXT`,
  `CREATE TABLE IF NOT EXISTS appunti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titolo TEXT NOT NULL,
    contenuto TEXT,
    id_cliente INTEGER,
    data_inserimento TEXT DEFAULT (datetime('now','localtime')),
    data_scadenza TEXT,
    priorita TEXT CHECK(priorita IN ('bassa','media','alta')) DEFAULT 'media',
    completato INTEGER DEFAULT 0,
    FOREIGN KEY (id_cliente) REFERENCES clienti(id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_appunti_cliente ON appunti(id_cliente)`,
  `CREATE INDEX IF NOT EXISTS idx_appunti_scadenza ON appunti(data_scadenza)`,
  `CREATE INDEX IF NOT EXISTS idx_appunti_completato ON appunti(completato)`,
  `CREATE TABLE IF NOT EXISTS pagina_bianca (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL CHECK(tipo IN ('studio', 'cliente')),
    titolo TEXT NOT NULL,
    contenuto TEXT,
    allegati TEXT,
    id_cliente INTEGER,
    data_creazione TEXT DEFAULT (datetime('now','localtime')),
    data_modifica TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (id_cliente) REFERENCES clienti(id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_pagina_bianca_tipo ON pagina_bianca(tipo)`,
  `CREATE INDEX IF NOT EXISTS idx_pagina_bianca_cliente ON pagina_bianca(id_cliente)`,
  `CREATE INDEX IF NOT EXISTS idx_pagina_bianca_data ON pagina_bianca(data_creazione DESC)`,
  `CREATE TRIGGER IF NOT EXISTS update_pagina_bianca_modifica
  AFTER UPDATE ON pagina_bianca
  BEGIN
    UPDATE pagina_bianca SET data_modifica = datetime('now','localtime') WHERE id = NEW.id;
  END`,
];
