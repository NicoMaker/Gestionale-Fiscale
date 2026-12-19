const initSqlJs = require("sql.js");
const path = require("path");
const fs = require("fs");
const { createSchema, seedData } = require("./seed");
const migrations = require("./migrations");

// GESTIONALE_DB_PATH serve solo ai test automatici (così non toccano il database vero)
const DB_PATH =
  process.env.GESTIONALE_DB_PATH ||
  path.join(__dirname, "../../db", "gestionale.db");
let db;

function saveDB() {
  const data = db.export();
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function runQuery(sql, params = []) {
  db.run(sql, params);
  saveDB();
  return db;
}

function runQueryAndGetId(sql, params = []) {
  db.run(sql, params);
  saveDB();
  const stmt = db.prepare("SELECT last_insert_rowid() as id");
  stmt.step();
  const result = stmt.getAsObject();
  stmt.free();
  return result.id;
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  return queryAll(sql, params)[0] || null;
}

async function initDB() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log("✅ Database caricato da file");
    migrateDB();
  } else {
    db = new SQL.Database();
    console.log("🆕 Nuovo database creato");
    createSchema(db);
    seedData(db);
    saveDB();
  }
  return db;
}

function migrateDB() {
  migrations.forEach((sql) => {
    try {
      db.run(sql);
    } catch (e) {
      // Ignora errori di colonna già esistente
    }
  });
  saveDB();
}

module.exports = {
  get db() {
    return db;
  },
  initDB,
  saveDB,
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
};
