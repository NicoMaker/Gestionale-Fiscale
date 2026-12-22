const { queryAll, queryOne } = require("../../config/database");
const adempimentiRepository = require("../../repositories/adempimentiRepository");
const { normalize } = require("./intent-schema");
const {
  gestorePostCreateClient2DeleteNoteRestoreAllTrash,
} = require("./gestore-post-create-client2-delete-note-restore-all-trash");

function gestorePostCreateClient2DeleteNoteDeleteAdempimento(ctx25, ctx26) {
  if (ctx25.action.operation === "delete_adempimento") {
    const adempimento = queryOne(
      "SELECT id, nome FROM adempimenti WHERE id = ? AND attivo = 1",
      [ctx25.action.id],
    );
    if (
      !adempimento ||
      normalize(adempimento.nome) !== normalize(ctx25.action.name)
    )
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "L’adempimento non è più attivo o è cambiato. Nessuna eliminazione è stata eseguita.",
              }),
            },
          },
        },
      };
    const eligibility = adempimentiRepository.canDeleteAdempimento(
      ctx25.action.id,
    );
    if (!eligibility.canDelete)
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error: `L’adempimento è cambiato: “${adempimento.nome}” è ora assegnato a ${eligibility.clientiCount} periodi/clienti. Nessuna eliminazione è stata eseguita.`,
              }),
            },
          },
        },
      };
    adempimentiRepository.deleteAdempimento(ctx25.action.id);
    ctx26.message = `Adempimento “${adempimento.nome}” spostato nel cestino.`;
    ctx25.req.app.get("io")?.emit("broadcast:adempimenti_updated");
  } else if (ctx25.action.operation === "delete_assignment") {
    const client = queryOne(
      "SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1",
      [ctx25.action.clientId],
    );
    const adempimento = queryOne(
      "SELECT id, nome FROM adempimenti WHERE id = ? AND attivo = 1",
      [ctx25.action.adempimentoId],
    );
    if (
      !client ||
      normalize(client.nome) !== normalize(ctx25.action.clientName) ||
      !adempimento ||
      normalize(adempimento.nome) !== normalize(ctx25.action.adempimentoName)
    )
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "Il cliente o l’adempimento non è più attivo o è cambiato. Nessuna eliminazione è stata eseguita.",
              }),
            },
          },
        },
      };
    const currentIds = queryAll(
      "SELECT id FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? ORDER BY id",
      [ctx25.action.clientId, ctx25.action.adempimentoId, ctx25.action.year],
    ).map((row) => Number(row.id));
    if (JSON.stringify(currentIds) !== JSON.stringify(ctx25.action.expectedIds))
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "I periodi assegnati sono cambiati dopo la richiesta. Nessuna eliminazione è stata eseguita; prepara di nuovo l’operazione.",
              }),
            },
          },
        },
      };
    const result = adempimentiRepository.eliminaAdempimentiDaClienti(
      [ctx25.action.adempimentoId],
      [ctx25.action.clientId],
      ctx25.action.year,
    );
    ctx26.message = `${result.eliminati} periodi di “${ctx25.action.adempimentoName}” per ${ctx25.action.clientName} spostati nel cestino.`;
    ctx25.req.app.get("io")?.emit("broadcast:clienti_updated");
    ctx25.req.app.get("io")?.emit("broadcast:scadenzario_updated");
  } else {
    const esito33 = gestorePostCreateClient2DeleteNoteRestoreAllTrash(
      ctx25,
      ctx26,
    );
    if (esito33 && "v" in esito33) return { v: esito33.v };
  }
}

module.exports = { gestorePostCreateClient2DeleteNoteDeleteAdempimento };
