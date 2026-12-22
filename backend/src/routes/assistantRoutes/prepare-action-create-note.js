const { cleanInput } = require("./search-data-parte3");
const { findExactActiveClient } = require("./find-exact-active-client");

function prepareActionCreateNote(ctx30) {
  if (ctx30.ctx24.operation === "create_note") {
    const title = cleanInput(ctx30.ctx24.intent.noteTitle, 160);
    const content = cleanInput(ctx30.ctx24.intent.content, 4000);
    if (title.length < 2)
      return {
        v: { v: { error: "Dimmi un titolo per la scadenza dello studio." } },
      };
    if (
      ctx30.ctx24.intent.dueDate &&
      !/^\d{4}-\d{2}-\d{2}$/.test(ctx30.ctx24.intent.dueDate)
    ) {
      return {
        v: {
          v: {
            error: "La data di scadenza deve essere nel formato AAAA-MM-GG.",
          },
        },
      };
    }
    if (ctx30.ctx24.intent.dueDate) {
      const parsedDate = new Date(`${ctx30.ctx24.intent.dueDate}T00:00:00Z`);
      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== ctx30.ctx24.intent.dueDate
      ) {
        return { v: { v: { error: "La data indicata non è valida." } } };
      }
    }
    let clientId = null;
    let clientName = "";
    if (ctx30.ctx24.intent.targetName) {
      const client = findExactActiveClient(
        cleanInput(ctx30.ctx24.intent.targetName, 120),
      );
      if (!client)
        return {
          v: {
            v: {
              error: `Non trovo un cliente attivo con il nome esatto “${cleanInput(ctx30.ctx24.intent.targetName, 120)}”. Cerca prima il cliente e riprova.`,
            },
          },
        };
      clientId = client.id;
      clientName = client.nome;
    }
    const priority = ctx30.ctx24.intent.priority || "media";
    return {
      v: {
        v: {
          description: `Creare la scadenza “${title}”${clientName ? ` per ${clientName}` : ""}${ctx30.ctx24.intent.dueDate ? `, con data ${ctx30.ctx24.intent.dueDate}` : ""}. Priorità: ${priority}.`,
          action: {
            operation: ctx30.ctx24.operation,
            title,
            content,
            clientId,
            dueDate: ctx30.ctx24.intent.dueDate || null,
            priority,
          },
        },
      },
    };
  }

  if (ctx30.ctx24.operation === "create_document") {
    const title = cleanInput(ctx30.ctx24.intent.noteTitle, 200);
    const content = cleanInput(ctx30.ctx24.intent.content, 4000);
    const type = ctx30.ctx24.intent.documentType;
    if (!type)
      return {
        v: {
          v: {
            error:
              "Specifica se vuoi creare una nota dello studio o una nota cliente.",
          },
        },
      };
    if (!title && !content)
      return {
        v: {
          v: {
            error:
              "Per creare una nota inserisci almeno un titolo o un contenuto.",
          },
        },
      };
    let clientId = null;
    let clientName = "";
    if (type === "cliente") {
      const name = cleanInput(ctx30.ctx24.intent.targetName, 120);
      const client = findExactActiveClient(name);
      if (!client)
        return {
          v: {
            v: {
              error:
                "Per una nota cliente indicami il nome esatto di un cliente attivo. Nessuna nota è stata creata.",
            },
          },
        };
      clientId = client.id;
      clientName = client.nome;
    }
    return {
      v: {
        v: {
          description: `Creare la nota ${type === "studio" ? "dello studio" : `per ${clientName}`}${title ? ` “${title}”` : ""}.`,
          action: {
            operation: ctx30.ctx24.operation,
            type,
            title,
            content,
            clientId,
          },
        },
      },
    };
  }
}

module.exports = { prepareActionCreateNote };
