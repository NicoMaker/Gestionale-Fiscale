/**
 * GUIDA.JS — Glossario degli acronimi, domande frequenti e guida d'uso.
 * Tutto statico e locale: nessun servizio esterno.
 * Le definizioni sono spiegazioni generali del programma, non consulenza fiscale.
 */

// termine (già normalizzato: minuscolo, senza accenti) → spiegazione
const GLOSSARIO = [
  {
    chiavi: ["f24", "modello f24"],
    titolo: "F24",
    testo:
      "Modello unico per versare imposte, ritenute e contributi. Nel gestionale è l’adempimento mensile «Versamento F24».",
  },
  {
    chiavi: ["iva"],
    titolo: "IVA",
    testo:
      "Imposta sul Valore Aggiunto. Nel gestionale trovi la liquidazione IVA mensile o trimestrale e la dichiarazione IVA annuale; per ognuna puoi registrare l’importo IVA.",
  },
  {
    chiavi: ["lipe"],
    titolo: "LIPE",
    testo:
      "Comunicazione delle Liquidazioni Periodiche IVA: si invia ogni trimestre. Nel gestionale è l’adempimento trimestrale «Comunicazione LIPE».",
  },
  {
    chiavi: ["intrastat", "intra"],
    titolo: "INTRASTAT",
    testo:
      "Modello per le operazioni di scambio di beni e servizi con altri paesi UE. Nel gestionale è l’adempimento mensile «Modello INTRASTAT».",
  },
  {
    chiavi: ["esterometro", "estero"],
    titolo: "Esterometro",
    testo:
      "Comunicazione delle operazioni con l’estero. Nel gestionale è un adempimento trimestrale.",
  },
  {
    chiavi: ["imu"],
    titolo: "IMU",
    testo:
      "Imposta Municipale Propria. Nel gestionale è semestrale: 1° semestre = acconto, 2° semestre = saldo.",
  },
  {
    chiavi: ["cu", "certificazione unica", "certificazioni uniche"],
    titolo: "CU",
    testo:
      "Certificazione Unica: attesta compensi e ritenute versate. Nel gestionale è un adempimento annuale.",
  },
  {
    chiavi: ["irap"],
    titolo: "IRAP",
    testo:
      "Imposta Regionale sulle Attività Produttive. Nel gestionale è la dichiarazione IRAP annuale, con importi di saldo e acconti.",
  },
  {
    chiavi: [
      "redditi",
      "unico",
      "dichiarazione dei redditi",
      "dichiarazione redditi",
    ],
    titolo: "REDDITI",
    testo:
      "Dichiarazione dei Redditi annuale (ex Unico). Nel gestionale gestisce saldo e acconti.",
  },
  {
    chiavi: [
      "cpb",
      "concordato",
      "concordato preventivo",
      "concordato preventivo biennale",
    ],
    titolo: "CPB",
    testo:
      "Concordato Preventivo Biennale: accordo con l’Agenzia delle Entrate sul reddito per due anni. Nel gestionale è un adempimento annuale con saldo e acconti.",
  },
  {
    chiavi: ["bilancio", "deposito bilancio"],
    titolo: "BILANCIO",
    testo:
      "Deposito del bilancio (per le società di capitali). Nel gestionale è un adempimento annuale.",
  },
  {
    chiavi: ["contab", "contabilita", "tenuta contabilita"],
    titolo: "CONTAB",
    testo:
      "Tenuta della contabilità. Nel gestionale è un adempimento mensile con importo contabilità. Sulla scheda cliente c’è anche il flag «contabilità».",
  },
  {
    chiavi: ["sdi", "codice sdi", "codice destinatario"],
    titolo: "SDI",
    testo:
      "Sistema di Interscambio: il codice destinatario per ricevere le fatture elettroniche. È un campo della scheda cliente.",
  },
  {
    chiavi: ["pec"],
    titolo: "PEC",
    testo:
      "Posta Elettronica Certificata del cliente, campo della scheda cliente.",
  },
  {
    chiavi: ["iban"],
    titolo: "IBAN",
    testo: "Coordinate bancarie del cliente, campo della scheda cliente.",
  },
  {
    chiavi: ["cf", "codice fiscale"],
    titolo: "CF",
    testo: "Codice fiscale del cliente, campo della scheda cliente.",
  },
  {
    chiavi: ["p iva", "piva", "partita iva", "p.iva"],
    titolo: "P.IVA",
    testo: "Partita IVA del cliente, campo della scheda cliente.",
  },
  {
    chiavi: ["pf", "persona fisica", "persone fisiche"],
    titolo: "PF",
    testo:
      "Persona Fisica. Sottotipologie: privato, socio, ditta individuale e professionista (ordinario, semplificato o forfettario).",
  },
  {
    chiavi: ["sp", "societa di persone"],
    titolo: "SP",
    testo:
      "Società di Persone (es. snc, sas, ss). Sottotipologie: ordinaria e semplificata.",
  },
  {
    chiavi: ["sc", "societa di capitali"],
    titolo: "SC",
    testo: "Società di Capitali (es. srl, spa). Sottotipologia: ordinaria.",
  },
  {
    chiavi: ["ass", "associazione", "associazioni"],
    titolo: "ASS",
    testo: "Associazione. Sottotipologie: ordinaria e semplificata.",
  },
  {
    chiavi: ["forfettario", "forfettari", "forfettaria", "regime forfettario"],
    titolo: "Forfettario",
    testo:
      "Regime agevolato per ditte individuali e professionisti. Nel gestionale è una sottotipologia della Persona Fisica.",
  },
  {
    chiavi: ["ordinario", "ordinaria", "regime ordinario"],
    titolo: "Ordinario",
    testo:
      "Regime con contabilità ordinaria. Nel gestionale è una sottotipologia (ditta, professionista, società, associazione).",
  },
  {
    chiavi: ["semplificato", "semplificata", "contabilita semplificata"],
    titolo: "Semplificato",
    testo:
      "Regime con contabilità semplificata. Nel gestionale è una sottotipologia.",
  },
  {
    chiavi: ["da fare"],
    titolo: "Stato «Da fare»",
    testo: "L’adempimento non è ancora stato avviato.",
  },
  {
    chiavi: ["in corso"],
    titolo: "Stato «In corso»",
    testo: "L’adempimento è in lavorazione.",
  },
  {
    chiavi: ["completato", "completata"],
    titolo: "Stato «Completato»",
    testo:
      "L’adempimento è concluso; il gestionale registra la data di completamento.",
  },
  {
    chiavi: ["n a", "n/a"],
    titolo: "Stato «N/A»",
    testo: "Non applicabile: il periodo non riguarda quel cliente.",
  },
  {
    chiavi: ["scadenzario"],
    titolo: "Scadenzario cliente",
    testo:
      "Pagina con tutti i periodi e gli adempimenti di un singolo cliente per l’anno scelto: qui assegni, rimuovi e cambi stato.",
  },
  {
    chiavi: ["vista globale", "globale"],
    titolo: "Vista Globale",
    testo:
      "Tabella con le assegnazioni di tutti i clienti. Filtri per anno, cliente, adempimento, tipologia e stato.",
  },
  {
    chiavi: ["sintesi", "sintesi adempimenti"],
    titolo: "Sintesi Adempimenti",
    testo:
      "Vista riepilogativa filtrabile e stampabile dei periodi e degli stati.",
  },
  {
    chiavi: ["scadenze studio", "appunti", "promemoria"],
    titolo: "Scadenze Studio",
    testo:
      "Promemoria e attività dello studio, con titolo, contenuto, data, priorità e cliente opzionale.",
  },
  {
    chiavi: ["cestino"],
    titolo: "Cestino",
    testo:
      "Raccoglie gli elementi eliminati: puoi ripristinarli, eliminarli definitivamente o svuotare il cestino.",
  },
];

// domande «come si fa …» sul programma
const FAQ = [
  {
    chiavi: [
      "cosa manca",
      "dati mancanti",
      "apri in sintesi",
      "apri in vista globale",
    ],
    testo:
      "Quando una creazione è incompleta ti dico cosa manca e ti propongo le scelte come pulsanti da toccare (sottocategoria, poi periodicità). Sotto ogni risposta trovi «Apri in Vista globale» e «Apri in Sintesi adempimenti»: aprono la pagina con clienti, tipologia e stati «da fare / in corso» già impostati. Per gli adempimenti puoi scegliere anche il tipo: standard, contabilità, checkbox, solo testo o a rate (es. «Crea adempimento «Tenuta libri» mensile contabilità»).",
  },
  {
    chiavi: [
      "creo un cliente",
      "nuovo cliente",
      "aggiungo un cliente",
      "creare un cliente",
    ],
    testo:
      "In Clienti scegli «Nuovo cliente», inserisci i dati e seleziona tipologia, sottocategoria, regime e periodicità. Oppure scrivimi la classificazione completa, ad esempio: «Crea cliente Mario Rossi PF ditta ordinario mensile con contabilità», «Crea cliente Bianchi PF professionista forfettario», «Crea cliente Alfa Srl trimestrale» o «Crea cliente Verdi PF privato». Il forfettario è sempre annuale; privato e socio non hanno periodicità. Se manca qualcosa te lo chiedo, poi confermi tu.",
  },
  {
    chiavi: [
      "cosa ha fatto",
      "scheda cliente",
      "a che punto",
      "avanzamento",
      "situazione di un cliente",
    ],
    testo:
      "Scrivi ad esempio «Cosa ha fatto Rossi nel 2026?» o «Scheda di Rossi»: ti mostro classificazione, contabilità e, per ogni adempimento, quanti periodi sono completati, in corso o da fare (mese per mese, trimestre per trimestre), con scadenze e importi. Il gestionale non registra quale operatore ha eseguito un’azione.",
  },
  {
    chiavi: ["assegno", "assegnare", "assegnazione"],
    testo:
      "Nello Scadenzario cliente scegli cliente e anno e assegna l’adempimento. Oppure scrivimi: «Assegna F24 a Rossi per il 2026».",
  },
  {
    chiavi: [
      "cambio stato",
      "segno come completat",
      "completare un adempimento",
      "aggiorno lo stato",
    ],
    testo:
      "Nello Scadenzario cliente cambia lo stato del periodo. Oppure scrivimi: «Segna F24 di Rossi di gennaio come completato»: ti mostro cosa verrà modificato e confermi tu.",
  },
  {
    chiavi: ["stampo", "stampare", "stampa"],
    testo:
      "Le liste e la Sintesi si stampano dalla loro pagina, con i filtri attivi. Anche i risultati della chat hanno il pulsante «Stampa risultati».",
  },
  {
    chiavi: [
      "backup",
      "scarico il db",
      "scaricare il database",
      "salvare i dati",
    ],
    testo:
      "Usa «Scarica DB» nella barra laterale: crea una copia del database. Conservala in un luogo protetto.",
  },
  {
    chiavi: ["ripristino", "ripristinare", "recupero un", "cestino"],
    testo:
      "Dal Cestino puoi ripristinare un elemento, quelli selezionati o tutti i compatibili. Oppure scrivimi: «Ripristina Rossi Marco dal cestino».",
  },
  {
    chiavi: [
      "cambio anno",
      "cambiare anno",
      "anno precedente",
      "copio la configurazione",
    ],
    testo:
      "Usa il selettore dell’anno nella pagina. Dalla Dashboard puoi copiare le configurazioni clienti da un anno all’altro.",
  },
  {
    chiavi: [
      "tema",
      "colori",
      "dimensione del testo",
      "aspetto",
      "personalizza",
    ],
    testo: "«Personalizza aspetto» cambia tema, colori e dimensione del testo.",
  },
  {
    chiavi: ["scorciatoie", "tasti", "tastiera", "palette"],
    testo:
      "F1 o ? mostra i tasti della pagina; Ctrl/Cmd+K apre la palette; «g» poi una lettera apre una sezione (d Dashboard, c Clienti, s Scadenzario, v Vista Globale, y Sintesi, a Adempimenti, t Tipologie, p Scadenze Studio, n Note, x Cestino, k Scorciatoie).",
  },
  {
    chiavi: [
      "nuovo adempimento",
      "creo un adempimento",
      "adempimento personalizzato",
    ],
    testo:
      "In Adempimenti puoi creare una nuova definizione (annuale, semestrale, trimestrale o mensile). Una definizione nuova non viene assegnata da sola ai clienti. Oppure scrivimi: «Crea adempimento Visure trimestrale».",
  },
];

// guida strutturata mostrata nella chat (card «Guida»)
const GUIDA = {
  titolo: "Guida all’assistente",
  intro:
    "Scrivi come parleresti a un collega: capisco gli acronimi del gestionale (F24, IVA, LIPE, CU, IMU, CPB, PF, SC…). Funziona tutto sul tuo computer, senza servizi esterni.",
  sezioni: [
    {
      titolo: "Cerca e consulta i dati",
      esempi: [
        "Scadenze F24 da fare",
        "Quali clienti PF forfettari ho?",
        "IVA trimestrale di Rossi nel 2026",
        "Adempimenti scaduti",
        "Scadenze in arrivo nei prossimi 30 giorni",
        "Importi superiori a 1000 euro",
        "Clienti senza PEC",
      ],
    },
    {
      titolo: "Conteggi e riepiloghi",
      esempi: [
        "Quanti clienti ho?",
        "Quanti F24 sono ancora da fare?",
        "Riepilogo per stato",
        "Scadenze per adempimento",
        "Riepilogo del gestionale",
      ],
    },
    {
      titolo: "Apri pagine e schede",
      esempi: [
        "Apri Clienti",
        "Vai alla vista globale",
        "Apri lo scadenzario di Rossi",
        "Apri il cestino",
        "Apri il manuale PDF",
      ],
    },
    {
      titolo: "Crea e modifica (con conferma)",
      esempi: [
        "Crea cliente Mario Bianchi PF ditta ordinario mensile",
        "Assegna F24 a Rossi per il 2026",
        "Segna LIPE di Verdi come completato",
        "Crea scadenza «Inviare fatture» per il 20/01/2027 priorità alta",
        "Crea nota studio «Promemoria agosto»",
        "Elimina cliente Mario Bianchi",
        "Ripristina tutto dal cestino",
      ],
    },
    {
      titolo: "Spiegazioni",
      esempi: [
        "Cosa significa LIPE?",
        "Cos’è il CPB?",
        "Che differenza c’è tra PF e SP?",
        "Come stampo una lista?",
      ],
    },
  ],
  note: [
    "Ogni modifica ti viene mostrata prima: premi «Conferma e applica» solo se è corretta, oppure «Annulla».",
    "Per i nomi non serve scriverli esatti: se ne trovo uno solo uguale lo uso, se sono più di uno ti chiedo quale.",
    "Se specifichi anno, mese, trimestre o stato, restringo i risultati di conseguenza. Senza anno uso quello corrente.",
    "Non fornisco consulenza fiscale: spiego solo come funziona il programma.",
  ],
};

module.exports = { GLOSSARIO, FAQ, GUIDA };
