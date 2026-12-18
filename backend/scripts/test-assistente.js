/**
 * Prova rapida dell'assistente locale:  npm run test:assistente
 * Controlla che le frasi tipiche vengano capite (senza modificare i dati).
 */
const { initDB } = require("../src/config/database");
const { analizza } = require("../src/assistant/nlu");

const CASI = [
  ["scadenze F24 da fare", (o) => o.result?.entity === "scadenze" && o.filtri.stati[0] === "da_fare"],
  ["quanti clienti ho?", (o) => /clienti attivi|cliente attivo/.test(o.reply)],
  ["clienti PF forfettari", (o) => o.result?.entity === "clienti" && o.filtri.sottotipologiaIds?.length],
  ["IVA trimestrale di Rossi nel 2026", (o) => o.filtri.year === 2026 && o.filtri.clienteId],
  ["adempimenti scaduti", (o) => o.filtri.scadute === true],
  ["scadenze in arrivo nei prossimi 30 giorni", (o) => o.filtri.entroGiorni === 30],
  ["importi sopra 1.000 euro", (o) => o.filtri.importoMin === 1000],
  ["clienti senza pec", (o) => o.filtri.campoMancante === "pec"],
  ["LIPE del primo trimestre", (o) => o.filtri.trimestre === 1],
  ["scadenze per stato", (o) => o.result?.label.includes("per stato")],
  ["riepilogo", (o) => o.result?.label.startsWith("Riepilogo")],
  ["scadenze dello studio scadute", (o) => o.filtri.entity === "appunti"],
  ["note su TechNova", (o) => o.filtri.entity === "note"],
  ["cosa significa LIPE?", (o) => /LIPE/.test(o.reply)],
  ["cos'è il CPB", (o) => /Concordato/.test(o.reply)],
  ["differenza tra PF e SP", (o) => /PF/.test(o.reply) && /SP/.test(o.reply)],
  ["come stampo una lista?", (o) => /Stampa/i.test(o.reply)],
  ["apri Rossi", (o) => o.navigate?.page === "scadenzario" && o.navigate.clienteId],
  ["apri il cestino", (o) => o.navigate?.page === "cestino"],
  ["vai alla vista globale", (o) => o.navigate?.page === "scadenzario_globale"],
  ["guida", (o) => o.guida],
  ["apri il manuale pdf", (o) => o.apriManuale],
  ["Crea cliente Mario Bianchi PF", (o) => o.intent?.operation === "create_client"],
  ["Crea cliente Alfa Costruzioni Srl", (o) => o.intent?.categoryName === "Società di Capitali"],
  ["Assegna F24 a Rossi per il 2026", (o) => o.intent?.operation === "assign_adempimento"],
  ["Segna LIPE di Verdi come completato", (o) => o.azioneEsterna?.operation === "set_status"],
  ["Crea scadenza «Inviare fatture» per il 20/01/2027 priorità alta", (o) => o.intent?.dueDate === "2027-01-20" && o.intent.priority === "alta"],
  ["Crea nota studio «Promemoria agosto»", (o) => o.intent?.operation === "create_document"],
  ["Crea adempimento Visure trimestrale", (o) => o.intent?.adempimentoType === "trimestrale"],
  ["Elimina nota «Checklist chiusura anno»", (o) => o.intent?.operation === "delete_document"],
];

(async () => {
  await initDB();
  let ko = 0;
  for (const [frase, ok] of CASI) {
    let esito = false;
    try { esito = Boolean(ok(analizza(frase))); } catch (e) { console.error(e); }
    if (!esito) ko++;
    console.log(`${esito ? "✅" : "❌"} ${frase}`);
  }
  console.log(ko ? `\n${ko} prove non superate` : `\nTutte le ${CASI.length} prove superate`);
  process.exit(ko ? 1 : 0);
})();
