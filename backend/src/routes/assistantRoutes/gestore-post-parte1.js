const { router, pageOptions, pendingActions } = require("./router");
const { requireSameOrigin, limitRequests } = require("./intent-schema");
const { cleanInput } = require("./search-data-parte3");
const {
  prepareAction,
  createProposal,
} = require("./prepare-action-delete-adempimento-parte3");
const { analizza } = require("../../assistant/nlu");
const { pulisciFiltri } = require("../../assistant/ricerca");

/**
 * POST /api/assistant/message
 * L'assistente funziona tutto in locale: il testo viene interpretato dal motore
 * interno (src/assistant) e i dati vengono letti dal database del gestionale.
 */
router.post(
  "/assistant/message",
  requireSameOrigin,
  limitRequests,
  (req, res) => {
    const text = cleanInput(req.body?.text, 2000);
    if (!text) return res.status(400).json({ error: "Scrivi una richiesta." });
    try {
      const out = analizza(text, {
        ultimiFiltri: pulisciFiltri(req.body?.ultimiFiltri),
        currentPage: req.body?.currentPage,
      });
      const risposta = { reply: out.reply || "" };
      if (out.result) risposta.result = out.result;
      if (out.guida) risposta.guida = out.guida;
      if (out.apriManuale) risposta.apriManuale = true;
      if (out.suggerimenti) risposta.suggerimenti = out.suggerimenti;
      if (out.apri) {
        const a = out.apri;
        risposta.apri = {
          tipi: Array.isArray(a.tipi)
            ? a.tipi.filter((x) => typeof x === "string").slice(0, 4)
            : [],
          clienteIds: Array.isArray(a.clienteIds)
            ? a.clienteIds.map(Number).filter(Number.isInteger).slice(0, 500)
            : [],
          mancanti: Boolean(a.mancanti),
        };
      }
      if (out.navigate && pageOptions.includes(out.navigate.page))
        risposta.navigate = out.navigate;

      if (out.intent) {
        const prepared = prepareAction(out.intent);
        if (!prepared || prepared.error)
          return res.json({
            reply:
              prepared?.error ||
              "Questa operazione non è disponibile dall’assistente: usa la sezione interessata.",
          });
        risposta.reply =
          "Controlla i dettagli e conferma solo se sono corretti.";
        risposta.proposal = createProposal(prepared);
      } else if (out.azioneEsterna) {
        const { description, ...action } = out.azioneEsterna;
        risposta.reply =
          "Controlla i dettagli e conferma solo se sono corretti.";
        risposta.proposal = createProposal({ description, action });
      }
      return res.json(risposta);
    } catch (error) {
      console.error("[assistant] Errore nella richiesta:", error);
      return res
        .status(500)
        .json({
          error:
            "Qualcosa non ha funzionato nell’assistente. Riprova con una frase più semplice.",
        });
    }
  },
);

function gestorePostParte1(ctx25) {
  const token = cleanInput(ctx25.req.body?.token, 100);
  ctx25.action = pendingActions.get(token);
  if (!ctx25.action || ctx25.action.expiresAt <= Date.now()) {
    pendingActions.delete(token);
    return {
      v: ctx25.res.status(410).json({
        error: "La conferma è scaduta. Prepara di nuovo l’operazione.",
      }),
    };
  }
  pendingActions.delete(token);
}

function gestorePostCreateClientParte1(ctx26, ctx25) {
  ctx26.message = undefined;
}

module.exports = { gestorePostParte1, gestorePostCreateClientParte1 };
