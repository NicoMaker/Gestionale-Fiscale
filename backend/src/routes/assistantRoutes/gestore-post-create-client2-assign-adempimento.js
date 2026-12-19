const { queryAll, queryOne } = require("../../config/database");
const clientiRepository = require("../../repositories/clientiRepository");
const appuntiRepository = require("../../repositories/appuntiRepository");
const adempimentiRepository = require("../../repositories/adempimentiRepository");
const { normalize } = require("./intent-schema");
const {
  gestorePostCreateClient2DeleteNote,
} = require("./gestore-post-create-client2-delete-note");

function gestorePostCreateClient2AssignAdempimento(ctx25, ctx26) {
  if (ctx25.action.operation === "assign_adempimento") {
    const client = queryOne(
      "SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1",
      [ctx25.action.clientId],
    );
    const adempimento = queryOne(
      "SELECT * FROM adempimenti WHERE id = ? AND attivo = 1",
      [ctx25.action.adempimento.id],
    );
    if (
      !client ||
      normalize(client.nome) !== normalize(ctx25.action.clientName) ||
      !adempimento ||
      normalize(adempimento.nome) !==
        normalize(ctx25.action.adempimento.nome) ||
      adempimento.scadenza_tipo !== ctx25.action.adempimento.scadenza_tipo
    ) {
      return {
        v: {
          v: {
            v: ctx25.res.status(409).json({
              error:
                "Il cliente o l’adempimento è cambiato dopo la richiesta. Nessuna assegnazione è stata fatta; prepara di nuovo l’operazione.",
            }),
          },
        },
      };
    }
    const result =
      adempimentiRepository.inserisciAdempimentoSeAssenteConDettagli(
        ctx25.action.clientId,
        adempimento,
        ctx25.action.year,
      );
    ctx26.message = result.inseriti
      ? `Assegnazione completata: ${result.inseriti} periodi nuovi per “${ctx25.action.adempimento.nome}” a ${ctx25.action.clientName}; ${result.mantenuti} già presenti sono stati mantenuti.`
      : `L’adempimento era già assegnato a ${ctx25.action.clientName}; non sono stati creati duplicati.`;
    ctx25.req.app.get("io")?.emit("broadcast:clienti_updated");
    ctx25.req.app.get("io")?.emit("broadcast:scadenzario_updated");
  } else if (ctx25.action.operation === "complete_note") {
    appuntiRepository.toggleAppuntoCompletato(ctx25.action.id, true);
    ctx26.message = `Appunto “${ctx25.action.title}” segnato come completato.`;
    ctx25.req.app.get("io")?.emit("broadcast:appunti_updated");
  } else if (ctx25.action.operation === "delete_client") {
    const client = queryOne(
      "SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1",
      [ctx25.action.id],
    );
    if (!client || normalize(client.nome) !== normalize(ctx25.action.name))
      return {
        v: {
          v: {
            v: ctx25.res.status(409).json({
              error:
                "Il cliente non è più attivo o la scheda è cambiata. Nessuna eliminazione è stata eseguita.",
            }),
          },
        },
      };
    const eligibility = clientiRepository.canDeleteCliente(ctx25.action.id);
    if (!eligibility.canDelete)
      return {
        v: {
          v: {
            v: ctx25.res.status(409).json({
              error: `La scheda è cambiata: “${client.nome}” ora ha ${eligibility.adempimentiCount} adempimenti collegati. Nessuna eliminazione è stata eseguita.`,
            }),
          },
        },
      };
    clientiRepository.deleteCliente(ctx25.action.id);
    ctx26.message = `Scheda di “${client.nome}” spostata nel cestino.`;
    ctx25.req.app.get("io")?.emit("broadcast:clienti_updated");
  } else {
    const esito20 = gestorePostCreateClient2DeleteNote(ctx25, ctx26);
    if (esito20 && "v" in esito20) return { v: esito20.v };
  }
}

module.exports = { gestorePostCreateClient2AssignAdempimento };
