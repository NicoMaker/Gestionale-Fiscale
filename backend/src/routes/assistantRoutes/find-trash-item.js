const { queryAll, queryOne } = require("../../config/database");
const clientiRepository = require("../../repositories/clientiRepository");
const cestinoRepository = require("../../repositories/cestinoRepository");
const { normalize } = require("./intent-schema");
const { cleanInput, getTrashItemLabel } = require("./search-data-parte3");
const { pendingActions } = require("./router");
const { findExactCategory } = require("./find-exact-active-client");
const {
  risolviClassificazione,
  elencoScelte,
  etichettaPercorso,
  descrizionePerCliente,
} = require("../../config/percorsi");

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
    // classificazione completa secondo tipologie-data.json (mai fidarsi dell'intent: si rivalida qui)
    const intent = ctx30.ctx24.intent;
    const esito = risolviClassificazione({
      tip: category.codice,
      codice: intent.subcategoryCode || null,
      periodicita: intent.clientPeriodicity || null,
    });
    if (esito.errore) {
      const scelte = esito.scelte
        ? ` Possibili: ${elencoScelte(esito.scelte)}.`
        : "";
      return { v: { v: { error: `${esito.errore}${scelte}` } } };
    }
    const sotto = queryOne(
      "SELECT id FROM sottotipologie WHERE codice = ? AND id_tipologia = ?",
      [esito.percorso.codice, category.id],
    );
    if (!sotto) {
      return {
        v: {
          v: {
            error: `La sottocategoria “${etichettaPercorso(esito.percorso)}” non è presente nel gestionale. Controlla la pagina Tipologie.`,
          },
        },
      };
    }
    const contabilita = intent.hasAccounting ? 1 : 0;
    const anno =
      Number.isInteger(intent.year) &&
      intent.year >= 2000 &&
      intent.year <= 2100
        ? intent.year
        : new Date().getFullYear();
    return {
      v: {
        v: {
          description: `Creare il cliente “${name}” — ${descrizionePerCliente(category.nome, esito.percorso, esito.periodicita, contabilita)} — anno ${anno}. Il gestionale controllerà di nuovo eventuali duplicati al salvataggio.`,
          action: {
            operation: ctx30.ctx24.operation,
            name,
            categoryId: category.id,
            subcategoryId: sotto.id,
            col2_value: esito.percorso.col2_value,
            col3_value: esito.percorso.col3_value,
            periodicita: esito.periodicita,
            contabilita,
            year: anno,
          },
        },
      },
    };
  }
}

module.exports = { findTrashItem, prepareActionCreateClient2 };
