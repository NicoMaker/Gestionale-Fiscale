const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const destination = path.resolve(__dirname, "../../manuale-utente-gestionale.pdf");
const doc = new PDFDocument({
  size: "A4",
  margins: { top: 58, bottom: 62, left: 58, right: 58 },
  bufferPages: true,
  info: {
    Title: "Manuale utente — Gestionale Fiscale",
    Subject: "Guida alle funzioni del Gestionale Fiscale",
    Author: "Gestionale Fiscale",
    Language: "it-IT",
  },
});
const stream = fs.createWriteStream(destination);
doc.pipe(stream);

const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
const sections = [
  {
    title: "1. Panoramica e navigazione",
    paragraphs: [
      "Il Gestionale Fiscale raccoglie in un'unica applicazione clienti, adempimenti, scadenze, note e documenti dello studio. La barra laterale apre le sezioni; su schermi piccoli la navigazione può essere raccolta nel menu mobile.",
      "La Dashboard offre il riepilogo dell'anno selezionato. Vista Globale e Sintesi Adempimenti aiutano a confrontare clienti, periodi e stati. Le sezioni Clienti, Scadenzario, Adempimenti, Tipologie, Scadenze Studio, Note e Cestino gestiscono i rispettivi dati.",
      "Prima di modificare o stampare dati controlla sempre anno, cliente e filtri attivi. Le azioni che cambiano o eliminano dati devono essere confermate nell'interfaccia.",
    ],
  },
  {
    title: "2. Dashboard e riepiloghi",
    paragraphs: [
      "Usa il selettore dell'anno per consultare i riepiloghi del periodo desiderato. I filtri per stato e tipologia restringono i risultati; Ripristina filtri torna alla selezione predefinita.",
      "Dalla Dashboard puoi aprire l'applicazione degli adempimenti ai clienti, includere i clienti senza adempimenti, copiare configurazioni fra anni e passare alla Vista Globale. Le selezioni multiple riguardano le righe visibili: ricontrolla anno e filtri prima di applicare un'operazione in blocco.",
      "La Sintesi Adempimenti mostra una vista riepilogativa filtrabile e stampabile. I dati stampati dipendono dai criteri correnti.",
    ],
  },
  {
    title: "3. Clienti e tipologie",
    paragraphs: [
      "In Clienti puoi cercare e filtrare le schede, aprire i dettagli, modificare i dati anagrafici e consultare configurazioni annuali, scadenzario e note collegate.",
      "Per creare una scheda scegli Nuovo cliente, inserisci i dati richiesti e seleziona una tipologia esistente. Il gestionale impedisce duplicati attivi con lo stesso nome e può rifiutare l'eliminazione di una scheda che ha adempimenti collegati.",
      "Le tipologie e sottotipologie classificano i clienti e determinano i campi di configurazione. Non cambiare una classificazione per aggirare i controlli del modulo.",
    ],
  },
  {
    title: "4. Adempimenti e scadenzario",
    paragraphs: [
      "Adempimenti contiene il catalogo delle definizioni. La periodicità può essere annuale, semestrale, trimestrale o mensile; alcune definizioni hanno campi contabili, rate, caselle o testo libero.",
      "Nello Scadenzario cliente scegli il cliente e l'anno per consultare i periodi. Puoi assegnare o rimuovere adempimenti, generare periodi mancanti e aggiornare lo stato. Le assegnazioni già presenti vengono mantenute quando si generano nuovi periodi.",
      "La Vista Globale raccoglie le assegnazioni di più clienti. Filtra per anno, cliente, adempimento, tipologia o stato. Prima di applicare modifiche multiple verifica la selezione.",
      "Una definizione di adempimento non può essere eliminata finché ha assegnazioni collegate. Prima rimuovi o gestisci tali assegnazioni nella sezione Scadenzario.",
    ],
  },
  {
    title: "5. Scadenze dello studio",
    paragraphs: [
      "Scadenze Studio gestisce promemoria e attività dello studio, eventualmente associati a un cliente. Ogni elemento può contenere titolo, contenuto, data di scadenza e priorità.",
      "Usa i filtri per stato, priorità e cliente. Puoi creare una scadenza, segnalarla come completata o riaprirla, modificarla e spostarla nel Cestino.",
    ],
  },
  {
    title: "6. Note e documenti",
    paragraphs: [
      "Note distingue gli appunti dello studio dalle note associate a un cliente. Per una nota cliente seleziona la scheda corretta; verifica cliente, titolo e contenuto prima di salvare.",
      "Le note eliminate vengono spostate nel Cestino secondo le regole del gestionale e possono essere ripristinate se il record e i suoi collegamenti sono ancora validi.",
      "Le note possono contenere informazioni riservate: registra solo ciò che serve e segui le procedure di protezione dei dati dello studio.",
    ],
  },
  {
    title: "7. Cestino: ripristino ed eliminazione",
    paragraphs: [
      "Il Cestino raccoglie gli elementi eliminati che il programma conserva per il ripristino. Puoi filtrare e cercare gli elementi, ripristinare un singolo elemento, quelli selezionati o tutti gli elementi compatibili e controllare gli elementi che non possono essere ripristinati per dipendenze mancanti.",
      "Il ripristino segue i controlli del gestionale: per esempio, un'assegnazione richiede che cliente e definizione di adempimento esistano ancora. Se un vincolo non è soddisfatto, l'elemento resta nel Cestino e viene mostrato l'errore.",
      "L'eliminazione definitiva di un elemento e lo svuotamento del Cestino non sono reversibili. Controlla con attenzione l'elemento o il conteggio e conferma solo se sei certo. Gli elementi scaduti possono essere rimossi automaticamente secondo il periodo di conservazione configurato.",
    ],
  },
  {
    title: "8. Assistente del gestionale",
    paragraphs: [
      "Il pulsante Chiedi al gestionale è disponibile da tutte le sezioni. Puoi chiedere di aprire una pagina, cercare clienti, configurazioni, scadenze, adempimenti, scadenze dello studio, note, tipologie o elementi nel Cestino, e ottenere riepiloghi calcolati sui dati presenti nel database del gestionale. Le ricerche possono usare criteri come nome, anno e stato quando pertinenti; i risultati mostrano i record trovati e possono essere stampati.",
      "L'assistente legge i dati con query del backend sul database effettivo del programma. Il modello interpreta la richiesta ma non riceve i record restituiti dalla ricerca. Il testo inviato dall'utente e le ultime battute della chat vengono inoltrati al servizio AI solo dopo aver selezionato la casella di consenso. La conversazione non viene archiviata come storico permanente.",
      "Le operazioni di scrittura supportate includono la creazione di un cliente con tipologia esistente, di una scadenza dello studio, di una nota dello studio o cliente e di una definizione di adempimento; l'assegnazione di un adempimento a un cliente per un anno; e il completamento di una scadenza dello studio. Una definizione appena creata non viene assegnata automaticamente ai clienti.",
      "Puoi inoltre chiedere di spostare nel Cestino un cliente, una scadenza dello studio, una nota, una definizione di adempimento o le assegnazioni di un cliente per un anno; ripristinare un elemento o tutti gli elementi compatibili dal Cestino; eliminare definitivamente un elemento; oppure svuotare il Cestino. Le eliminazioni seguono gli stessi vincoli delle schermate: clienti con adempimenti collegati e definizioni ancora assegnate non vengono eliminati.",
      "Ogni modifica viene prima mostrata in una proposta con i dettagli dell'operazione. Leggila e premi Conferma e applica solo se è corretta; Annulla non cambia i dati. Le proposte scadono dopo due minuti e i dati vengono ricontrollati al momento della conferma. Se il nome è ambiguo, un record non esiste più o un vincolo è cambiato, l'operazione viene rifiutata senza modifiche.",
      "Per risultati corretti specifica nomi esatti, periodo e anno. Non indicare dati personali non necessari. Per le modifiche non elencate, usa la sezione e i comandi standard del gestionale.",
    ],
  },
  {
    title: "9. Ricerca, stampa, aspetto e backup",
    paragraphs: [
      "Le pagine con elenchi offrono campi di ricerca e filtri propri. Ctrl/Cmd+K apre la palette di navigazione, che consente di trovare una sezione o un comando.",
      "Le stampe riflettono i dati e i filtri correnti. Prima di stampare una lista, una sintesi o una ricerca dell'assistente verifica anno, stato e cliente.",
      "Personalizza aspetto permette di cambiare tema e dimensioni del testo. Il comando Scarica DB crea una copia del database: conserva il backup in un luogo protetto e verifica che sia disponibile.",
    ],
  },
  {
    title: "10. Scorciatoie e accessibilità",
    paragraphs: [
      "Premi F1 o ? per aprire la guida interattiva dei tasti della pagina; Esc chiude il pannello o la finestra attiva. Ctrl/Cmd+K apre la palette. Le lettere singole funzionano quando il focus non è in un campo di testo.",
      "Premi g e poi la lettera della sezione: d Dashboard, c Clienti, s Scadenzario, v Vista Globale, y Sintesi, a Adempimenti, t Tipologie, p Scadenze Studio, n Note, x Cestino e k Scorciatoie. La guida in-app mostra i comandi aggiornati per la pagina corrente.",
      "Nelle finestre Ctrl/Cmd+Invio o Ctrl/Cmd+S può salvare quando previsto; Esc chiude senza salvare. Negli elenchi i tasti freccia, Home/End e Invio aiutano a spostarsi e aprire una riga. Canc avvia l'eliminazione solo quando il controllo lo consente e dopo la conferma richiesta.",
    ],
  },
  {
    title: "11. Controlli prima di confermare",
    paragraphs: [
      "Prima di salvare o applicare un'operazione controlla cliente, tipologia, anno, adempimento, periodo e stato. Quando l'assistente mostra una proposta, leggila per intero e conferma solo se corrisponde alla richiesta.",
      "Per le operazioni nel Cestino verifica se il comando ripristina oppure elimina definitivamente. In caso di ambiguità o errore, annulla e controlla il record nella sua sezione d'origine.",
    ],
  },
];

function ensureSpace(height) {
  if (doc.y + height > doc.page.height - doc.page.margins.bottom) doc.addPage();
}

function addParagraph(text) {
  const height = doc.heightOfString(text, { width: contentWidth, lineGap: 3 });
  ensureSpace(height + 14);
  doc.font("Helvetica").fontSize(10.3).fillColor("#283548").text(text, {
    width: contentWidth,
    lineGap: 3,
    align: "left",
  });
  doc.moveDown(0.55);
}

function addSection(title, paragraphs) {
  ensureSpace(48);
  doc.moveDown(0.35);
  doc.font("Helvetica-Bold").fontSize(14.5).fillColor("#173a5e").text(title, {
    width: contentWidth,
    lineGap: 2,
  });
  doc.moveDown(0.4);
  paragraphs.forEach(addParagraph);
}

function addFooter() {
  const pages = doc.bufferedPageRange();
  for (let index = pages.start; index < pages.start + pages.count; index += 1) {
    doc.switchToPage(index);
    const y = doc.page.height - 39;
    doc.moveTo(doc.page.margins.left, y - 9)
      .lineTo(doc.page.width - doc.page.margins.right, y - 9)
      .lineWidth(0.5)
      .strokeColor("#d8e0e9")
      .stroke();
    doc.font("Helvetica").fontSize(8).fillColor("#637187")
      .text("Gestionale Fiscale · Manuale utente", doc.page.margins.left, y, {
        width: contentWidth - 80,
        lineBreak: false,
      });
    doc.text(`Pagina ${index + 1} di ${pages.count}`, doc.page.width - doc.page.margins.right - 80, y, {
      width: 80,
      align: "right",
      lineBreak: false,
    });
  }
}

doc.font("Helvetica-Bold").fontSize(25).fillColor("#173a5e")
  .text("Gestionale Fiscale", { width: contentWidth, align: "left" });
doc.moveDown(0.5);
doc.font("Helvetica").fontSize(17).fillColor("#334155")
  .text("Manuale utente", { width: contentWidth });
doc.moveDown(0.8);
doc.font("Helvetica").fontSize(10.5).fillColor("#637187")
  .text("Guida alle sezioni, alle operazioni sui dati e all'assistente del gestionale.", {
    width: contentWidth,
    lineGap: 3,
  });
doc.moveDown(0.3);
doc.text(`Edizione ${new Date().toLocaleDateString("it-IT")}`, { width: contentWidth });
doc.moveDown(1.4);
doc.font("Helvetica-Bold").fontSize(13).fillColor("#173a5e")
  .text("Indice", { width: contentWidth });
doc.moveDown(0.35);
doc.font("Helvetica").fontSize(10).fillColor("#283548");
sections.forEach((section) => doc.text(section.title, { width: contentWidth, lineGap: 4 }));
doc.addPage();
sections.forEach((section) => addSection(section.title, section.paragraphs));
addFooter();
doc.end();

stream.on("finish", () => {
  console.log(`Manuale PDF aggiornato: ${destination}`);
});
stream.on("error", (error) => {
  console.error("Errore durante la generazione del manuale PDF:", error);
  process.exitCode = 1;
});
