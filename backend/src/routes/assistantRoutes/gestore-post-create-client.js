const {
  gestorePostCreateClientParte1,
  gestorePostParte1,
} = require("./gestore-post-parte1");
const {
  gestorePostCreateClient2,
  gestorePostCreateClientParte3,
} = require("./gestore-post-create-client2");
const { router, pendingActions } = require("./router");
const { cleanInput } = require("./search-data-parte3");
const { applicaSetStato } = require("../../assistant/azioni");
const { requireSameOrigin } = require("./intent-schema");

function gestorePostCreateClient(ctx25) {
  try {
    const ctx26 = {};
    gestorePostCreateClientParte1(ctx26, ctx25);
    const esito18 = gestorePostCreateClient2(ctx26, ctx25);
    if (esito18 && "v" in esito18) return esito18.v;
    const esito19 = gestorePostCreateClientParte3(ctx26, ctx25);
    if (esito19 && "v" in esito19) return esito19.v;
  } catch (error) {
    console.error(
      "[assistant] Operazione confermata non riuscita:",
      error.message,
    );
    const duplicate = String(error.message).includes("NOME_DUPLICATO");
    return {
      v: ctx25.res.status(duplicate ? 409 : 400).json({
        error: duplicate
          ? "Esiste già un cliente attivo con quel nome; non è stato creato un duplicato."
          : "Non è stato possibile completare l’operazione. Controlla i dati nella sezione del gestionale e riprova.",
      }),
    };
  }
}

router.post("/assistant/confirm", requireSameOrigin, (req, res) => {
  // cambio di stato di un adempimento assegnato (operazione aggiunta dal motore locale)
  const token = cleanInput(req.body?.token, 100);
  const azione = pendingActions.get(token);
  if (
    azione &&
    azione.expiresAt > Date.now() &&
    azione.operation === "set_status"
  ) {
    pendingActions.delete(token);
    try {
      const message = applicaSetStato(azione);
      req.app
        .get("io")
        ?.emit("broadcast:scadenzario_updated", {
          id_cliente: azione.clienteId,
          anno: azione.anno,
        });
      return res.json({ message });
    } catch (error) {
      console.error("[assistant] Cambio stato non riuscito:", error.message);
      return res
        .status(409)
        .json({
          error:
            "Non ho potuto cambiare lo stato: i periodi non esistono più. Controlla lo Scadenzario cliente.",
        });
    }
  }
  const ctx25 = { req: req, res: res };
  const esito16 = gestorePostParte1(ctx25);
  if (esito16 && "v" in esito16) return esito16.v;
  const esito17 = gestorePostCreateClient(ctx25);
  if (esito17 && "v" in esito17) return esito17.v;
});

module.exports = { gestorePostCreateClient };
