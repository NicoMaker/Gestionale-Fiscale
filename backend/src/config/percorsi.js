/**
 * PERCORSI.JS — Unica fonte di verità per tipologia → sottocategoria → regime → periodicità.
 *
 * Legge `frontend/json/tipologie-data.json` (lo stesso file che usa il form Clienti),
 * così assistente, backend e interfaccia non possono mai divergere.
 *
 * Convenzioni di salvataggio (identiche al form Clienti e al demo):
 *   col2_value  → "privato" | "ditta" | "socio" | "professionista" | null (SP/SC/ASS)
 *   col3_value  → regime in minuscolo ("ordinario", "semplificata", "forfettario"…) | null
 *   periodicita → "mensile" | "trimestrale" | "annuale" | null
 */
const fs = require("fs");
const path = require("path");

const JSON_PATH = path.join(
  __dirname,
  "../../../frontend/json/tipologie-data.json",
);

let cache = null;

function carica() {
  if (!cache) cache = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  return cache;
}

/** "Ditta Individuale" → "ditta"; "Privato" → "privato" (stessa regola del form). */
function col2DaEtichetta(label) {
  if (!label) return null;
  return label === "Ditta Individuale" ? "ditta" : label.toLowerCase();
}

function periodicitaIva() {
  return carica().periodicitaIva.map((p) => p.value);
}
function periodicitaAnnuale() {
  return carica().periodicitaAnnuale.map((p) => p.value);
}

/** Elenco piatto di tutti i percorsi, con i valori già pronti per il salvataggio. */
function elencoPercorsi() {
  const { percorsi } = carica();
  const out = [];
  for (const [tip, lista] of Object.entries(percorsi)) {
    for (const p of lista) {
      out.push({
        tip,
        codice: p.codice,
        col2Label: p.col2Label,
        col3Label: p.col3Label,
        col2_value: col2DaEtichetta(p.col2Label),
        col3_value: p.col3Label ? p.col3Label.toLowerCase() : null,
        hasPer: Boolean(p.hasPer),
        isForfettario: Boolean(p.isForfettario),
      });
    }
  }
  return out;
}

function percorsiDi(tip) {
  return elencoPercorsi().filter((p) => p.tip === tip);
}

function percorsoPerCodice(codice) {
  return elencoPercorsi().find((p) => p.codice === codice) || null;
}

/** "Ditta Individuale · Ordinario" (o "Ordinaria" per SP/SC/ASS). */
function etichettaPercorso(p) {
  return [p.col2Label, p.col3Label].filter(Boolean).join(" · ") || p.codice;
}

/** Periodicità consentite: forfettario → solo annuale, hasPer → mensile/trimestrale, altrimenti nessuna. */
function periodicitaAmmesse(p) {
  if (p.isForfettario) return periodicitaAnnuale();
  if (p.hasPer) return periodicitaIva();
  return [];
}

function descrizionePerCliente(tipNome, p, periodicita, contabilita) {
  const per = {
    mensile: "Mensile",
    trimestrale: "Trimestrale",
    annuale: "Annuale",
  }[periodicita];
  return [
    `${p.tip} · ${tipNome}`,
    etichettaPercorso(p),
    per ? `periodicità ${per.toLowerCase()}` : null,
    contabilita ? "con contabilità" : "senza contabilità",
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Valida e completa una classificazione cliente secondo il JSON.
 *  - tip: codice tipologia ("PF", "SP", "SC", "ASS")
 *  - codice: codice sottotipologia ("PF_DITTA_ORD"…); se omesso e la tipologia ha un solo percorso (SC) è automatico
 *  - periodicita: "mensile" | "trimestrale" | "annuale" | null
 * Restituisce { percorso, periodicita } oppure { errore, scelte? } con un messaggio che spiega cosa manca.
 */
function risolviClassificazione({ tip, codice, periodicita }) {
  const lista = percorsiDi(tip);
  if (!lista.length)
    return { errore: `La tipologia “${tip}” non ha percorsi configurati.` };

  let percorso = null;
  if (codice) {
    percorso = lista.find((p) => p.codice === codice) || null;
    if (!percorso)
      return {
        errore: `La sottocategoria “${codice}” non esiste per la tipologia ${tip}.`,
        scelte: lista,
      };
  } else if (lista.length === 1) {
    percorso = lista[0];
  } else {
    return { errore: `Per ${tip} serve la sottocategoria.`, scelte: lista };
  }

  const ammesse = periodicitaAmmesse(percorso);
  let per = periodicita || null;
  if (!ammesse.length) {
    per = null; // privato / socio: nessuna periodicità
  } else if (percorso.isForfettario) {
    per = "annuale"; // il regime forfettario è sempre annuale (come nel form)
  } else if (!per) {
    return {
      errore: `Per ${etichettaPercorso(percorso)} serve la periodicità (${ammesse.join(" o ")}).`,
      percorso,
    };
  } else if (!ammesse.includes(per)) {
    return {
      errore: `Per ${etichettaPercorso(percorso)} la periodicità può essere solo ${ammesse.join(" o ")}, non “${per}”.`,
      percorso,
    };
  }
  return { percorso, periodicita: per };
}

/** Testo che elenca le scelte possibili, per le domande dell'assistente. */
function elencoScelte(lista) {
  return lista
    .map((p) => {
      const per = periodicitaAmmesse(p);
      return `${etichettaPercorso(p)}${per.length ? ` (${per.join("/")})` : ""}`;
    })
    .join("; ");
}

module.exports = {
  carica,
  col2DaEtichetta,
  elencoPercorsi,
  percorsiDi,
  percorsoPerCodice,
  etichettaPercorso,
  periodicitaAmmesse,
  periodicitaIva,
  periodicitaAnnuale,
  descrizionePerCliente,
  risolviClassificazione,
  elencoScelte,
};
