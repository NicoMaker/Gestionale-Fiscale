const { queryAll, queryOne } = require("../../config/database");
const { cleanInput } = require("./search-data-parte3");
const {
  findExactActiveClient,
  findExactAdempimento,
} = require("./find-exact-active-client");

function prepareActionAssignAdempimento2(ctx31) {
  if (ctx31.ctx24.operation === "assign_adempimento") {
    const clientName = cleanInput(ctx31.ctx24.intent.targetName, 120);
    const adempimentoName = cleanInput(ctx31.ctx24.intent.adempimentoName, 140);
    const year = ctx31.ctx24.intent.year || new Date().getFullYear();
    if (!clientName || !adempimentoName) {
      return {
        v: {
          v: {
            error:
              "Per assegnare un adempimento servono il nome esatto di un cliente e dell’adempimento.",
          },
        },
      };
    }
    const client = findExactActiveClient(clientName);
    if (!client)
      return {
        v: {
          v: {
            error: `Non trovo un cliente attivo con il nome esatto “${clientName}”. Nessuna assegnazione è stata fatta.`,
          },
        },
      };
    const adempimento = findExactAdempimento(adempimentoName);
    if (!adempimento)
      return {
        v: {
          v: {
            error: `Non trovo un adempimento attivo con il nome esatto “${adempimentoName}”. Nessuna assegnazione è stata fatta.`,
          },
        },
      };
    return {
      v: {
        v: {
          description: `Assegnare “${adempimento.nome}” a ${client.nome} per il ${year}. Saranno aggiunti solo i periodi mancanti; quelli già presenti verranno mantenuti.`,
          action: {
            operation: ctx31.ctx24.operation,
            clientId: client.id,
            clientName: client.nome,
            adempimento,
            year,
          },
        },
      },
    };
  }

  if (ctx31.ctx24.operation === "complete_note") {
    const title = cleanInput(
      ctx31.ctx24.intent.noteTitle || ctx31.ctx24.intent.searchTerm,
      160,
    );
    if (title.length < 2)
      return {
        v: {
          v: { error: "Indicami il titolo esatto dell’appunto da completare." },
        },
      };
    const matches = queryAll(
      "SELECT id, titolo FROM appunti WHERE completato = 0 AND LOWER(TRIM(titolo)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
      [title],
    );
    if (matches.length !== 1) {
      return {
        v: {
          v: {
            error: matches.length
              ? `Ci sono più appunti chiamati “${title}”; specifica quale.`
              : `Non trovo un appunto aperto con il titolo esatto “${title}”.`,
          },
        },
      };
    }
    return {
      v: {
        v: {
          description: `Segnare come completato l’appunto “${matches[0].titolo}”.`,
          action: {
            operation: ctx31.ctx24.operation,
            id: matches[0].id,
            title: matches[0].titolo,
          },
        },
      },
    };
  }
}

module.exports = { prepareActionAssignAdempimento2 };
