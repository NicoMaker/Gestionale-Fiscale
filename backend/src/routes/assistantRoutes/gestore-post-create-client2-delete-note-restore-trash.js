const cestinoRepository = require("../../repositories/cestinoRepository");
const cestinoRestoreService = require("../../services/cestinoRestoreService");
const {
  fingerprintTrashItem,
  getTrashItemLabel,
} = require("./search-data-parte3");
const {
  gestorePostCreateClient2DeleteNoteDeleteTrashItem,
} = require("./gestore-post-create-client2-delete-note-delete-trash-item");

function gestorePostCreateClient2DeleteNoteRestoreTrash(ctx25, ctx26) {
  if (ctx25.action.operation === "restore_trash") {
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
                  "L’elemento è cambiato o non è più nel cestino. Nessun ripristino è stato eseguito.",
              }),
            },
          },
        },
      };
    }
    const io = ctx25.req.app.get("io");
    if (!io)
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(503).json({
                error:
                  "Il servizio di aggiornamento del gestionale non è disponibile. Nessun ripristino è stato eseguito.",
              }),
            },
          },
        },
      };
    const restored = cestinoRestoreService.restoreItem(io, item);
    if (!restored)
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "Il gestionale non supporta il ripristino di questo elemento.",
              }),
            },
          },
        },
      };
    cestinoRepository.eliminaDalCestino(ctx25.action.id);
    io.emit("broadcast:cestino_updated");
    ctx26.message = `“${getTrashItemLabel(item)}” è stato ripristinato dal cestino.`;
  } else {
    const esito31 = gestorePostCreateClient2DeleteNoteDeleteTrashItem(
      ctx25,
      ctx26,
    );
    if (esito31 && "v" in esito31) return { v: esito31.v };
  }
}

module.exports = { gestorePostCreateClient2DeleteNoteRestoreTrash };
