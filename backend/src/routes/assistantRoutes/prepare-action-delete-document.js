const { queryAll, queryOne } = require("../../config/database");
const { cleanInput } = require("./search-data-parte3");
const { findExactActiveClient } = require("./find-exact-active-client");
const {
  prepareActionAssignAdempimento2,
} = require("./prepare-action-assign-adempimento2");
const { prepareActionDeleteClient } = require("./prepare-action-delete-client");

function prepareActionDeleteDocument(ctx31) {
  if (ctx31.ctx24.operation === "delete_document") {
    const title = cleanInput(
      ctx31.ctx24.intent.noteTitle || ctx31.ctx24.intent.searchTerm,
      200,
    );
    const clientName = cleanInput(ctx31.ctx24.intent.targetName, 120);
    if (title.length < 1)
      return {
        v: {
          v: { error: "Indicami il titolo esatto della nota da eliminare." },
        },
      };
    let client = null;
    if (clientName) {
      client = findExactActiveClient(clientName);
      if (!client)
        return {
          v: {
            v: {
              error: `Non trovo un cliente attivo con il nome esatto “${clientName}”. Nessuna eliminazione è stata preparata.`,
            },
          },
        };
    }
    const matches = queryAll(
      `SELECT pb.id, pb.tipo, pb.titolo, c.nome AS cliente
       FROM pagina_bianca pb LEFT JOIN clienti c ON c.id = pb.id_cliente
       WHERE LOWER(TRIM(pb.titolo)) = LOWER(TRIM(?)) AND (? = 0 OR pb.id_cliente = ?)
       ORDER BY pb.id LIMIT 2`,
      [title, client ? 1 : 0, client?.id || null],
    );
    if (matches.length !== 1)
      return {
        v: {
          v: {
            error: matches.length
              ? `Ci sono più note chiamate “${title}”; specifica anche il cliente per identificare quella corretta.`
              : `Non trovo una nota con il titolo esatto “${title}”.`,
          },
        },
      };
    const note = matches[0];
    return {
      v: {
        v: {
          description: `Spostare nel cestino la nota “${note.titolo || "senza titolo"}”${note.cliente ? ` di ${note.cliente}` : " dello studio"}.`,
          action: {
            operation: ctx31.ctx24.operation,
            id: note.id,
            title: note.titolo || "senza titolo",
          },
        },
      },
    };
  }
}

function prepareActionAssignAdempimento(ctx24) {
  const ctx31 = { ctx24: ctx24 };
  const esito25 = prepareActionAssignAdempimento2(ctx31);
  if (esito25 && "v" in esito25) return esito25.v;
  const esito26 = prepareActionDeleteClient(ctx31);
  if (esito26 && "v" in esito26) return esito26.v;
  const esito27 = prepareActionDeleteDocument(ctx31);
  if (esito27 && "v" in esito27) return esito27.v;
}

module.exports = {
  prepareActionDeleteDocument,
  prepareActionAssignAdempimento,
};
