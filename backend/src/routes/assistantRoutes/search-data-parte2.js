const { queryAll, queryOne } = require("../../config/database");
const { SEARCH_PAGE_SIZE } = require("./router");
const { searchDataRamoCorpo } = require("./search-data-ramo-corpo");

function searchDataParte2(ctx28) {
  if (ctx28.entity === "clienti") {
    ctx28.label = "Clienti";
    ctx28.rows = queryAll(
      `SELECT id, nome, codice_fiscale, partita_iva, email, telefono, indirizzo, citta, cap, provincia, pec, sdi, iban, note, referente, contabilita, attivo
       FROM clienti
       WHERE (? = 0 OR attivo = 1)
         AND (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice_fiscale LIKE ? ESCAPE '\\' OR partita_iva LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR pec LIKE ? ESCAPE '\\')
       ORDER BY nome LIMIT ? OFFSET ?`,
      [
        ctx28.activeOnly === false ? 0 : 1,
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "scadenze") {
    ctx28.label = `Scadenze e adempimenti assegnati — ${ctx28.selectedYear}`;
    ctx28.rows = queryAll(
      `SELECT ac.id, c.nome AS cliente, a.nome AS adempimento, ac.anno, ac.mese, ac.trimestre, ac.semestre, ac.stato, ac.data_scadenza, ac.data_completamento, ac.importo, ac.importo_saldo, ac.importo_acconto1, ac.importo_acconto2, ac.importo_iva, ac.importo_contabilita, ac.note
       FROM adempimenti_cliente ac
       JOIN clienti c ON c.id = ac.id_cliente
       JOIN adempimenti a ON a.id = ac.id_adempimento
       WHERE ac.anno = ?
         AND (? = 0 OR ac.stato = ?)
         AND (? = 0 OR c.nome LIKE ? ESCAPE '\\' OR a.nome LIKE ? ESCAPE '\\')
       ORDER BY c.nome, a.nome, ac.mese, ac.trimestre, ac.semestre LIMIT ? OFFSET ?`,
      [
        ctx28.selectedYear,
        ctx28.status ? 1 : 0,
        ctx28.status,
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "adempimenti") {
    ctx28.label = "Adempimenti disponibili";
    ctx28.rows = queryAll(
      `SELECT id, codice, nome, descrizione, scadenza_tipo, is_contabilita, has_rate, is_checkbox, is_text_only, rate_labels, anno_validita, attivo
       FROM adempimenti
       WHERE (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice LIKE ? ESCAPE '\\' OR descrizione LIKE ? ESCAPE '\\')
ORDER BY nome LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "appunti") {
    ctx28.label = "Scadenze dello studio";
    ctx28.rows = queryAll(
      `SELECT a.id, a.titolo, a.contenuto, a.data_scadenza, a.priorita, a.completato, c.nome AS cliente
       FROM appunti a LEFT JOIN clienti c ON c.id = a.id_cliente
       WHERE (? = 0 OR a.titolo LIKE ? ESCAPE '\\' OR a.contenuto LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')
         AND (? = 0 OR a.completato = ?)
       ORDER BY a.completato, a.data_scadenza IS NULL, a.data_scadenza LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.status ? 1 : 0,
        ctx28.status === "completato" ? 1 : 0,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else if (ctx28.entity === "note") {
    ctx28.label = "Note e documenti";
    ctx28.rows = queryAll(
      `SELECT pb.id, pb.tipo, pb.titolo, pb.contenuto, pb.allegati, pb.data_creazione, c.nome AS cliente
       FROM pagina_bianca pb LEFT JOIN clienti c ON c.id = pb.id_cliente
       WHERE (? = 0 OR pb.titolo LIKE ? ESCAPE '\\' OR pb.contenuto LIKE ? ESCAPE '\\' OR pb.allegati LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')
       ORDER BY pb.data_creazione DESC LIMIT ? OFFSET ?`,
      [
        ctx28.hasTerm ? 1 : 0,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        ctx28.pattern,
        SEARCH_PAGE_SIZE + 1,
        ctx28.offset,
      ],
    );
  } else {
    searchDataRamoCorpo(ctx28);
  }
}

module.exports = { searchDataParte2 };
