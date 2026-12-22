/**
 * Prova rapida dell'assistente locale:  npm run test:assistente
 * Controlla che le frasi tipiche vengano capite (senza modificare i dati).
 */
const { initDB } = require("../src/config/database");
const { analizza } = require("../src/assistant/nlu");

const CASI = [
  [
    "scadenze F24 da fare",
    (o) => o.result?.entity === "scadenze" && o.filtri.stati[0] === "da_fare",
  ],
  ["quanti clienti ho?", (o) => /clienti attivi|cliente attivo/.test(o.reply)],
  [
    "clienti PF forfettari",
    (o) => o.result?.entity === "clienti" && o.filtri.sottotipologiaIds?.length,
  ],
  [
    "IVA trimestrale di Rossi nel 2026",
    (o) => o.filtri.year === 2026 && o.filtri.clienteId,
  ],
  ["adempimenti scaduti", (o) => o.filtri.scadute === true],
  [
    "scadenze in arrivo nei prossimi 30 giorni",
    (o) => o.filtri.entroGiorni === 30,
  ],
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
  [
    "apri Rossi",
    (o) => o.navigate?.page === "scadenzario" && o.navigate.clienteId,
  ],
  ["apri il cestino", (o) => o.navigate?.page === "cestino"],
  ["vai alla vista globale", (o) => o.navigate?.page === "scadenzario_globale"],
  ["guida", (o) => o.guida],
  ["apri il manuale pdf", (o) => o.apriManuale],
  // la classificazione deve essere completa (tipologia → sottocategoria → regime → periodicità), altrimenti si chiede cosa manca
  [
    "Crea cliente Mario Bianchi PF",
    (o) => !o.intent && /sottocategoria/i.test(o.reply),
  ],
  [
    "Crea cliente Mario Bianchi PF privato",
    (o) =>
      o.intent?.operation === "create_client" &&
      o.intent.subcategoryCode === "PF_PRIV" &&
      o.intent.clientPeriodicity === null,
  ],
  [
    "Crea cliente Mario Bianchi PF ditta ordinario mensile con contabilità",
    (o) =>
      o.intent?.subcategoryCode === "PF_DITTA_ORD" &&
      o.intent.clientPeriodicity === "mensile" &&
      o.intent.hasAccounting === true,
  ],
  [
    "Crea cliente Mario Bianchi professionista forfettario",
    (o) =>
      o.intent?.subcategoryCode === "PF_PROF_FOR" &&
      o.intent.clientPeriodicity === "annuale",
  ],
  [
    "Crea cliente Alfa Costruzioni Srl",
    (o) => !o.intent && /periodicit/i.test(o.reply),
  ],
  [
    "Crea cliente Alfa Costruzioni Srl trimestrale",
    (o) =>
      o.intent?.categoryName === "Società di Capitali" &&
      o.intent.subcategoryCode === "SC_ORD" &&
      o.intent.clientPeriodicity === "trimestrale",
  ],
  // «cosa manca»: pulsanti di scelta + apertura Vista globale/Sintesi preimpostate
  [
    "Crea cliente Mario Bianchi PF",
    (o) =>
      o.suggerimenti?.length === 8 &&
      o.apri?.tipi?.[0] === "PF" &&
      Array.isArray(o.apri.clienteIds),
  ],
  [
    "Crea cliente Mario Bianchi PF ditta ordinario",
    (o) =>
      !o.intent &&
      o.suggerimenti?.map((x) => x[0]).join() === "Mensile,Trimestrale" &&
      /periodicit/i.test(o.reply),
  ],
  // ogni pulsante proposto deve portare a una proposta valida (sottocategorie senza periodicità, poi periodicità)
  [
    "Crea cliente «Mario Bianchi» PF ditta ordinario trimestrale",
    (o) =>
      o.intent?.subcategoryCode === "PF_DITTA_ORD" &&
      o.intent.clientPeriodicity === "trimestrale",
  ],
  [
    "Crea cliente «Mario Bianchi» PF socio",
    (o) => o.intent?.subcategoryCode === "PF_SOCIO",
  ],
  [
    "Crea cliente «Mario Bianchi» PF ditta forfettario",
    (o) =>
      o.intent?.subcategoryCode === "PF_DITTA_FOR" &&
      o.intent.clientPeriodicity === "annuale",
  ],
  [
    "Crea adempimento «Tenuta libri» mensile contabilità",
    (o) =>
      o.intent?.adempimentoKind === "contabilita" &&
      o.intent.adempimentoType === "mensile",
  ],
  [
    "Crea adempimento «Spunta firma» annuale checkbox",
    (o) => o.intent?.adempimentoKind === "checkbox",
  ],
  [
    "Crea adempimento «Note interne» annuale solo testo",
    (o) => o.intent?.adempimentoKind === "testo",
  ],
  [
    "Crea adempimento «Rottamazione» annuale a rate",
    (o) => o.intent?.adempimentoKind === "rate",
  ],
  [
    "Crea adempimento «Visure»",
    (o) => !o.intent && o.suggerimenti?.length === 4,
  ],
  // scheda per persona: classificazione, contabilità e dettaglio periodo per periodo
  [
    "Cosa ha fatto Falegnameria Verdi nel 2026?",
    (o) => {
      const v = (voce) => o.result?.rows.find((r) => r.voce === voce)?.valore;
      return (
        o.result?.label.startsWith("Scheda cliente") &&
        v("Sottocategoria") === "Ditta Individuale" &&
        v("Regime") === "Ordinario" &&
        v("Periodicità") === "Mensile" &&
        /Sì/.test(v("Contabilità")) &&
        o.result.rows.some(
          (r) => r.voce.includes("periodi") && /Gen ✓/.test(r.valore),
        )
      );
    },
  ],
  [
    "Scheda di Bianchi Elena",
    (o) =>
      o.result?.rows.find((r) => r.voce === "Sottocategoria")?.valore ===
        "Privato" &&
      o.result.rows
        .find((r) => r.voce === "Periodicità")
        ?.valore.includes("non prevista"),
  ],
  [
    "Assegna F24 a Rossi per il 2026",
    (o) => o.intent?.operation === "assign_adempimento",
  ],
  [
    "Segna LIPE di Verdi come completato",
    (o) => o.azioneEsterna?.operation === "set_status",
  ],
  [
    "Crea scadenza «Inviare fatture» per il 20/01/2027 priorità alta",
    (o) => o.intent?.dueDate === "2027-01-20" && o.intent.priority === "alta",
  ],
  [
    "Crea nota studio «Promemoria agosto»",
    (o) => o.intent?.operation === "create_document",
  ],
  [
    "Crea adempimento Visure trimestrale",
    (o) => o.intent?.adempimentoType === "trimestrale",
  ],
  [
    "Elimina nota «Checklist chiusura anno»",
    (o) => o.intent?.operation === "delete_document",
  ],
];

(async () => {
  await initDB();
  let ko = 0;
  for (const [frase, ok] of CASI) {
    let esito = false;
    try {
      esito = Boolean(ok(analizza(frase)));
    } catch (e) {
      console.error(e);
    }
    if (!esito) ko++;
    console.log(`${esito ? "✅" : "❌"} ${frase}`);
  }
  console.log(
    ko
      ? `\n${ko} prove non superate`
      : `\nTutte le ${CASI.length} prove superate`,
  );
  process.exit(ko ? 1 : 0);
})();
