const { router, pageOptions, pendingActions } = require("./router");
const { requireSameOrigin, limitRequests } = require("./intent-schema");
const { cleanInput, searchData, getReport } = require("./search-data-parte3");
const { interpretMessage, prepareAction, createProposal } = require("./prepare-action-delete-adempimento-parte3");

router.post(
  "/assistant/message",
  requireSameOrigin,
  limitRequests,
  async (req, res) => {
    const text = cleanInput(req.body?.text, 2000);
    if (!text) return res.status(400).json({ error: "Scrivi una richiesta." });
    if (req.body?.consent !== true)
      return res.status(403).json({
        error: "Consenti l’elaborazione del testo prima di usare l’assistente.",
      });
    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .filter((item) => item && ["user", "assistant"].includes(item.role))
          .slice(-6)
          .map((item) => ({
            role: item.role,
            content: cleanInput(item.content, 500),
          }))
      : [];
    const currentPage = pageOptions.includes(req.body?.currentPage)
      ? req.body.currentPage
      : "";

    try {
      const intent = await interpretMessage(text, history, currentPage);
      if (
        intent.kind === "navigate" &&
        intent.page &&
        pageOptions.includes(intent.page)
      ) {
        return res.json({
          reply: intent.reply || `Apro la sezione ${intent.page}.`,
          navigate: intent.page,
        });
      }
      if (intent.kind === "search" && intent.entity) {
        const result = searchData(intent);
        return res.json({
          reply: `${result.rows.length ? `Ho trovato ${result.rows.length}${result.truncated ? " o più" : ""} risultati.` : "Non ho trovato risultati con questi criteri."}`,
          result,
        });
      }
      if (intent.kind === "report") {
        return res.json({
          reply:
            "Ecco il riepilogo calcolato sui dati presenti nel gestionale.",
          result: getReport(intent.year),
        });
      }
      if (intent.kind === "prepare_action" && intent.operation) {
        const prepared = prepareAction(intent);
        if (prepared.error) return res.json({ reply: prepared.error });
        return res.json({
          reply: "Controlla i dettagli e conferma solo se sono corretti.",
          proposal: createProposal(prepared),
        });
      }
      return res.json({
        reply:
          intent.reply ||
          "Posso aiutarti a trovare dati, aprire una sezione o preparare alcune operazioni del gestionale.",
      });
    } catch (error) {
      console.error("[assistant] Errore nella richiesta:", error.message);
      const status = error.userMessage ? 503 : 502;
      const message =
        error.userMessage ||
        "Non ho capito la richiesta. Prova a scriverla in modo più semplice.";
      return res.status(status).json({ error: message });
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
