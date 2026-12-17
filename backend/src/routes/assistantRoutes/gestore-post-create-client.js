const { gestorePostCreateClientParte1, gestorePostParte1 } = require("./gestore-post-parte1");
const { gestorePostCreateClient2, gestorePostCreateClientParte3 } = require("./gestore-post-create-client2");
const { router } = require("./router");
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
  const ctx25 = { req: req, res: res };
  const esito16 = gestorePostParte1(ctx25);
  if (esito16 && "v" in esito16) return esito16.v;
  const esito17 = gestorePostCreateClient(ctx25);
  if (esito17 && "v" in esito17) return esito17.v;
});

module.exports = { gestorePostCreateClient };
