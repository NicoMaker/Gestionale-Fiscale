/**
 * CATALOGO.JS — Capisce il testo dell'utente.
 *
 * Legge dal database i nomi reali (clienti, adempimenti, tipologie, città) e li
 * riconosce nella frase insieme agli acronimi del gestionale (F24, LIPE, CU, PF…),
 * ai periodi (gennaio, 1° trimestre…), agli stati e agli importi.
 */
const { queryAll } = require("../config/database");
const { annoCorrente, oggiISO, aggiungiGiorni } = require("./ricerca");

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`´]/g, " ")
    .replace(/[^a-z0-9/\-.,€\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function haParola(t, w) {
  return new RegExp(`(^|\\s)${esc(w)}(?=\\s|$|[.,])`).test(t);
}
function consuma(t, re) {
  const m = t.match(re);
  if (!m) return [null, t];
  return [
    m,
    (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length))
      .replace(/\s+/g, " ")
      .trim(),
  ];
}

// alias curati: codice adempimento → varianti che l'utente può scrivere
const ALIAS_ADEMPIMENTI = {
  IVA_M: [
    "iva mensile",
    "liquidazione iva mensile",
    "liquidazioni iva mensili",
    "liq iva mensile",
  ],
  IVA_T: [
    "iva trimestrale",
    "liquidazione iva trimestrale",
    "liquidazioni iva trimestrali",
    "liq iva trimestrale",
  ],
  F24_M: [
    "f24",
    "mod f24",
    "modello f24",
    "versamento f24",
    "versamenti f24",
    "versamenti",
    "versamento",
  ],
  CONTAB: [
    "contabilita",
    "tenuta contabilita",
    "contab",
    "registrazioni contabili",
  ],
  INTRA: ["intrastat", "intra", "modello intrastat"],
  LIPE: [
    "lipe",
    "comunicazione lipe",
    "liquidazioni periodiche",
    "comunicazione liquidazioni periodiche",
  ],
  ESTERO: ["esterometro", "estero"],
  IMU: ["imu", "acconto imu", "saldo imu"],
  DICH_IVA: [
    "dichiarazione iva",
    "dichiarazioni iva",
    "dich iva",
    "iva annuale",
    "dichiarazione iva annuale",
  ],
  REDDITI: [
    "redditi",
    "dichiarazione redditi",
    "dichiarazione dei redditi",
    "dichiarazioni dei redditi",
    "modello redditi",
    "unico",
    "dich redditi",
  ],
  IRAP: ["irap", "dichiarazione irap"],
  CU: ["cu", "certificazione unica", "certificazioni uniche"],
  BILANCIO: ["bilancio", "bilanci", "deposito bilancio"],
  NOTE_CLI: ["note operative", "note operative cliente"],
  CPB: [
    "cpb",
    "concordato",
    "concordato preventivo",
    "concordato preventivo biennale",
  ],
};
const ALIAS_TIPOLOGIE = {
  PF: ["persone fisiche", "persona fisica", "pf"],
  SP: [
    "societa di persone",
    "societa persone",
    "snc",
    "sas",
    "ss",
    "societa semplice",
    "sp",
  ],
  SC: [
    "societa di capitali",
    "societa capitali",
    "srl",
    "srls",
    "spa",
    "sapa",
    "sc",
  ],
  ASS: ["associazioni", "associazione", "asd", "aps", "onlus", "ass"],
};
const STEMMI_SOTTOTIPOLOGIE = [
  ["forfett", "forfettario"],
  ["ordinar", "ordinari"],
  ["semplificat", "semplificat"],
  ["ditt", "ditta"],
  ["professionist", "professionista"],
  ["privat", "privato"],
  ["soci", "socio"],
];
const MESI_NOMI = [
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
const NUMERI = {
  primo: 1,
  prima: 1,
  secondo: 2,
  seconda: 2,
  terzo: 3,
  terza: 3,
  quarto: 4,
  quarta: 4,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
};
const PAROLE_NOME_DA_IGNORARE = new Set([
  "dott",
  "dottssa",
  "dr",
  "ing",
  "avv",
  "geom",
  "rag",
  "prof",
  "studio",
  "srl",
  "srls",
  "spa",
  "snc",
  "sas",
  "del",
  "della",
  "dei",
  "degli",
  "delle",
  "ssa",
  "soc",
  "coop",
  "ditta",
  "impresa",
  "ditte",
  "unico",
  "dott.ssa",
]);

function caricaCatalogo() {
  const adempimenti = queryAll(
    "SELECT id, codice, nome, scadenza_tipo FROM adempimenti WHERE attivo = 1",
  );
  const tipologie = queryAll("SELECT id, codice, nome FROM tipologie_cliente");
  const sottotipologie = queryAll(
    "SELECT id, id_tipologia, codice, nome FROM sottotipologie WHERE is_separator = 0",
  );
  const clienti = queryAll(
    "SELECT id, nome, citta, provincia, attivo FROM clienti WHERE attivo = 1",
  );
  const citta = [
    ...new Set(clienti.map((c) => norm(c.citta)).filter((x) => x.length > 2)),
  ];

  // alias adempimenti: [alias, [ids]]
  const alias = [];
  const aggiungi = (a, ids) => {
    a = norm(a);
    if (a && ids.length) alias.push([a, ids]);
  };
  for (const a of adempimenti) {
    aggiungi(a.nome, [a.id]);
    aggiungi(a.codice, [a.id]);
    aggiungi(a.codice.replace(/_/g, ""), [a.id]);
    for (const x of ALIAS_ADEMPIMENTI[a.codice] || []) aggiungi(x, [a.id]);
  }
  const conParola = (re) =>
    adempimenti
      .filter((a) => re.test(norm(a.nome)) || re.test(norm(a.codice)))
      .map((a) => a.id);
  aggiungi("iva", conParola(/\biva\b/));
  aggiungi("dichiarazione", conParola(/^dichiarazion/));
  aggiungi("dichiarazioni", conParola(/^dichiarazion/));
  aggiungi(
    "liquidazione",
    adempimenti
      .filter((a) => /liquidazion/.test(norm(a.nome)) || a.codice === "LIPE")
      .map((a) => a.id),
  );
  aggiungi(
    "liquidazioni",
    adempimenti
      .filter((a) => /liquidazion/.test(norm(a.nome)) || a.codice === "LIPE")
      .map((a) => a.id),
  );
  // unisce gli alias identici
  const mappa = new Map();
  for (const [a, ids] of alias)
    mappa.set(a, [...new Set([...(mappa.get(a) || []), ...ids])]);
  const aliasOrdinati = [...mappa.entries()].sort(
    (x, y) => y[0].length - x[0].length,
  );

  return {
    adempimenti,
    tipologie,
    sottotipologie,
    clienti,
    citta,
    aliasOrdinati,
  };
}

function parseNumeroIt(s) {
  const x = String(s)
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const n = parseFloat(x);
  return Number.isNaN(n) ? null : n;
}

/** Data esplicita o relativa → "AAAA-MM-GG" (per creare scadenze e note). */
function parseData(t) {
  const oggi = oggiISO();
  const p = (n) => String(n).padStart(2, "0");
  let m;
  if ((m = t.match(/\b(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})\b/)))
    return { iso: `${m[3]}-${p(m[2])}-${p(m[1])}`, testo: m[0] };
  if (
    (m = t.match(
      /\b(\d{1,2}) (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)(?: (\d{4}))?\b/,
    ))
  ) {
    let anno = m[3] ? Number(m[3]) : annoCorrente();
    const mese = MESI_NOMI.indexOf(m[2]) + 1;
    let iso = `${anno}-${p(mese)}-${p(m[1])}`;
    if (!m[3] && iso < oggi) iso = `${anno + 1}-${p(mese)}-${p(m[1])}`;
    return { iso, testo: m[0] };
  }
  if ((m = t.match(/\b(\d{1,2})[/\-](\d{1,2})\b/))) {
    let iso = `${annoCorrente()}-${p(m[2])}-${p(m[1])}`;
    if (iso < oggi) iso = `${annoCorrente() + 1}-${p(m[2])}-${p(m[1])}`;
    return { iso, testo: m[0] };
  }
  if ((m = t.match(/\bdopodomani\b/)))
    return { iso: aggiungiGiorni(oggi, 2), testo: m[0] };
  if ((m = t.match(/\bdomani\b/)))
    return { iso: aggiungiGiorni(oggi, 1), testo: m[0] };
  if ((m = t.match(/\boggi\b/))) return { iso: oggi, testo: m[0] };
  if (
    (m = t.match(
      /\b(?:tra|fra) (\d{1,3}) (giorni|giorno|settimane|settimana|mesi|mese)\b/,
    ))
  ) {
    const n = Number(m[1]);
    const giorni = /sett/.test(m[2]) ? n * 7 : /mes/.test(m[2]) ? n * 30 : n;
    return { iso: aggiungiGiorni(oggi, giorni), testo: m[0] };
  }
  return null;
}

/** Estrae da una frase tutti i filtri che riconosce. */
function estrai(orig, cat, opzioni = {}) {
  let t = norm(orig);
  const ex = {
    orig,
    adempimentoIds: [],
    adempimentiNomi: [],
    tipologiaIds: [],
    sottotipologiaIds: [],
    stati: [],
    clienteIds: [],
    clienteNomi: [],
    clienteToken: null,
  };

  // date esplicite (prima dell'anno, per non scambiare 2027 di "20/01/2027" per un filtro)
  const d = opzioni.senzaData ? null : parseData(t);
  if (d) {
    ex.data = d.iso;
    t = t.replace(d.testo, " ").replace(/\s+/g, " ").trim();
  }

  // anno
  let m;
  [m, t] = consuma(t, /\b(20\d{2})\b/);
  if (m) ex.year = Number(m[1]);
  [m, t] = consuma(
    t,
    /\b(?:anno scorso|anno precedente|l anno prima|scorso anno)\b/,
  );
  if (m) ex.year = annoCorrente() - 1;
  [m, t] = consuma(t, /\b(?:prossimo anno|anno prossimo|anno successivo)\b/);
  if (m) ex.year = annoCorrente() + 1;
  [m, t] = consuma(
    t,
    /\b(?:quest anno|questanno|anno corrente|anno in corso|anno attuale|quest anno)\b/,
  );
  if (m && !ex.year) ex.year = annoCorrente();

  // flag cliente: "con/senza contabilità"
  [m, t] = consuma(
    t,
    /\b(con|senza|che hanno|hanno|non hanno|che non hanno) (?:la )?contabilita\b/,
  );
  if (m) ex.contabilita = !/senza|non hanno/.test(m[1]);

  // campi mancanti
  [m, t] = consuma(
    t,
    /\b(?:senza|manca|mancante|mancano|privi di|non hanno|non ha) (?:la |l |il |lo |i )?(email|mail|pec|iban|telefono|cellulare|sdi|codice sdi|codice fiscale|cf|partita iva|p iva|piva)\b/,
  );
  if (m) {
    const k = m[1];
    ex.campoMancante = /mail/.test(k)
      ? "email"
      : /pec/.test(k)
        ? "pec"
        : /iban/.test(k)
          ? "iban"
          : /telefono|cellulare/.test(k)
            ? "telefono"
            : /sdi/.test(k)
              ? "sdi"
              : /codice fiscale|^cf$/.test(k)
                ? "cf"
                : "piva";
  }
  [m, t] = consuma(t, /\b(?:senza|privi di|nessun) adempiment[io]\b/);
  if (m) ex.senzaAdempimenti = true;

  // importi
  [m, t] = consuma(
    t,
    /\b(?:senza importo|importo mancante|manca l importo|mancano gli importi|importi mancanti|non hanno importo|senza importi)\b/,
  );
  if (m) ex.senzaImporto = true;
  [m, t] = consuma(
    t,
    /\b(?:sopra|oltre|superior[ei] a|maggior[ei] di|piu di|almeno|>=?)\s*(\d[\d.,]*)\s*(?:euro|€)?/,
  );
  if (m) ex.importoMin = parseNumeroIt(m[1]);
  [m, t] = consuma(
    t,
    /\b(?:sotto|inferior[ei] a|minor[ei] di|meno di|al massimo|fino a|<=?)\s*(\d[\d.,]*)\s*(?:euro|€)?/,
  );
  if (m) ex.importoMax = parseNumeroIt(m[1]);

  // scadute / in scadenza
  [m, t] = consuma(
    t,
    /\b(?:scadut[aeio]|in ritardo|ritardo|oltre la scadenza|sforat[aeio]|arretrat[aeio]|non rispettat[aeio])\b/,
  );
  if (m) ex.scadute = true;
  [m, t] = consuma(
    t,
    /\b(?:in scadenza|scadono|scade|in arrivo|imminenti|prossime scadenze|prossime)(?![a-z])\s*(?:entro|nei prossimi|nelle prossime|fra|tra)?\s*(\d{1,3})?\s*(giorni|settimane|mese)?/,
  );
  if (m && m[0].trim()) {
    ex.inScadenza = true;
    if (m[1])
      ex.entroGiorni = /sett/.test(m[2] || "")
        ? Number(m[1]) * 7
        : /mes/.test(m[2] || "")
          ? Number(m[1]) * 30
          : Number(m[1]);
  }
  [m, t] = consuma(
    t,
    /\b(?:questa settimana|nella settimana|prossimi giorni|prossima settimana)\b/,
  );
  if (m) {
    ex.inScadenza = true;
    ex.entroGiorni = 7;
  }
  [m, t] = consuma(t, /\b(?:nei prossimi|entro) (\d{1,3}) giorni\b/);
  if (m) {
    ex.inScadenza = true;
    ex.entroGiorni = Number(m[1]);
  }
  [m, t] = consuma(t, /\b(?:questo mese|entro fine mese|entro il mese)\b/);
  if (m) {
    ex.inScadenza = true;
    const oggi = new Date();
    ex.entroGiorni = Math.max(
      1,
      new Date(oggi.getFullYear(), oggi.getMonth() + 1, 0).getDate() -
        oggi.getDate(),
    );
  }

  // stati
  [m, t] = consuma(
    t,
    /\b(?:da fare|non (?:ancora )?fatt[aeio]|da completare|da eseguire|pendent[ei]|ancora da fare|da chiudere)\b/,
  );
  if (m) ex.stati.push("da_fare");
  [m, t] = consuma(t, /\b(?:in corso|in lavorazione|iniziat[aeio])\b/);
  if (m) ex.stati.push("in_corso");
  [m, t] = consuma(
    t,
    /\b(?:aperti|aperte|aperto|ancora aperti|non completat[aeio]|non chius[aeio])\b/,
  );
  if (m) ex.stati.push("da_fare", "in_corso");
  [m, t] = consuma(
    t,
    /\b(?:completat[aeio]|fatt[aeio]|chius[aeio]|conclus[aeio]|ultimat[aeio]|evas[aeio])\b/,
  );
  if (m) ex.stati.push("completato");
  [m, t] = consuma(t, /\b(?:n a|n\/a|non applicabil[ei])\b/);
  if (m) ex.stati.push("n_a");
  ex.stati = [...new Set(ex.stati)];

  // priorità
  [m, t] = consuma(
    t,
    /\b(?:priorita )?(alta|media|bassa|urgente|urgenti)(?: priorita)?\b/,
  );
  if (m) ex.priorita = /alta|urgent/.test(m[1]) ? "alta" : m[1];

  // adempimenti (alias più lunghi per primi)
  for (const [alias, ids] of cat.aliasOrdinati) {
    const re = new RegExp(`(^|\\s)${esc(alias)}(?=\\s|$|[.,])`);
    if (re.test(t)) {
      ex.adempimentoIds.push(...ids);
      ex.adempimentiNomi.push(alias);
      t = t.replace(re, " ").replace(/\s+/g, " ").trim();
    }
  }
  ex.adempimentoIds = [...new Set(ex.adempimentoIds)];

  // periodicità: "mensili", "trimestrali"…
  [m, t] = consuma(
    t,
    /\b(mensil[ei]|trimestral[ei]|semestral[ei]|annual[ei])\b/,
  );
  if (m) {
    ex.periodicita = m[1].startsWith("mens")
      ? "mensile"
      : m[1].startsWith("trim")
        ? "trimestrale"
        : m[1].startsWith("sem")
          ? "semestrale"
          : "annuale";
    const perPeriodo = cat.adempimenti
      .filter((a) => a.scadenza_tipo === ex.periodicita)
      .map((a) => a.id);
    ex.adempimentoIds = ex.adempimentoIds.length
      ? ex.adempimentoIds.filter((id) => perPeriodo.includes(id))
      : perPeriodo;
  }

  // tipologie
  for (const tip of cat.tipologie) {
    const lista = [
      ...(ALIAS_TIPOLOGIE[tip.codice] || []),
      norm(tip.nome),
      norm(tip.codice),
    ];
    for (const a of lista.sort((x, y) => y.length - x.length)) {
      const re = new RegExp(`(^|\\s)${esc(a)}(?=\\s|$|[.,])`);
      if (re.test(t)) {
        ex.tipologiaIds.push(tip.id);
        t = t.replace(re, " ").replace(/\s+/g, " ").trim();
        break;
      }
    }
  }
  ex.tipologiaIds = [...new Set(ex.tipologiaIds)];

  // sottotipologie (intersezione dei vari termini: «ditta» + «forfettari»)
  let insiemi = [];
  for (const [stem, nomeParte] of STEMMI_SOTTOTIPOLOGIE) {
    const re = new RegExp(`(^|\\s)${stem}\\w*`);
    if (re.test(t)) {
      insiemi.push(
        cat.sottotipologie
          .filter((s) => norm(s.nome).includes(nomeParte))
          .map((s) => s.id),
      );
      t = t.replace(re, " ").replace(/\s+/g, " ").trim();
    }
  }
  if (insiemi.length) {
    let comuni = insiemi[0];
    for (const x of insiemi.slice(1))
      comuni = comuni.filter((id) => x.includes(id));
    ex.sottotipologiaIds = comuni.length
      ? comuni
      : [...new Set(insiemi.flat())];
  }

  // trimestre / semestre
  [m, t] = consuma(
    t,
    /\b(primo|secondo|terzo|quarto|[1-4])\s*(?:trimestre|trim)\b/,
  );
  if (m) ex.trimestre = NUMERI[m[1]];
  [m, t] = consuma(t, /\b(?:t|q)([1-4])\b/);
  if (m) ex.trimestre = Number(m[1]);
  [m, t] = consuma(
    t,
    /\b(primo|secondo|prima|seconda|[12])\s*(?:semestre|sem)\b/,
  );
  if (m) ex.semestre = NUMERI[m[1]];

  // mese
  const haScad = /\bscad\w*|\bentro\b/.test(norm(orig));
  for (let i = 0; i < 12; i++) {
    const re = new RegExp(
      `(^|\\s)(?:di |del mese di |a |in |entro )?${MESI_NOMI[i]}\\b`,
    );
    if (re.test(t)) {
      if (haScad) ex.meseScadenza = i + 1;
      else ex.mese = i + 1;
      t = t.replace(re, " ").replace(/\s+/g, " ").trim();
      break;
    }
  }

  // città
  for (const c of cat.citta) {
    const re = new RegExp(`(^|\\s)(?:a |di |in |da )?${esc(c)}(?=\\s|$)`);
    if (re.test(t)) {
      ex.citta = c;
      t = t.replace(re, " ").replace(/\s+/g, " ").trim();
      break;
    }
  }

  // cliente
  const cl = trovaCliente(t, cat);
  ex.clienteIds = cl.ids;
  ex.clienteNomi = cl.nomi;
  ex.clienteToken = cl.token;
  if (cl.tokens.length) {
    for (const tk of cl.tokens)
      t = t.replace(new RegExp(`(^|\\s)${esc(tk)}(?=\\s|$)`), " ");
    t = t.replace(/\s+/g, " ").trim();
  }
  ex.resto = t;
  return ex;
}

/** Riconosce un cliente dal nome, anche parziale ("Rossi", "Sara Lombardi"). */
function trovaCliente(t, cat) {
  const parole = new Set(t.split(" "));
  let migliore = [];
  let punteggioMax = 0;
  for (const c of cat.clienti) {
    const nomeNorm = norm(c.nome);
    const tokens = nomeNorm
      .split(" ")
      .filter((x) => x.length >= 3 && !PAROLE_NOME_DA_IGNORARE.has(x));
    if (!tokens.length) continue;
    const trovati = tokens.filter((x) => parole.has(x));
    let punti = trovati.length;
    if (nomeNorm.length > 3 && haParola(t, nomeNorm)) punti += 10;
    if (!punti) continue;
    if (punti > punteggioMax) {
      punteggioMax = punti;
      migliore = [{ c, trovati }];
    } else if (punti === punteggioMax) migliore.push({ c, trovati });
  }
  if (!migliore.length) return { ids: [], nomi: [], token: null, tokens: [] };
  const tokens = [...new Set(migliore.flatMap((x) => x.trovati))];
  return {
    ids: migliore.map((x) => x.c.id),
    nomi: migliore.map((x) => x.c.nome),
    token: tokens[0] || null,
    tokens,
  };
}

module.exports = {
  norm,
  haParola,
  consuma,
  caricaCatalogo,
  estrai,
  parseData,
  trovaCliente,
  MESI_NOMI,
};
