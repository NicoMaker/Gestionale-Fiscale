const crypto = require("crypto");
const { queryAll, queryOne } = require("../../config/database");
const { SEARCH_PAGE_SIZE } = require("./router");
const { searchDataParte1 } = require("./find-exact-active-client");
const { searchDataParte2 } = require("./search-data-parte2");

function searchDataParte3(ctx28) {
  const hasMore = ctx28.rows.length > SEARCH_PAGE_SIZE;
  const pageRows = ctx28.rows.slice(0, SEARCH_PAGE_SIZE);
  return {
    v: {
      entity: ctx28.entity,
      label: ctx28.label,
      rows: pageRows,
      truncated: hasMore,
      nextOffset: ctx28.offset + pageRows.length,
      continuation: {
        entity: ctx28.entity,
        searchTerm: ctx28.searchTerm,
        status: ctx28.status,
        year: ctx28.year,
        activeOnly: ctx28.activeOnly,
      },
    },
  };
}

function searchData(intent, offset = 0) {
  const ctx28 = { intent: intent, offset: offset };
  searchDataParte1(ctx28);
  searchDataParte2(ctx28);
  const esito21 = searchDataParte3(ctx28);
  if (esito21 && "v" in esito21) return esito21.v;
}

function getReport(year) {
  const selectedYear = year || new Date().getFullYear();
  const activeClients = queryOne(
    "SELECT COUNT(*) AS total FROM clienti WHERE attivo = 1",
  ).total;
  const assignedThisYear = queryOne(
    "SELECT COUNT(*) AS total FROM adempimenti_cliente WHERE anno = ?",
    [selectedYear],
  ).total;
  const openThisYear = queryOne(
    "SELECT COUNT(*) AS total FROM adempimenti_cliente WHERE anno = ? AND stato IN ('da_fare', 'in_corso')",
    [selectedYear],
  ).total;
  const openStudioNotes = queryOne(
    "SELECT COUNT(*) AS total FROM appunti WHERE completato = 0",
  ).total;
  const allNotes = queryOne(
    "SELECT COUNT(*) AS total FROM pagina_bianca",
  ).total;
  return {
    label: `Riepilogo aggiornato dal gestionale — ${selectedYear}`,
    rows: [
      { voce: "Clienti attivi", valore: activeClients },
      {
        voce: `Adempimenti assegnati nel ${selectedYear}`,
        valore: assignedThisYear,
      },
      {
        voce: `Adempimenti ancora aperti nel ${selectedYear}`,
        valore: openThisYear,
      },
      { voce: "Scadenze dello studio ancora aperte", valore: openStudioNotes },
      { voce: "Note e documenti registrati", valore: allNotes },
    ],
    truncated: false,
  };
}

function cleanInput(value, maxLength) {
  return String(value || "")
    .trim()
    .slice(0, maxLength);
}

function getTrashItemLabel(item) {
  const data = item?.dati || {};
  return (
    data.nome ||
    data.titolo ||
    data.codice ||
    (data.id_cliente && data.id_adempimento
      ? `Cliente #${data.id_cliente} · adempimento #${data.id_adempimento}${data.anno ? ` · ${data.anno}` : ""}`
      : `Record #${item?.record_id}`)
  );
}

function fingerprintTrashItem(item) {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify([
        item.id,
        item.tabella,
        item.record_id,
        item.dati_json,
        item.data_eliminazione,
      ]),
    )
    .digest("hex");
}

module.exports = {
  searchDataParte3,
  searchData,
  getReport,
  cleanInput,
  getTrashItemLabel,
  fingerprintTrashItem,
};
