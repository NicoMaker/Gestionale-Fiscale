const cestinoRepository = require("../../repositories/cestinoRepository");
const cestinoRestoreService = require("../../services/cestinoRestoreService");
const { fingerprintTrashItem } = require("./search-data-parte3");
const {
  gestorePostCreateClient2DeleteNoteRestoreTrash,
} = require("./gestore-post-create-client2-delete-note-restore-trash");

function gestorePostCreateClient2DeleteNoteRestoreAllTrash(ctx25, ctx26) {
  if (ctx25.action.operation === "restore_all_trash") {
    const items = ctx25.action.expectedItems.map((expected) =>
      cestinoRepository.getCestinoItem(expected.id),
    );
    if (
      items.some(
        (item, index) =>
          !item ||
          fingerprintTrashItem(item) !==
            ctx25.action.expectedItems[index].fingerprint,
      )
    ) {
      return {
        v: {
          v: {
            v: {
              v: ctx25.res.status(409).json({
                error:
                  "Il contenuto del cestino è cambiato dopo la richiesta. Nessun elemento è stato ripristinato; prepara di nuovo l’operazione.",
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
    let restoredCount = 0;
    let failedCount = 0;
    for (const item of items) {
      try {
        const restored = cestinoRestoreService.restoreItem(io, item);
        if (restored) {
          cestinoRepository.eliminaDalCestino(item.id);
          restoredCount += 1;
        } else {
          failedCount += 1;
        }
      } catch {
        failedCount += 1;
      }
    }
    io.emit("broadcast:cestino_updated");
    ctx26.message = `Ripristinati ${restoredCount} ${restoredCount === 1 ? "elemento" : "elementi"}; ${failedCount} ${failedCount === 1 ? "elemento è rimasto" : "elementi sono rimasti"} nel cestino perché i controlli non sono stati superati.`;
  } else {
    const esito32 = gestorePostCreateClient2DeleteNoteRestoreTrash(
      ctx25,
      ctx26,
    );
    if (esito32 && "v" in esito32) return { v: esito32.v };
  }
}

module.exports = { gestorePostCreateClient2DeleteNoteRestoreAllTrash };
