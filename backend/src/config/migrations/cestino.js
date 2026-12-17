module.exports = [
  `CREATE TABLE IF NOT EXISTS cestino (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tabella TEXT NOT NULL,
    record_id INTEGER,
    dati_json TEXT NOT NULL,
    eliminato_da TEXT DEFAULT 'utente',
    data_eliminazione TEXT DEFAULT (datetime('now','localtime'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_cestino_tabella ON cestino(tabella)`,
  `CREATE INDEX IF NOT EXISTS idx_cestino_data ON cestino(data_eliminazione DESC)`,
];
