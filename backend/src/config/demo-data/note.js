const { ANNO } = require("./anno");

// ═══════════════════════════════════════════════════════════════════════════
//  5) NOTE  (tabella: pagina_bianca)
// ───────────────────────────────────────────────────────────────────────────
//  tipo: 'studio' (interna) | 'cliente' (associata a un cliente).
// ═══════════════════════════════════════════════════════════════════════════
const NOTE = [
  {
    tipo: "studio",
    titolo: "Checklist chiusura anno",
    contenuto:
      "1. Ratei e risconti\n2. Ammortamenti\n3. Rimanenze\n4. Compensi amministratori\n5. Verifica IVA da versare.",
    allegati: "Modello checklist: /modelli/chiusura.xlsx",
    cliente: null,
  },
  {
    tipo: "studio",
    titolo: "Scadenze fiscali principali",
    contenuto:
      "16 di ogni mese: IVA e ritenute. 30/11: 2° acconto imposte. 16/12: saldo IMU.",
    allegati: "",
    cliente: null,
  },
  {
    tipo: "cliente",
    titolo: "Istruzioni fatturazione TechNova",
    contenuto:
      "Emette fatture elettroniche tramite portale interno. SDI: M5UXCR1. Contatto tecnico: IT dept.",
    allegati: "https://portale.technova.it",
    cliente: "sc_ord",
  },
  {
    tipo: "cliente",
    titolo: "Regime forfettario — Idraulica Blu",
    contenuto:
      "Coefficiente redditività 67%. Limite ricavi 85.000 €. Monitorare superamento soglia.",
    allegati: "",
    cliente: "ditta_f",
  },
  {
    tipo: "cliente",
    titolo: "Verbale assemblea Polisportiva Aurora",
    contenuto: "Approvato rendiconto 2025. Confermato consiglio direttivo.",
    allegati: "verbale-2025.pdf",
    cliente: "ass_ord",
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  6) CESTINO  (tabella: cestino) — elementi eliminati ripristinabili (<15gg)
// ───────────────────────────────────────────────────────────────────────────
//  Copre TUTTI i tipi di elemento che possono finire nel Cestino (vedi manuale
//  cap. 10): Cliente, Adempimento, Riga Scadenzario, Scadenza Studio, Nota.
//  - Il CLIENTE eliminato è quello con attivo:0 (aggiunto in automatico dal seed).
//  - Gli altri 4 casi sono qui sotto.
//  giorni_fa = da quanti giorni è stato eliminato (deve restare < 15).
//  cliente / adempimento = chiavi (opzionali) risolte dal seed in id reali.
// ═══════════════════════════════════════════════════════════════════════════
const CESTINO = [
  // (1) ADEMPIMENTO eliminato dal catalogo
  {
    tabella: "adempimenti",
    record_id: 9001,
    giorni_fa: 5,
    dati: {
      id: 9001,
      codice: "OLD_TASSA",
      nome: "Vecchia Tassa Comunale (abrogata)",
      descrizione: "Adempimento non più previsto",
      scadenza_tipo: "annuale",
      attivo: 1,
    },
  },
  // (2) RIGA SCADENZARIO eliminata (referenzia un cliente e un adempimento reali)
  {
    tabella: "adempimenti_cliente",
    record_id: 9002,
    giorni_fa: 4,
    cliente: "ditta_o",
    adempimento: "REDDITI",
    dati: {
      id: 9002,
      anno: ANNO,
      stato: "da_fare",
      adempimento_nome: "Dichiarazione dei Redditi",
      cliente_nome: "Falegnameria Verdi",
      note: "Riga eliminata per errore",
    },
  },
  // (3) SCADENZA STUDIO eliminata
  {
    tabella: "appunti",
    record_id: 9003,
    giorni_fa: 6,
    dati: {
      id: 9003,
      titolo: "Vecchio promemoria archiviato",
      contenuto: "Riunione annullata",
      priorita: "bassa",
      completato: 0,
    },
  },
  // (4) NOTA eliminata
  {
    tabella: "pagina_bianca",
    record_id: 9004,
    giorni_fa: 10,
    dati: {
      id: 9004,
      tipo: "studio",
      titolo: "Bozza circolare 2025",
      contenuto: "Testo non più valido",
    },
  },
];

module.exports = { NOTE, CESTINO };
