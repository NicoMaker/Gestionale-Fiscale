/** Funzioni di testo per capire le richieste in italiano, senza servizi esterni. */
const MESI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

/** Minuscole, senza accenti e senza punteggiatura: serve solo per confrontare. */
function semplice(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9/&.-]+/g, " ")
    .replace(/\.(?=\s|$)/g, "")
    .trim();
}

/** Testo tra virgolette, se presente. */
function traVirgolette(text) {
  const match = text.match(/["“«]([^"”»]+)["”»]/);
  return match ? match[1].trim() : "";
}

/** Toglie virgolette e punteggiatura ai bordi di un nome scritto dall'utente. */
function pulisci(value) {
  return String(value || "")
    .trim()
    .replace(/^[\s"“«:,-]+|[\s"”»:,;!?]+$/g, "")
    .trim();
}

function annoDa(text, oggi = new Date()) {
  const anno = text.match(/\b(20\d{2})\b/);
  if (anno) return Number(anno[1]);
  const t = semplice(text);
  if (/anno scorso|scorso anno/.test(t)) return oggi.getFullYear() - 1;
  if (/anno prossimo|prossimo anno/.test(t)) return oggi.getFullYear() + 1;
  if (/quest anno|questo anno|anno corrente/.test(t)) return oggi.getFullYear();
  return null;
}

const due = (n) => String(n).padStart(2, "0");
const iso = (d) =>
  `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;

/** Riconosce una data e la toglie dal testo: 15/01/2027, 2027-01-15, 15 gennaio, oggi, domani. */
function estraiData(text, oggi = new Date()) {
  const prefisso =
    "(?:\\s+(?:entro(?:\\s+il)?|per\\s+il|il|del|in\\s+data))?\\s*";
  const formati = [
    [
      new RegExp(`${prefisso}\\b(\\d{4})-(\\d{2})-(\\d{2})\\b`, "i"),
      (m) => `${m[1]}-${m[2]}-${m[3]}`,
    ],
    [
      new RegExp(`${prefisso}\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?\\b`, "i"),
      (m) => `${m[3] || oggi.getFullYear()}-${due(m[2])}-${due(m[1])}`,
    ],
    [
      new RegExp(
        `${prefisso}\\b(\\d{1,2})\\s+(${MESI.join("|")})(?:\\s+(\\d{4}))?\\b`,
        "i",
      ),
      (m) =>
        `${m[3] || oggi.getFullYear()}-${due(MESI.indexOf(m[2].toLowerCase()) + 1)}-${due(m[1])}`,
    ],
    [
      /(?:\s+(?:entro|per))?\s*\b(dopodomani|domani|oggi)\b/i,
      (m) => {
        const giorni = { oggi: 0, domani: 1, dopodomani: 2 }[
          m[1].toLowerCase()
        ];
        return iso(
          new Date(
            oggi.getFullYear(),
            oggi.getMonth(),
            oggi.getDate() + giorni,
          ),
        );
      },
    ],
  ];
  for (const [regex, costruisci] of formati) {
    const match = text.match(regex);
    if (match)
      return {
        data: costruisci(match),
        resto: text.replace(match[0], " ").replace(/\s+/g, " ").trim(),
      };
  }
  return { data: null, resto: text };
}

module.exports = { semplice, traVirgolette, pulisci, annoDa, estraiData };
