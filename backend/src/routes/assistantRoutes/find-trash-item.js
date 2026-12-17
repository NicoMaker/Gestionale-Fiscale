const { queryAll, queryOne } = require("../../config/database");
const clientiRepository = require("../../repositories/clientiRepository");
const cestinoRepository = require("../../repositories/cestinoRepository");
const { normalize } = require("./intent-schema");
const { cleanInput, getTrashItemLabel } = require("./search-data-parte3");
const { pendingActions } = require("./router");
const { findExactCategory } = require("./find-exact-active-client");

function findTrashItem(intent) {
  const items = cestinoRepository.getCestino();
  if (intent.targetId)
    return items.find((item) => Number(item.id) === intent.targetId) || null;
  const targetName = normalize(cleanInput(intent.targetName, 120));
  if (!targetName) return null;
  const matches = items.filter(
    (item) => normalize(getTrashItemLabel(item)) === targetName,
  );
  return matches.length === 1
    ? matches[0]
    : matches.length > 1
      ? { ambiguous: true }
      : null;
}

function prepareActionCreateClient2(ctx30) {
  const now = Date.now();
  for (const [token, action] of pendingActions) {
    if (action.expiresAt <= now) pendingActions.delete(token);
  }
  if (pendingActions.size >= 100)
    return {
      v: {
        v: {
          error:
            "Hai già troppe azioni in attesa. Conferma o annulla una richiesta precedente.",
        },
      },
    };

  ctx30.ctx24.operation = ctx30.ctx24.intent.operation;
  if (ctx30.ctx24.operation === "create_client") {
    const name = cleanInput(ctx30.ctx24.intent.targetName, 120);
    const categoryName = cleanInput(ctx30.ctx24.intent.categoryName, 100);
    if (name.length < 2 || !categoryName) {
      return {
        v: {
          v: {
            error:
              "Per preparare il cliente indicami nome completo e tipologia già presente nel gestionale.",
          },
        },
      };
    }
    if (clientiRepository.checkNomeExists(name)) {
      return {
        v: {
          v: {
            error: `Esiste già un cliente attivo con il nome “${name}”. Non ho creato duplicati; apri Clienti per controllare la scheda esistente.`,
          },
        },
      };
    }
    const inactive = clientiRepository.getClienteInattivoByNome(name);
    if (inactive) {
      return {
        v: {
          v: {
            error: `“${name}” esiste già come cliente inattivo. Per evitare una riattivazione involontaria, gestisci questa scheda dalla sezione Clienti.`,
          },
        },
      };
    }
    const category = findExactCategory(categoryName);
    if (!category) {
      const options = queryAll(
        "SELECT nome FROM tipologie_cliente ORDER BY nome",
      ).map((row) => row.nome);
      return {
        v: {
          v: {
            error: `Non trovo una tipologia con questo nome. Tipologie disponibili: ${options.join(", ") || "nessuna"}.`,
          },
        },
      };
    }
    return {
      v: {
        v: {
          description: `Creare il cliente “${name}” con tipologia “${category.nome}”. Il gestionale controllerà di nuovo eventuali duplicati al salvataggio.`,
          action: {
            operation: ctx30.ctx24.operation,
            name,
            categoryId: category.id,
            year: new Date().getFullYear(),
          },
        },
      },
    };
  }
}

module.exports = { findTrashItem, prepareActionCreateClient2 };
