const { queryAll, queryOne } = require("../../config/database");
const clientiRepository = require("../../repositories/clientiRepository");
const { cleanInput } = require("./search-data-parte3");
const { findExactActiveClient } = require("./find-exact-active-client");

function prepareActionDeleteClient(ctx31) {
  if (ctx31.ctx24.operation === "delete_client") {
    const name = cleanInput(ctx31.ctx24.intent.targetName, 120);
    if (!name)
      return {
        v: {
          v: {
            error:
              "Per eliminare un cliente indicami il nome esatto della scheda.",
          },
        },
      };
    const client = findExactActiveClient(name);
    if (!client)
      return {
        v: {
          v: {
            error: `Non trovo un solo cliente attivo con il nome esatto “${name}”. Nessuna eliminazione è stata preparata.`,
          },
        },
      };
    const eligibility = clientiRepository.canDeleteCliente(client.id);
    if (!eligibility.canDelete)
      return {
        v: {
          v: {
            error: `Non posso eliminare “${client.nome}”: ha ${eligibility.adempimentiCount} adempimenti collegati. Gestiscili prima nella sezione Scadenzario.`,
          },
        },
      };
    return {
      v: {
        v: {
          description: `Spostare nel cestino la scheda del cliente “${client.nome}”. Il gestionale ricontrollerà che non abbia adempimenti collegati prima di disattivarla.`,
          action: {
            operation: ctx31.ctx24.operation,
            id: client.id,
            name: client.nome,
          },
        },
      },
    };
  }

  if (ctx31.ctx24.operation === "delete_note") {
    const title = cleanInput(
      ctx31.ctx24.intent.noteTitle || ctx31.ctx24.intent.searchTerm,
      160,
    );
    const clientName = cleanInput(ctx31.ctx24.intent.targetName, 120);
    if (title.length < 2)
      return {
        v: {
          v: {
            error:
              "Per eliminare una scadenza dello studio indicami il titolo esatto.",
          },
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
      `SELECT a.id, a.titolo, c.nome AS cliente
       FROM appunti a LEFT JOIN clienti c ON c.id = a.id_cliente
       WHERE LOWER(TRIM(a.titolo)) = LOWER(TRIM(?)) AND (? = 0 OR a.id_cliente = ?)
       ORDER BY a.id LIMIT 2`,
      [title, client ? 1 : 0, client?.id || null],
    );
    if (matches.length !== 1) {
      return {
        v: {
          v: {
            error: matches.length
              ? `Ci sono più scadenze chiamate “${title}”; specifica anche il cliente per identificare quella corretta.`
              : `Non trovo una scadenza dello studio con il titolo esatto “${title}”.`,
          },
        },
      };
    }
    const note = matches[0];
    return {
      v: {
        v: {
          description: `Spostare nel cestino la scadenza dello studio “${note.titolo}”${note.cliente ? ` associata a ${note.cliente}` : ""}.`,
          action: {
            operation: ctx31.ctx24.operation,
            id: note.id,
            title: note.titolo,
          },
        },
      },
    };
  }
}

module.exports = { prepareActionDeleteClient };
