const { queryAll, queryOne } = require("../../config/database");
const appuntiRepository = require("../../repositories/appuntiRepository");
const paginaBiancaRepository = require("../../repositories/paginaBiancaRepository");
const { normalize } = require("./intent-schema");
const {
  gestorePostCreateClient2DeleteNoteDeleteAdempimento,
} = require("./gestore-post-create-client2-delete-note-delete-adempimento");

function gestorePostCreateClient2DeleteNote(ctx25, ctx26) {
  if (ctx25.action.operation === "delete_note") {
    const note = queryOne("SELECT id, titolo FROM appunti WHERE id = ?", [
      ctx25.action.id,
    ]);
    if (!note || normalize(note.titolo) !== normalize(ctx25.action.title))
      return {
        v: {
          v: {
            v: ctx25.res.status(409).json({
              error:
                "La scadenza non è più presente o è cambiata. Nessuna eliminazione è stata eseguita.",
            }),
          },
        },
      };
    appuntiRepository.deleteAppunto(ctx25.action.id);
    ctx26.message = `Scadenza “${note.titolo}” spostata nel cestino.`;
    ctx25.req.app.get("io")?.emit("broadcast:appunti_updated");
  } else if (ctx25.action.operation === "delete_document") {
    const note = queryOne("SELECT id, titolo FROM pagina_bianca WHERE id = ?", [
      ctx25.action.id,
    ]);
    if (
      !note ||
      normalize(note.titolo || "senza titolo") !== normalize(ctx25.action.title)
    )
      return {
        v: {
          v: {
            v: ctx25.res.status(409).json({
              error:
                "La nota non è più presente o è cambiata. Nessuna eliminazione è stata eseguita.",
            }),
          },
        },
      };
    paginaBiancaRepository.deletePaginaBianca(ctx25.action.id);
    ctx26.message = `Nota “${note.titolo || "senza titolo"}” spostata nel cestino.`;
    ctx25.req.app.get("io")?.emit("broadcast:pagina_bianca_updated");
  } else {
    const esito34 = gestorePostCreateClient2DeleteNoteDeleteAdempimento(
      ctx25,
      ctx26,
    );
    if (esito34 && "v" in esito34) return esito34.v;
  }
}

module.exports = { gestorePostCreateClient2DeleteNote };
