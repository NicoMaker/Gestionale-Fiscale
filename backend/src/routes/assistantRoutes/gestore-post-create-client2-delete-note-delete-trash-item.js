const { queryAll, queryOne } = require("../../config/database");
const cestinoRepository = require("../../repositories/cestinoRepository");
const {
  fingerprintTrashItem,
  getTrashItemLabel,
} = require("./search-data-parte3");

function gestorePostCreateClient2DeleteNoteDeleteTrashItem(ctx25, ctx26) {
  if (ctx25.action.operation === "delete_trash_item") {
    const item = cestinoRepository.getCestinoItem(ctx25.action.id);
    if (
      !item ||
      item.tabella !== ctx25.action.table ||
      Number(item.record_id) !== Number(ctx25.action.recordId) ||
      fingerprintTrashItem(item) !== ctx25.action.fingerprint
    ) {
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "L’elemento è cambiato o non è più nel cestino. Nessuna eliminazione definitiva è stata eseguita.",
              }),
            },
          },
        },
      };
    }
    cestinoRepository.eliminaDalCestino(ctx25.action.id);
    ctx25.req.app.get("io")?.emit("broadcast:cestino_updated");
    ctx26.message = `“${getTrashItemLabel(item)}” è stato eliminato definitivamente dal cestino.`;
  } else if (ctx25.action.operation === "empty_trash") {
    const currentIds = queryAll("SELECT id FROM cestino ORDER BY id").map(
      (row) => Number(row.id),
    );
    if (
      JSON.stringify(currentIds) !== JSON.stringify(ctx25.action.expectedIds)
    ) {
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "Il contenuto del cestino è cambiato dopo la richiesta. Nessun elemento è stato eliminato; prepara di nuovo l’operazione.",
              }),
            },
          },
        },
      };
    }
    const count = cestinoRepository.svuotaCestino();
    ctx25.req.app.get("io")?.emit("broadcast:cestino_updated");
    ctx26.message = `Cestino svuotato: ${count} ${count === 1 ? "elemento eliminato" : "elementi eliminati"} definitivamente.`;
  } else {
    return {
      v: {
        v: {
          v: {
            v: ctx25.res
              .status(400)
              .json({ error: "Operazione non supportata." }),
          },
        },
      },
    };
  }
}

module.exports = { gestorePostCreateClient2DeleteNoteDeleteTrashItem };
