/** Richieste che creano, assegnano o completano qualcosa (sempre da confermare). */
const { esiste, coppia } = require("./archivio");
const { pulisci, traVirgolette, annoDa, estraiData } = require("./testo");

const CREA =
  "(?:crea|creare|aggiungi|aggiungere|inserisci|registra|nuovo|nuova)\\s+(?:(?:un|uno|una|il|la|l)[\\s'’]+)?(?:(?:nuovo|nuova)\\s+)?";
const comando = (oggetto) =>
  new RegExp(`^${CREA}(?:${oggetto})(?![a-zà-ù])\\s*(.*)$`, "i");

function cliente(resto) {
  const match = resto.match(
    /^(.*?)\s*(?:,|\bcon\b|\bcome\b)?\s*\b(?:(?:la\s+)?tipologia|tipo)\b\s*:?\s*(.+)$/i,
  );
  return {
    operation: "create_client",
    targetName: pulisci(match ? match[1] : resto),
    categoryName: match ? pulisci(match[2]) : "",
  };
}

function scadenza(resto) {
  const priorita = resto.match(
    /\s*,?\s*(?:con\s+)?priorit[aà]\s+(bassa|media|alta)/i,
  );
  const senzaPriorita = priorita ? resto.replace(priorita[0], "") : resto;
  const { data, resto: titoloECliente } = estraiData(senzaPriorita);
  let titolo = titoloECliente;
  let targetName = null;
  // "per Mario Rossi" è il cliente solo se quel cliente esiste davvero
  const per = titolo.match(/^(.*)\s+(?:per|del cliente|al cliente)\s+(.+)$/i);
  if (per && esiste("cliente", pulisci(per[2]))) {
    titolo = per[1];
    targetName = esiste("cliente", pulisci(per[2]));
  }
  return {
    operation: "create_note",
    noteTitle: traVirgolette(titolo) || pulisci(titolo),
    targetName,
    dueDate: data,
    priority: priorita ? priorita[1].toLowerCase() : null,
  };
}

/** "nota per Rossi: titolo" oppure "nota studio titolo: contenuto" */
function nota(resto) {
  const perCliente = resto.match(
    /^(?:per|del|di)\s+(?:(?:il\s+)?cliente\s+)?([^:]+):\s*(.+)$/i,
  );
  if (perCliente) {
    return {
      operation: "create_document",
      documentType: "cliente",
      targetName: pulisci(perCliente[1]),
      noteTitle: pulisci(perCliente[2]),
    };
  }
  const testo = resto.replace(/^(?:(?:dello|di|per lo)\s+)?studio\b\s*/i, "");
  const [titolo, ...contenuto] = testo.split(":");
  return {
    operation: "create_document",
    documentType: "studio",
    noteTitle: pulisci(titolo),
    content: pulisci(contenuto.join(":")),
  };
}

function adempimento(resto) {
  const match = resto.match(/\b(annuale|semestrale|trimestrale|mensile)\b/i);
  const nome = match
    ? resto
        .replace(match[0], "")
        .replace(/\s*(?:con\s+)?(?:periodicit[aà]|frequenza)\s*/i, " ")
    : resto;
  return {
    operation: "create_adempimento",
    adempimentoName: pulisci(nome),
    adempimentoType: match ? match[1].toLowerCase() : null,
  };
}

function assegnazione(resto) {
  const year = annoDa(resto);
  const testo = resto
    .replace(/\s*(?:per\s+il|per|nel|anno)?\s*\b20\d{2}\b/i, "")
    .replace(/^(?:l[\s'’]+)?(?:adempimento\s+)?/i, "");
  const parti = coppia(pulisci(testo)) || {
    adempimento: pulisci(testo),
    cliente: "",
  };
  return {
    operation: "assign_adempimento",
    adempimentoName: parti.adempimento,
    targetName: parti.cliente,
    year,
  };
}

function creazione(text) {
  const tipi = [
    ["cliente", cliente],
    ["scadenza(?:\\s+(?:dello|di)\\s+studio)?|promemoria|appunto", scadenza],
    ["nota", nota],
    ["adempimento", adempimento],
  ];
  for (const [oggetto, costruisci] of tipi) {
    const match = text.match(comando(oggetto));
    if (match) return costruisci(pulisci(match[1]));
  }
  const assegna = text.match(/^(?:assegna|assegnare|associa)\s+(.+)$/i);
  if (assegna) return assegnazione(assegna[1]);
  const completa = text.match(
    /^(?:completa|segna come completat[oa]|chiudi)\s+(?:(?:l[\s'’]+|la\s+|il\s+)?(?:appunto|scadenza|promemoria)\s+)?(.+)$/i,
  );
  if (completa)
    return {
      operation: "complete_note",
      noteTitle: traVirgolette(completa[1]) || pulisci(completa[1]),
    };
  return null;
}

module.exports = { creazione };
