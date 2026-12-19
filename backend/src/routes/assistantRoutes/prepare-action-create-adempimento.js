const { queryAll, queryOne } = require("../../config/database");
const { cleanInput } = require("./search-data-parte3");
const { prepareActionCreateClient2 } = require("./find-trash-item");
const { prepareActionCreateNote } = require("./prepare-action-create-note");

function prepareActionCreateAdempimento(ctx30) {
  if (ctx30.ctx24.operation === "create_adempimento") {
    const name = cleanInput(
      ctx30.ctx24.intent.adempimentoName || ctx30.ctx24.intent.noteTitle,
      140,
    );
    const type = ctx30.ctx24.intent.adempimentoType;
    const kind = ctx30.ctx24.intent.adempimentoKind || "standard";
    const kindLabel =
      {
        standard: "",
        contabilita: " di tipo contabilità",
        checkbox: " di tipo checkbox (fatto / non fatto)",
        testo: " di solo testo",
        rate: " con rate",
      }[kind] || "";
    if (name.length < 2 || !/[a-z0-9]/i.test(name) || !type)
      return {
        v: {
          v: {
            error:
              "Per creare un adempimento indicami un nome valido e la periodicità (annuale, semestrale, trimestrale o mensile).",
          },
        },
      };
    const duplicate = queryAll(
      "SELECT id FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) LIMIT 1",
      [name],
    );
    if (duplicate.length)
      return {
        v: {
          v: {
            error: `Esiste già un adempimento attivo chiamato “${name}”. Non ho creato duplicati.`,
          },
        },
      };
    return {
      v: {
        v: {
          description: `Creare l’adempimento “${name}” con periodicità ${type}${kindLabel}. Non verrà assegnato automaticamente ai clienti.`,
          action: {
            operation: ctx30.ctx24.operation,
            name,
            type,
            kind,
            description: cleanInput(ctx30.ctx24.intent.content, 4000),
          },
        },
      },
    };
  }
}

function prepareActionCreateClient(ctx24) {
  const ctx30 = { ctx24: ctx24 };
  const esito22 = prepareActionCreateClient2(ctx30);
  if (esito22 && "v" in esito22) return esito22.v;
  const esito23 = prepareActionCreateNote(ctx30);
  if (esito23 && "v" in esito23) return esito23.v;
  const esito24 = prepareActionCreateAdempimento(ctx30);
  if (esito24 && "v" in esito24) return esito24.v;
}

module.exports = { prepareActionCreateAdempimento, prepareActionCreateClient };
