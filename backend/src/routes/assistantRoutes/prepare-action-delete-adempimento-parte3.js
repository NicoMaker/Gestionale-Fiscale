const crypto = require("crypto");
const {
  prepareActionDeleteAdempimento2,
} = require("./prepare-action-delete-adempimento2");
const {
  prepareActionRestoreAllTrash,
} = require("./prepare-action-restore-all-trash");
const {
  prepareActionCreateClient,
} = require("./prepare-action-create-adempimento");
const {
  prepareActionAssignAdempimento,
} = require("./prepare-action-delete-document");
const {
  pendingActions,
  ACTION_TTL_MS,
  router,
  searchMoreSchema,
} = require("./router");
const { requireSameOrigin, limitRequests } = require("./intent-schema");
const { eseguiRicerca, pulisciFiltri } = require("../../assistant/ricerca");

function prepareActionDeleteAdempimentoParte3(ctx32) {
  return {
    v: {
      v: {
        error:
          "Questa modifica non è disponibile dall’assistente. Apri la sezione interessata per completarla.",
      },
    },
  };
}

function prepareActionDeleteAdempimento(ctx24) {
  const ctx32 = { ctx24: ctx24 };
  const esito28 = prepareActionDeleteAdempimento2(ctx32);
  if (esito28 && "v" in esito28) return esito28.v;
  const esito29 = prepareActionRestoreAllTrash(ctx32);
  if (esito29 && "v" in esito29) return esito29.v;
  const esito30 = prepareActionDeleteAdempimentoParte3(ctx32);
  if (esito30 && "v" in esito30) return esito30.v;
}

function prepareAction(intent) {
  const ctx24 = { intent: intent };
  const esito13 = prepareActionCreateClient(ctx24);
  if (esito13 && "v" in esito13) return esito13.v;
  const esito14 = prepareActionAssignAdempimento(ctx24);
  if (esito14 && "v" in esito14) return esito14.v;
  const esito15 = prepareActionDeleteAdempimento(ctx24);
  if (esito15 && "v" in esito15) return esito15.v;
}

function createProposal(prepared) {
  const token = crypto.randomBytes(32).toString("base64url");
  pendingActions.set(token, {
    ...prepared.action,
    expiresAt: Date.now() + ACTION_TTL_MS,
  });
  return {
    token,
    description: prepared.description,
    destructive:
      prepared.action.operation.startsWith("delete_") ||
      prepared.action.operation === "empty_trash",
    permanent: ["delete_trash_item", "empty_trash"].includes(
      prepared.action.operation,
    ),
    expiresInSeconds: ACTION_TTL_MS / 1000,
  };
}

router.post(
  "/assistant/search-more",
  requireSameOrigin,
  limitRequests,
  (req, res) => {
    const parsed = searchMoreSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: "Criteri di ricerca non validi." });
    try {
      const { offset, ...resto } = parsed.data;
      const filtri = pulisciFiltri(resto);
      if (!filtri)
        return res
          .status(400)
          .json({ error: "Criteri di ricerca non validi." });
      return res.json({ result: eseguiRicerca(filtri, offset) });
    } catch (error) {
      console.error(
        "[assistant] Errore nel caricamento dei risultati:",
        error.message,
      );
      return res.status(500).json({
        error: "Non riesco a caricare altri risultati in questo momento.",
      });
    }
  },
);

module.exports = {
  prepareActionDeleteAdempimentoParte3,
  prepareActionDeleteAdempimento,
  prepareAction,
  createProposal,
};
