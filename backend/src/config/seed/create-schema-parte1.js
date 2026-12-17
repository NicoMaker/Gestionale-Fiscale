

function createSchemaParte1(ctx19) {
  // ── CLIENTI ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS clienti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    codice_fiscale TEXT,
    partita_iva TEXT,
    email TEXT,
    telefono TEXT,
    indirizzo TEXT,
    citta TEXT,
    cap TEXT,
    provincia TEXT,
    pec TEXT,
    sdi TEXT,
    iban TEXT,
    note TEXT,
    referente TEXT,
    attivo INTEGER DEFAULT 1,
    contabilita INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )`);

  // ── TIPOLOGIE CLIENTE ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS tipologie_cliente (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codice TEXT NOT NULL UNIQUE,
    nome TEXT NOT NULL,
    descrizione TEXT,
    colore TEXT DEFAULT '#5b8df6'
  )`);

  // ── SOTTOTIPOLOGIE ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS sottotipologie (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_tipologia INTEGER NOT NULL,
    codice TEXT NOT NULL,
    nome TEXT NOT NULL,
    is_separator INTEGER DEFAULT 0,
    ordine INTEGER DEFAULT 0,
    FOREIGN KEY (id_tipologia) REFERENCES tipologie_cliente(id)
  )`);

  // ── CLIENTI CONFIG ANNUALE ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS clienti_config_annuale (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_cliente INTEGER NOT NULL,
    anno INTEGER NOT NULL,
    id_tipologia INTEGER,
    id_sottotipologia INTEGER,
    col2_value TEXT,
    col3_value TEXT,
    periodicita TEXT,
    UNIQUE(id_cliente, anno),
    FOREIGN KEY (id_cliente) REFERENCES clienti(id),
    FOREIGN KEY (id_tipologia) REFERENCES tipologie_cliente(id),
    FOREIGN KEY (id_sottotipologia) REFERENCES sottotipologie(id)
  )`);

  // ── ADEMPIMENTI ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS adempimenti (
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
  )`);

  ctx19.db.run(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_adempimenti_codice_attivo ON adempimenti(codice) WHERE attivo = 1`,
  );

  // ── ADEMPIMENTI CLIENTE ──
  ctx19.db.run(`CREATE TABLE IF NOT EXISTS adempimenti_cliente (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_cliente INTEGER NOT NULL,
    id_adempimento INTEGER NOT NULL,
    anno INTEGER NOT NULL,
    mese INTEGER,
    trimestre INTEGER,
    semestre INTEGER,
    stato TEXT CHECK(stato IN ('da_fare','in_corso','completato','n_a','text_only')) DEFAULT 'da_fare',
    data_scadenza TEXT,
    data_completamento TEXT,
    note TEXT,
    importo REAL,
    importo_saldo REAL,
    importo_acconto1 REAL,
    importo_acconto2 REAL,
    importo_iva REAL,
    importo_contabilita REAL,
    cont_completata INTEGER DEFAULT 0,
    iva_completata INTEGER DEFAULT 0,
    FOREIGN KEY (id_cliente) REFERENCES clienti(id),
    FOREIGN KEY (id_adempimento) REFERENCES adempimenti(id)
  )`);
}

module.exports = { createSchemaParte1 };
