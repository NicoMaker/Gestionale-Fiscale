const { queryAll, queryOne } = require("../../config/database");
const adempimentiRepository = require("../../repositories/adempimentiRepository");
const { cleanInput } = require("./search-data-parte3");
const {
  findExactActiveClient,
  findExactAdempimento,
} = require("./find-exact-active-client");

function prepareActionDeleteAdempimento2(ctx32) {
  if (ctx32.ctx24.operation === "delete_adempimento") {
    const name = cleanInput(
      ctx32.ctx24.intent.adempimentoName || ctx32.ctx24.intent.noteTitle,
      140,
    );
    if (name.length < 2)
      return {
        v: {
          v: {
            error: "Indicami il nome esatto dell’adempimento da eliminare.",
          },
        },
      };
    const matches = queryAll(
      "SELECT id, nome FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
      [name],
    );
    if (matches.length !== 1)
      return {
        v: {
          v: {
            error: matches.length
              ? `Ci sono più adempimenti chiamati “${name}”; specifica quale.`
              : `Non trovo un adempimento attivo chiamato “${name}”.`,
          },
        },
      };
    const eligibility = adempimentiRepository.canDeleteAdempimento(
      matches[0].id,
    );
    if (!eligibility.canDelete)
      return {
        v: {
          v: {
            error: `Non posso eliminare “${matches[0].nome}”: è ancora assegnato a ${eligibility.clientiCount} periodi/clienti. Rimuovi prima le assegnazioni dalla sezione Scadenzario.`,
          },
        },
      };
    return {
      v: {
        v: {
          description: `Spostare nel cestino la definizione “${matches[0].nome}”. Il gestionale ricontrollerà che non abbia assegnazioni prima di eliminarla.`,
          action: {
            operation: ctx32.ctx24.operation,
            id: matches[0].id,
            name: matches[0].nome,
          },
        },
      },
    };
  }

  if (ctx32.ctx24.operation === "delete_assignment") {
    const clientName = cleanInput(ctx32.ctx24.intent.targetName, 120);
    const adempimentoName = cleanInput(ctx32.ctx24.intent.adempimentoName, 140);
    const year = ctx32.ctx24.intent.year || new Date().getFullYear();
    if (!clientName || !adempimentoName)
      return {
        v: {
          v: {
            error:
              "Per eliminare un adempimento indicami il nome esatto del cliente e dell’adempimento.",
          },
        },
      };
    const client = findExactActiveClient(clientName);
    if (!client)
      return {
        v: {
          v: {
            error: `Non trovo un solo cliente attivo con il nome esatto “${clientName}”. Nessuna eliminazione è stata preparata.`,
          },
        },
      };
    const adempimento = findExactAdempimento(adempimentoName);
    if (!adempimento)
      return {
        v: {
          v: {
            error: `Non trovo un adempimento attivo con il nome esatto “${adempimentoName}”. Nessuna eliminazione è stata preparata.`,
          },
        },
      };
    const assignments = queryAll(
      "SELECT id FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? ORDER BY id",
      [client.id, adempimento.id, year],
    );
    if (!assignments.length)
      return {
        v: {
          v: {
            error: `Non trovo periodi di “${adempimento.nome}” assegnati a ${client.nome} per il ${year}.`,
          },
        },
      };
    return {
      v: {
        v: {
          description: `Spostare nel cestino ${assignments.length} periodi dell’adempimento “${adempimento.nome}” assegnato a ${client.nome} per il ${year}.`,
          action: {
            operation: ctx32.ctx24.operation,
            clientId: client.id,
            clientName: client.nome,
            adempimentoId: adempimento.id,
            adempimentoName: adempimento.nome,
            year,
            expectedIds: assignments.map((row) => Number(row.id)),
          },
        },
      },
    };
  }
}

module.exports = { prepareActionDeleteAdempimento2 };
