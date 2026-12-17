const { ANNO } = require("./anno");

// Casi N/A espliciti: "chiaveCliente|codiceAdemp|periodo" → 'n_a'
//   periodo: 'ann' | 'S1'/'S2' | 'T1'..'T4' | 'M1'..'M12'
const OVERRIDE_STATO = {
  "sp_ord|IMU|S2": "n_a", // secondo semestre IMU non dovuto
  "ass_ord|CU|ann": "n_a", // associazione senza dipendenti
  "prof_s|IVA_M|M8": "n_a", // agosto non applicabile (esempio)
};

// Testo per gli adempimenti "Solo Testo" (NOTE_CLI) per alcuni clienti.
const TESTO_ADEMPIMENTO = {
  ditta_o:
    "Cliente puntuale nei pagamenti. Contabilità consegnata entro il 10 di ogni mese.",
  sc_ord:
    "Verificare compensi amministratori e ritenute. Bilancio in forma abbreviata.",
  prof_o:
    "Cassa Forense: verificare contributi soggettivi e integrativi a fine anno.",
};

// ═══════════════════════════════════════════════════════════════════════════
//  4) SCADENZE STUDIO  (tabella: appunti)
// ───────────────────────────────────────────────────────────────────────────
//  cliente: chiave cliente o null (promemoria interno di studio).
//  priorita: 'bassa' | 'media' | 'alta'.  scadenza: 'YYYY-MM-DD' o null.
// ═══════════════════════════════════════════════════════════════════════════
const APPUNTI = [
  {
    titolo: "Scadenza invio LIPE 3° trimestre",
    contenuto:
      "Preparare e inviare le comunicazioni LIPE per tutti i clienti trimestrali.",
    cliente: null,
    priorita: "alta",
    scadenza: `${ANNO}-11-30`,
    completato: 0,
  },
  {
    titolo: "Chiamare TechNova per fatture mancanti",
    contenuto: "Mancano le fatture di acquisto di giugno.",
    cliente: "sc_ord",
    priorita: "alta",
    scadenza: `${ANNO}-07-20`,
    completato: 0,
  }, // scaduto → in rosso
  {
    titolo: "Rinnovo firma digitale",
    contenuto: "Verificare scadenza smart card dello studio.",
    cliente: null,
    priorita: "media",
    scadenza: `${ANNO}-09-15`,
    completato: 0,
  },
  {
    titolo: "Appuntamento con Bianchi Elena",
    contenuto: "Consegna documenti 730.",
    cliente: "priv",
    priorita: "media",
    scadenza: `${ANNO}-08-05`,
    completato: 0,
  },
  {
    titolo: "Backup archivio 2025 completato",
    contenuto: "Copia su NAS e cloud effettuata.",
    cliente: null,
    priorita: "bassa",
    scadenza: `${ANNO}-06-30`,
    completato: 1,
  },
  {
    titolo: "Ordinare cancelleria",
    contenuto: "Toner e carta A4.",
    cliente: null,
    priorita: "bassa",
    scadenza: null,
    completato: 0,
  }, // senza data → in fondo
  {
    titolo: "Verifica CPB per clienti idonei",
    contenuto: "Valutare adesione al Concordato Preventivo Biennale.",
    cliente: "ditta_o",
    priorita: "alta",
    scadenza: `${ANNO}-10-31`,
    completato: 0,
  },
];

module.exports = { OVERRIDE_STATO, TESTO_ADEMPIMENTO, APPUNTI };
