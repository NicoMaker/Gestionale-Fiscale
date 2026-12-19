/**
 * Richieste di eliminazione e ripristino. I nomi vengono passati così come sono
 * scritti: chi prepara l'azione accetta solo corrispondenze esatte.
 */
const { coppia } = require("./archivio");
const { pulisci, traVirgolette, annoDa, semplice } = require("./testo");

const ARTICOLI = /^(?:(?:il|lo|la|l|i|gli|le|un|una)[\s'’]+)/i;
const nome = (value) => traVirgolette(value) || pulisci(value);

function dalCestino(operation, resto) {
  const soggetto = pulisci(
    resto
      .replace(/\s*\b(?:dal|nel)\s+cestino\b/i, "")
      .replace(/^(?:l[\s'’]+)?elemento\s+/i, ""),
  );
  const id = soggetto.match(/^(?:id|numero|n\.?)?\s*(\d+)$/i);
  return id
    ? { operation, targetId: Number(id[1]) }
    : { operation, targetName: nome(soggetto) };
}

/** "titolo di Cliente" → titolo e cliente separati */
function conCliente(operation, resto) {
  const match = resto.match(/^(.*?)\s+(?:del cliente|di|per)\s+(.+)$/i);
  return match && !traVirgolette(match[2])
    ? { operation, noteTitle: nome(match[1]), targetName: pulisci(match[2]) }
    : { operation, noteTitle: nome(resto) };
}

function assegnazioneOAdempimento(resto) {
  const year = annoDa(resto);
  const testo = pulisci(
    resto.replace(/\s*(?:per\s+il|del|nel|anno)?\s*\b20\d{2}\b/i, ""),
  );
  const parti = coppia(testo);
  return parti
    ? {
        operation: "delete_assignment",
        adempimentoName: parti.adempimento,
        targetName: parti.cliente,
        year,
      }
    : { operation: "delete_adempimento", adempimentoName: nome(testo) };
}

function rimozione(text) {
  const t = semplice(text);
  if (/^(svuota|svuotare)\b.*\bcestino\b/.test(t))
    return { operation: "empty_trash" };
  if (/^ripristina(re)? (tutto|tutti)\b/.test(t))
    return { operation: "restore_all_trash" };

  const ripristina = text.match(/^ripristina(?:re)?\s+(.+)$/i);
  if (ripristina)
    return dalCestino("restore_trash", ripristina[1].replace(ARTICOLI, ""));

  const elimina = text.match(
    /^(?:elimina|eliminare|cancella|cancellare|rimuovi|rimuovere)\s+(.+)$/i,
  );
  if (!elimina) return null;
  let resto = elimina[1].replace(ARTICOLI, "");
  if (/\bdal cestino\b|\bdefinitivamente\b/i.test(resto)) {
    return dalCestino(
      "delete_trash_item",
      resto.replace(/\s*\bdefinitivamente\b\s*/i, " ").trim(),
    );
  }

  const oggetto = resto.match(
    /^(cliente|scadenza(?:\s+(?:dello|di)\s+studio)?|appunto|promemoria|nota|adempimento)\s+(.+)$/i,
  );
  if (!oggetto) return { operation: null };
  const tipo = oggetto[1].toLowerCase().split(" ")[0];
  resto = oggetto[2];
  if (tipo === "cliente")
    return { operation: "delete_client", targetName: nome(resto) };
  if (tipo === "nota") return conCliente("delete_document", resto);
  if (tipo === "adempimento") return assegnazioneOAdempimento(resto);
  return conCliente("delete_note", resto);
}

module.exports = { rimozione };
