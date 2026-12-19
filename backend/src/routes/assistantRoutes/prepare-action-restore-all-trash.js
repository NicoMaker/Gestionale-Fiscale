const cestinoRepository = require("../../repositories/cestinoRepository");
const { RESTORABLE_TRASH_TABLES } = require("./router");
const {
  fingerprintTrashItem,
  cleanInput,
  getTrashItemLabel,
} = require("./search-data-parte3");
const { findTrashItem } = require("./find-trash-item");

function prepareActionRestoreAllTrash(ctx32) {
  if (ctx32.ctx24.operation === "restore_all_trash") {
    const items = cestinoRepository
      .getCestino()
      .filter((item) => RESTORABLE_TRASH_TABLES.has(item.tabella));
    if (!items.length)
      return {
        v: {
          v: { error: "Non ci sono elementi ripristinabili nel cestino." },
        },
      };
    return {
      v: {
        v: {
          description: `Ripristinare ${items.length} ${items.length === 1 ? "elemento" : "elementi"} compatibili presenti nel cestino. Il gestionale ricontrollerà i collegamenti e i vincoli prima di ripristinarli; gli elementi non validi resteranno nel cestino.`,
          action: {
            operation: ctx32.ctx24.operation,
            expectedItems: items.map((item) => ({
              id: Number(item.id),
              fingerprint: fingerprintTrashItem(item),
            })),
          },
        },
      },
    };
  }

  if (
    ctx32.ctx24.operation === "restore_trash" ||
    ctx32.ctx24.operation === "delete_trash_item"
  ) {
    const item = findTrashItem(ctx32.ctx24.intent);
    if (
      !item &&
      !ctx32.ctx24.intent.targetId &&
      !cleanInput(ctx32.ctx24.intent.targetName, 120)
    ) {
      return {
        v: {
          v: {
            error:
              "Indicami l’ID o il nome esatto dell’elemento presente nel cestino.",
          },
        },
      };
    }
    if (item?.ambiguous)
      return {
        v: {
          v: {
            error:
              "Ci sono più elementi con questo nome nel cestino. Cerca l’elemento e indicami il suo ID.",
          },
        },
      };
    if (!item)
      return {
        v: {
          v: {
            error:
              "Non trovo un elemento corrispondente nel cestino. Nessuna modifica è stata preparata.",
          },
        },
      };
    if (ctx32.ctx24.operation === "restore_trash") {
      if (!RESTORABLE_TRASH_TABLES.has(item.tabella))
        return {
          v: {
            v: {
              error: `Il gestionale non supporta il ripristino di elementi “${item.tabella}”.`,
            },
          },
        };
      return {
        v: {
          v: {
            description: `Ripristinare dal cestino “${getTrashItemLabel(item)}” (${item.tabella}, ID cestino ${item.id}). Il gestionale controllerà i collegamenti e i vincoli prima di completare il ripristino.`,
            action: {
              operation: ctx32.ctx24.operation,
              id: item.id,
              table: item.tabella,
              recordId: item.record_id,
              fingerprint: fingerprintTrashItem(item),
            },
          },
        },
      };
    }
    return {
      v: {
        v: {
          description: `Eliminare definitivamente dal cestino “${getTrashItemLabel(item)}” (${item.tabella}, ID cestino ${item.id}). Questa operazione non può essere annullata.`,
          action: {
            operation: ctx32.ctx24.operation,
            id: item.id,
            table: item.tabella,
            recordId: item.record_id,
            fingerprint: fingerprintTrashItem(item),
          },
        },
      },
    };
  }

  if (ctx32.ctx24.operation === "empty_trash") {
    const items = cestinoRepository.getCestino();
    if (!items.length)
      return { v: { v: { error: "Il cestino è già vuoto." } } };
    return {
      v: {
        v: {
          description: `Svuotare il cestino ed eliminare definitivamente ${items.length} ${items.length === 1 ? "elemento" : "elementi"}. Questa operazione non può essere annullata.`,
          action: {
            operation: ctx32.ctx24.operation,
            expectedIds: items
              .map((item) => Number(item.id))
              .sort((a, b) => a - b),
          },
        },
      },
    };
  }
}

module.exports = { prepareActionRestoreAllTrash };
