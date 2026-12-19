/** Navigazione, riepiloghi e ricerche. */
const { citato } = require("./archivio");
const { semplice, traVirgolette, pulisci, annoDa } = require("./testo");

const PAGINE = [
  ["scadenzario_globale", "vista globale|scadenzario globale|globale"],
  ["scadenzario", "scadenzario|scadenziario"],
  ["sintesi", "sintesi"],
  ["appunti", "scadenze (?:dello |di )?studio|appunti|promemoria"],
  ["pagina_bianca", "note e documenti|pagina bianca|note|documenti"],
  ["dashboard", "dashboard|home|pagina iniziale|inizio"],
  ["clienti", "clienti"],
  ["adempimenti", "adempimenti"],
  ["tipologie", "tipologie(?: clienti)?"],
  ["cestino", "cestino"],
  ["scorciatoie", "scorciatoie"],
];

// l'ordine conta: le voci più specifiche vengono prima
const ENTITA = [
  ["cestino", /\bcestino\b|\beliminati\b/],
  ["sottotipologie", /\bsottotipologi[ae]\b/],
  ["configurazioni", /\bconfigurazion[ei]\b/],
  ["tipologie", /\btipologi[ae]\b|\bregimi\b/],
  ["appunti", /\bappunt[oi]\b|\bpromemoria\b|scadenz[ae] (dello |di )?studio/],
  ["note", /\bnot[ae]\b|\bdocument[oi]\b/],
  [
    "adempimenti",
    /(catalogo|elenco|tipi di) adempiment|adempimenti disponibili/,
  ],
  [
    "scadenze",
    /\bscadenz[ae]\b|\badempiment[oi]\b|\bda fare\b|\bapert[ie]\b|\bin corso\b|\bcompletat[ie]\b/,
  ],
  [
    "clienti",
    /\bclient[ei]\b|partita iva|codice fiscale|\bemail\b|\btelefono\b|\biban\b|\bpec\b/,
  ],
];

const VUOTE = new Set(
  (
    "mostra mostrami mostrare cerca cercami cercare trova trovami trovare elenca elenco lista vedi vedere fammi dammi voglio vorrei puoi quali quale sono che ci c e il lo la le gli i l un uno una di del dello della dei degli delle d da dal a al allo alla ai in nel nella con per su sul sulla tra fra mi me ancora tutti tutte tutto ogni chiamato chiamata nome " +
    "cliente clienti scadenza scadenze scadenzario adempimento adempimenti appunto appunti promemoria nota note documento documenti tipologia tipologie sottotipologia sottotipologie configurazione configurazioni regime regimi cestino eliminati elemento elementi studio catalogo disponibili assegnati tipi " +
    "fare aperto aperti aperte corso completato completati completata completate solo testo attivi attivo inattivi archiviati anno quest questo corrente scorso prossimo riepilogo riepiloga scheda dati informazioni partita iva codice fiscale email telefono iban pec apri"
  ).split(" "),
);

function navigazione(t) {
  const verbo =
    /^(?:apri|aprimi|vai|portami|torna)(?: (?:a|al|alla|alle|allo|in|nel|nella|su|sulla))?(?: (?:la|il|le|lo|i))?(?: (?:pagina|sezione))?(?: (?:di|del|delle|dei))? /;
  const soggetto = t
    .replace(verbo, "")
    .replace(/^(?:la )?(?:pagina|sezione) /, "");
  const pagina = PAGINE.find(([, parole]) =>
    new RegExp(`^(?:${parole})$`).test(soggetto),
  );
  return pagina ? pagina[0] : null;
}

function stato(t) {
  if (/\bcompletat/.test(t)) return "completato";
  if (/\bin corso\b/.test(t)) return "in_corso";
  if (/\bda fare\b/.test(t)) return "da_fare";
  if (/\bapert|\bin sospeso\b/.test(t)) return "aperti";
  return null;
}

/** Ciò che resta tolte le parole di servizio è il termine da cercare. */
function termine(text) {
  if (traVirgolette(text)) return traVirgolette(text);
  return pulisci(
    text
      .split(/[\s’']+/)
      .filter((parola) => {
        const s = semplice(parola);
        return s && !VUOTE.has(s) && !/^20\d{2}$/.test(s);
      })
      .join(" "),
  );
}

function ricerca(text) {
  const t = semplice(text);
  let entity = ENTITA.find(([, regex]) => regex.test(t))?.[0] || null;
  const nome = citato("cliente", text) || citato("adempimento", text);
  // "scadenze di Rossi" o "adempimenti IVA" riguardano le assegnazioni
  if (entity === "adempimenti" && citato("cliente", text)) entity = "scadenze";
  const searchTerm = nome || termine(text);
  if (!entity) {
    if (!searchTerm) return null;
    entity = "clienti";
  }
  return {
    kind: "search",
    entity,
    searchTerm,
    status: stato(t),
    year: annoDa(text),
    activeOnly: /inattiv|archiviat|anche non attiv/.test(t) ? false : null,
    soloNome: !ENTITA.some(([, regex]) => regex.test(t)),
  };
}

module.exports = { navigazione, ricerca, termine };
