const { queryAll, queryOne } = require("../../config/database");

function findExactActiveClient(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT id, nome FROM clienti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function findExactCategory(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT id, codice, nome FROM tipologie_cliente WHERE LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function findExactAdempimento(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT * FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function safeSearchPattern(term) {
  const cleaned = String(term || "")
    .trim()
    .slice(0, 160);
  return `%${cleaned.replace(/[\\%_]/g, "\\$&")}%`;
}

function searchDataParte1(ctx28) {
  ({
    entity: ctx28.entity,
    searchTerm: ctx28.searchTerm,
    status: ctx28.status,
    year: ctx28.year,
    activeOnly: ctx28.activeOnly,
  } = ctx28.intent);
  ctx28.pattern = safeSearchPattern(ctx28.searchTerm);
  ctx28.hasTerm = Boolean(String(ctx28.searchTerm || "").trim());
  ctx28.selectedYear = ctx28.year || new Date().getFullYear();
  ctx28.rows = [];
  ctx28.label = "";
}

module.exports = {
  findExactActiveClient,
  findExactCategory,
  findExactAdempimento,
  safeSearchPattern,
  searchDataParte1,
};
