const { queryAll, queryOne } = require("../../config/database");
const clientiRepository = require("../../repositories/clientiRepository");
const appuntiRepository = require("../../repositories/appuntiRepository");
const adempimentiRepository = require("../../repositories/adempimentiRepository");
const paginaBiancaRepository = require("../../repositories/paginaBiancaRepository");
const {
  gestorePostCreateClient2AssignAdempimento,
} = require("./gestore-post-create-client2-assign-adempimento");

function gestorePostCreateClient2(ctx26, ctx25) {
  if (ctx25.action.operation === "create_client") {
    const category = queryOne("SELECT id FROM tipologie_cliente WHERE id = ?", [
      ctx25.action.categoryId,
    ]);
    if (!category)
      return {
        v: {
          v: ctx25.res.status(409).json({
            error:
              "La tipologia selezionata non è più disponibile. Nessun cliente è stato creato.",
          }),
        },
      };
    const subcategory = ctx25.action.subcategoryId
      ? queryOne(
          "SELECT id FROM sottotipologie WHERE id = ? AND id_tipologia = ?",
          [ctx25.action.subcategoryId, ctx25.action.categoryId],
        )
      : null;
    if (ctx25.action.subcategoryId && !subcategory)
      return {
        v: {
          v: ctx25.res.status(409).json({
            error:
              "La sottocategoria selezionata non è più disponibile. Nessun cliente è stato creato.",
          }),
        },
      };
    const id = clientiRepository.createCliente({
      nome: ctx25.action.name,
      id_tipologia: ctx25.action.categoryId,
      id_sottotipologia: ctx25.action.subcategoryId || null,
      col2_value: ctx25.action.col2_value || null,
      col3_value: ctx25.action.col3_value || null,
      periodicita: ctx25.action.periodicita || null,
      anno: ctx25.action.year,
      contabilita: ctx25.action.contabilita ? 1 : 0,
    });
    ctx26.message = `Cliente “${ctx25.action.name}” creato con la classificazione completa (sottocategoria, regime, periodicità e contabilità).`;
    ctx25.req.app.get("io")?.emit("broadcast:clienti_updated");
  } else if (ctx25.action.operation === "create_note") {
    if (
      ctx25.action.clientId &&
      !queryOne("SELECT id FROM clienti WHERE id = ? AND attivo = 1", [
        ctx25.action.clientId,
      ])
    ) {
      return {
        v: {
          v: ctx25.res.status(409).json({
            error:
              "Il cliente associato non è più attivo. Nessuna scadenza è stata creata.",
          }),
        },
      };
    }
    const id = appuntiRepository.createAppunto({
      titolo: ctx25.action.title,
      contenuto: ctx25.action.content,
      id_cliente: ctx25.action.clientId,
      data_scadenza: ctx25.action.dueDate,
      priorita: ctx25.action.priority,
      completato: 0,
    });
    ctx26.message = `Scadenza “${ctx25.action.title}” creata.`;
    ctx25.req.app.get("io")?.emit("broadcast:appunti_updated");
  } else if (ctx25.action.operation === "create_document") {
    if (
      ctx25.action.clientId &&
      !queryOne("SELECT id FROM clienti WHERE id = ? AND attivo = 1", [
        ctx25.action.clientId,
      ])
    ) {
      return {
        v: {
          v: ctx25.res.status(409).json({
            error:
              "Il cliente associato non è più attivo. Nessuna nota è stata creata.",
          }),
        },
      };
    }
    const id = paginaBiancaRepository.createPaginaBianca({
      tipo: ctx25.action.type,
      titolo: ctx25.action.title || null,
      contenuto: ctx25.action.content || null,
      id_cliente: ctx25.action.clientId,
    });
    ctx26.message = `Nota ${ctx25.action.type === "studio" ? "dello studio" : "cliente"} creata${ctx25.action.title ? `: “${ctx25.action.title}”` : ""}.`;
    ctx25.req.app.get("io")?.emit("broadcast:pagina_bianca_updated");
  } else if (ctx25.action.operation === "create_adempimento") {
    const duplicate = queryOne(
      "SELECT id FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) LIMIT 1",
      [ctx25.action.name],
    );
    if (duplicate)
      return {
        v: {
          v: ctx25.res.status(409).json({
            error: `È già presente un adempimento attivo chiamato “${ctx25.action.name}”. Nessuna modifica è stata applicata.`,
          }),
        },
      };
    const created = adempimentiRepository.createAdempimentoPersonalizzato({
      nome: ctx25.action.name,
      descrizione: ctx25.action.description || undefined,
      scadenza_tipo: ctx25.action.type,
      is_contabilita: ctx25.action.kind === "contabilita" ? 1 : 0,
      is_checkbox: ctx25.action.kind === "checkbox" ? 1 : 0,
      is_text_only: ctx25.action.kind === "testo" ? 1 : 0,
      has_rate: ctx25.action.kind === "rate" ? 1 : 0,
      genera_immediatamente: false,
    });
    ctx26.message = `Adempimento “${ctx25.action.name}” creato (${ctx25.action.type}, codice ${created.codice}). Non è stato assegnato ai clienti.`;
    ctx25.req.app.get("io")?.emit("broadcast:adempimenti_updated");
  } else {
    const esito35 = gestorePostCreateClient2AssignAdempimento(ctx25, ctx26);
    if (esito35 && "v" in esito35) return esito35.v;
  }
}

function gestorePostCreateClientParte3(ctx26, ctx25) {
  return { v: { v: ctx25.res.json({ message: ctx26.message }) } };
}

module.exports = { gestorePostCreateClient2, gestorePostCreateClientParte3 };
