/**
 * Assistente interno: trasforma una frase in un'intenzione strutturata.
 * Funziona interamente nel gestionale, senza IA esterne né programmi aggiuntivi.
 */
const { creazione } = require("./creazioni");
const { rimozione } = require("./rimozioni");
const { navigazione, ricerca, termine } = require("./ricerche");
const { semplice, annoDa, pulisci } = require("./testo");

const AIUTO = [
  "Posso aiutarti così:",
  "• Apri clienti / vai alla vista globale",
  "• Riepilogo 2026",
  "• Adempimenti da fare di Mario Rossi",
  "• Cerca cliente Rossi",
  "• Crea cliente Mario Rossi tipologia PF",
  "• Crea scadenza Chiamare Rossi entro 15/01/2027 priorità alta",
  "• Crea nota studio Titolo: testo",
  "• Assegna NOME ADEMPIMENTO a NOME CLIENTE per il 2027",
  "• Completa appunto TITOLO",
  "• Elimina cliente NOME / ripristina NOME / svuota cestino",
  "Le modifiche vengono applicate solo dopo la tua conferma.",
].join("\n");

const risposta = (reply) => ({ kind: "reply", reply });

function interpreta(messaggio) {
  const text = pulisci(
    messaggio
      .replace(/\s+/g, " ")
      .replace(
        /^\s*(?:ciao|buongiorno|per favore|per piacere|mi |puoi |potresti |vorrei |voglio )+[\s,]*/i,
        "",
      ),
  )
    .replace(/[\s,]+(?:per favore|per piacere|grazie)$/i, "")
    .replace(/\.$/, "");
  const t = semplice(text);

  if (
    !t ||
    /^(aiuto|help|guida|esempi|cosa (sai|puoi) fare|come (si usa|funziona)|ciao|buongiorno|salve)\b/.test(
      t,
    )
  ) {
    return risposta(AIUTO);
  }
  if (/^(grazie|ok|va bene|perfetto)$/.test(t))
    return risposta("Prego! Scrivi pure la prossima richiesta.");

  const pagina = navigazione(t);
  if (pagina) return { kind: "navigate", page: pagina };

  const azione = rimozione(text) || creazione(text);
  if (azione) {
    return azione.operation
      ? { kind: "prepare_action", ...azione }
      : risposta(
          "Specifica cosa eliminare: cliente, scadenza, nota o adempimento, seguito dal nome esatto.",
        );
  }

  const chiedeNumeri =
    /\b(riepilog\w*|quant[ie]|statistiche|situazione|panoramica)\b/.test(t);
  if (
    chiedeNumeri &&
    !termine(
      text.replace(
        /\b(riepilog\w*|quant[ie]|statistiche|situazione|panoramica|gestionale|generale|totale|ho|abbiamo)\b/gi,
        "",
      ),
    )
  ) {
    return { kind: "report", year: annoDa(text) };
  }

  return (
    ricerca(
      text.replace(/\b(riepilog\w*|quant[ie]|ho|abbiamo)\b/gi, "").trim(),
    ) || risposta(AIUTO)
  );
}

module.exports = { interpreta, AIUTO };
