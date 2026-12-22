const { ANNO } = require("./anno");

// ═══════════════════════════════════════════════════════════════════════════
//  1) CATALOGO ADEMPIMENTI  (tabella: adempimenti)
// ───────────────────────────────────────────────────────────────────────────
//  tipo: 'scadenza' | 'contabilita' | 'rate' | 'checkbox' | 'testo'
//  scadenza_tipo: 'annuale' | 'semestrale' | 'trimestrale' | 'mensile'
//  anno_validita: null = valido ogni anno, oppure un anno specifico.
//  rate_labels: solo per tipo 'rate' — etichette delle 3 rate.
// ═══════════════════════════════════════════════════════════════════════════
const ADEMPIMENTI = [
  // ── Mensili ────────────────────────────────────────────────────────────
  {
    codice: "IVA_M",
    nome: "Liquidazione IVA Mensile",
    scadenza_tipo: "mensile",
    tipo: "contabilita",
    descrizione: "Liquidazione periodica IVA con versamento F24",
  },
  {
    codice: "F24_M",
    nome: "Versamento F24",
    scadenza_tipo: "mensile",
    tipo: "scadenza",
    descrizione: "Predisposizione e invio deleghe F24",
  },
  {
    codice: "CONTAB",
    nome: "Tenuta Contabilità",
    scadenza_tipo: "mensile",
    tipo: "contabilita",
    descrizione: "Registrazione fatture e prima nota",
  },
  {
    codice: "INTRA",
    nome: "Modello INTRASTAT",
    scadenza_tipo: "mensile",
    tipo: "checkbox",
    descrizione: "Elenchi riepilogativi operazioni intracomunitarie",
  },
  // ── Trimestrali ────────────────────────────────────────────────────────
  {
    codice: "IVA_T",
    nome: "Liquidazione IVA Trimestrale",
    scadenza_tipo: "trimestrale",
    tipo: "contabilita",
    descrizione: "Liquidazione IVA per contribuenti trimestrali",
  },
  {
    codice: "LIPE",
    nome: "Comunicazione LIPE",
    scadenza_tipo: "trimestrale",
    tipo: "scadenza",
    descrizione: "Liquidazioni Periodiche IVA",
  },
  {
    codice: "ESTERO",
    nome: "Esterometro",
    scadenza_tipo: "trimestrale",
    tipo: "checkbox",
    descrizione: "Comunicazione operazioni transfrontaliere",
  },
  // ── Semestrali ─────────────────────────────────────────────────────────
  {
    codice: "IMU",
    nome: "IMU (Acconto/Saldo)",
    scadenza_tipo: "semestrale",
    tipo: "scadenza",
    descrizione: "Acconto (giugno) e saldo (dicembre) IMU",
  },
  // ── Annuali ────────────────────────────────────────────────────────────
  {
    codice: "DICH_IVA",
    nome: "Dichiarazione IVA Annuale",
    scadenza_tipo: "annuale",
    tipo: "contabilita",
    descrizione: "Dichiarazione IVA annuale",
  },
  {
    codice: "REDDITI",
    nome: "Dichiarazione dei Redditi",
    scadenza_tipo: "annuale",
    tipo: "rate",
    descrizione: "Modello Redditi PF/SP/SC",
    rate_labels: ["Saldo", "1° Acconto", "2° Acconto"],
  },
  {
    codice: "IRAP",
    nome: "Dichiarazione IRAP",
    scadenza_tipo: "annuale",
    tipo: "rate",
    descrizione: "Imposta regionale attività produttive",
    rate_labels: ["Saldo", "1° Acconto", "2° Acconto"],
  },
  {
    codice: "CU",
    nome: "Certificazione Unica",
    scadenza_tipo: "annuale",
    tipo: "scadenza",
    descrizione: "Invio CU dipendenti/autonomi",
  },
  {
    codice: "BILANCIO",
    nome: "Deposito Bilancio",
    scadenza_tipo: "annuale",
    tipo: "checkbox",
    descrizione: "Deposito bilancio al Registro Imprese (società di capitali)",
  },
  {
    codice: "NOTE_CLI",
    nome: "Note Operative Cliente",
    scadenza_tipo: "annuale",
    tipo: "testo",
    descrizione: "Annotazioni libere sul cliente (campo testo)",
  },
  // ── Con anno di validità SPECIFICO (compare solo in quell'anno) ──────────
  {
    codice: "CPB",
    nome: "Concordato Preventivo Biennale",
    scadenza_tipo: "annuale",
    tipo: "rate",
    descrizione: "Adesione al CPB — valido solo per l'anno indicato",
    rate_labels: ["Saldo", "1° Acconto", "2° Acconto"],
    anno_validita: ANNO,
  },
];

module.exports = { ADEMPIMENTI };
