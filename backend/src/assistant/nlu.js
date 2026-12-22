/**
 * NLU.JS — Il «cervello» locale dell'assistente.
 *
 * Capisce richieste in italiano (con gli acronimi del gestionale), decide se
 * rispondere, aprire una pagina, cercare dati, fare un riepilogo, spiegare un
 * termine o preparare una modifica da confermare. Gira interamente sul computer
 * del gestionale: nessun modello esterno, nessun download.
 */
const { caricaCatalogo, estrai, norm, haParola } = require("./catalogo");
const R = require("./ricerca");
const A = require("./azioni");
const { GLOSSARIO, FAQ, GUIDA } = require("./guida");

const ETICHETTE_PAGINA = {
  dashboard: "Dashboard",
  clienti: "Clienti",
  scadenzario: "Scadenzario cliente",
  scadenzario_globale: "Vista Globale",
  sintesi: "Sintesi Adempimenti",
  adempimenti: "Adempimenti",
  tipologie: "Tipologie",
  appunti: "Scadenze Studio",
  pagina_bianca: "Note e documenti",
  cestino: "Cestino",
  scorciatoie: "Scorciatoie",
};
const PAGINE = [
  ["scorciatoie", /\b(scorciatoie|tasti rapidi|shortcut\w*)\b/],
  [
    "scadenzario_globale",
    /\b(vista globale|scadenzario globale|globale|tutte le scadenze)\b/,
  ],
  ["sintesi", /\bsintesi\b/],
  ["appunti", /\b(scadenze (dello )?studio|appunti|promemoria|agenda)\b/],
  ["pagina_bianca", /\b(note e documenti|pagina bianca|note|documenti|nota)\b/],
  ["cestino", /\bcestino\b/],
  ["tipologie", /\b(tipologie|tipologia|sottotipologie)\b/],
  ["adempimenti", /\b(catalogo adempimenti|adempimenti)\b/],
  ["scadenzario", /\b(scadenzario|scadenze|scadenza)\b/],
  ["clienti", /\b(clienti|anagrafica|anagrafiche|rubrica)\b/],
  [
    "dashboard",
    /\b(dashboard|home|cruscotto|pagina iniziale|centro funzioni)\b/,
  ],
];

const al = (n, s, p) => (n === 1 ? s : p);
const SALUTI = [
  "Ciao! Chiedimi dati, apri una sezione o prepara un’operazione. Scrivi «guida» per vedere cosa so fare.",
];

function haFiltri(ex) {
  return Boolean(
    ex.year ||
    ex.stati.length ||
    ex.adempimentoIds.length ||
    ex.tipologiaIds.length ||
    ex.sottotipologiaIds.length ||
    ex.clienteIds.length ||
    ex.mese ||
    ex.meseScadenza ||
    ex.trimestre ||
    ex.semestre ||
    ex.scadute ||
    ex.inScadenza ||
    ex.importoMin != null ||
    ex.importoMax != null ||
    ex.senzaImporto ||
    ex.citta ||
    ex.contabilita !== undefined,
  );
}

function filtriDa(ex, entity) {
  const f = { entity };
  if (ex.year) f.year = ex.year;
  if (ex.stati.length) f.stati = ex.stati;
  if (
    ex.adempimentoIds.length &&
    !(entity === "clienti" && ex.periodicita && !ex.adempimentiNomi.length)
  )
    f.adempimentoIds = ex.adempimentoIds;
  if (ex.tipologiaIds.length) f.tipologiaIds = ex.tipologiaIds;
  if (ex.sottotipologiaIds.length) f.sottotipologiaIds = ex.sottotipologiaIds;
  if (ex.clienteIds.length === 1) f.clienteId = ex.clienteIds[0];
  else if (ex.clienteIds.length > 1 && ex.clienteToken)
    f.searchTerm = ex.clienteToken;
  for (const k of [
    "mese",
    "meseScadenza",
    "trimestre",
    "semestre",
    "scadute",
    "importoMin",
    "importoMax",
    "senzaImporto",
    "citta",
    "contabilita",
    "campoMancante",
    "senzaAdempimenti",
    "priorita",
  ]) {
    if (ex[k] !== undefined && ex[k] !== null) f[k] = ex[k];
  }
  if (ex.inScadenza && ex.entroGiorni) f.entroGiorni = ex.entroGiorni;
  else if (ex.inScadenza && !ex.scadute && !ex.meseScadenza) f.entroGiorni = 30;
  if (entity === "clienti" && ex.periodicita) f.periodicita = ex.periodicita;
  if (entity === "adempimenti" && ex.periodicita)
    f.periodicita = ex.periodicita;
  return f;
}

const STOP_RESTO =
  /\b(mostr\w*|dammi|dimmi|elenc\w*|lista|cerca\w*|trova\w*|vedere|visualizz\w*|fammi|fai|quant\w*|quali|quale|qual|chi|che|cosa|tutt\w*|ogni|ancora|ho|hai|abbiamo|ci|sono|siamo|c|e|a|i|il|lo|la|le|gli|un|una|uno|di|del|dello|della|dei|degli|delle|da|dal|dalla|dai|dalle|in|nel|nella|nei|nelle|su|sul|sulla|per|con|senza|tra|fra|anno|anni|client\w*|scadenz\w*|adempiment\w*|nota|note|document\w*|appunt\w*|promemoria|cestino|tipolog\w*|sottotipolog\w*|configurazion\w*|stato|stati|importo|importi|euro|mese|mesi|trimestre|semestre|data|quest|questo|questa|scors\w*|prossim\w*|attual\w*|corrent\w*|mio|mia|miei|mie|me|mi|lavor\w*|riguard\w*|relativ\w*|dati|dato|info|informazioni|scheda|schede|studio|gestionale|programma|pagina|sezione|apri\w*|vai|portami|dove|individuale|ditta|ditte|ho|sul|elenco|cerco|vorrei|voglio|puoi|potresti|fammi|tutti|tutte|solo|soltanto|anche|invece|quelle|quelli|quello|quella|oggi|ora|adesso|mostra|riepilog\w*|totale)\b/g;

function restoComeTermine(ex) {
  const r = ex.resto
    .replace(STOP_RESTO, " ")
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return r.length >= 2 ? r.slice(0, 120) : null;
}

function descriviFiltri(f, cat, ex) {
  const p = [];
  if (f.adempimentoIds?.length) {
    const nomi = cat.adempimenti
      .filter((a) => f.adempimentoIds.includes(a.id))
      .map((a) => a.nome);
    p.push(
      nomi.length > 2 ? `${nomi.slice(0, 2).join(", ")}…` : nomi.join(", "),
    );
  }
  if (f.stati?.length)
    p.push(f.stati.map((s) => R.STATI[s]?.toLowerCase() || s).join(" / "));
  if (f.scadute) p.push("già scadute");
  if (f.entroGiorni) p.push(`in scadenza entro ${f.entroGiorni} giorni`);
  if (f.mese) p.push(`periodo ${R.MESI[f.mese].toLowerCase()}`);
  if (f.meseScadenza)
    p.push(`scadenza a ${R.MESI[f.meseScadenza].toLowerCase()}`);
  if (f.trimestre) p.push(`${f.trimestre}° trimestre`);
  if (f.semestre) p.push(`${f.semestre}° semestre`);
  if (f.tipologiaIds?.length)
    p.push(
      cat.tipologie
        .filter((t) => f.tipologiaIds.includes(t.id))
        .map((t) => t.codice)
        .join("/"),
    );
  if (f.sottotipologiaIds?.length)
    p.push(
      [
        ...new Set(
          cat.sottotipologie
            .filter((s) => f.sottotipologiaIds.includes(s.id))
            .map((s) => s.nome),
        ),
      ]
        .join("/")
        .toLowerCase(),
    );
  if (f.clienteId)
    p.push(
      cat.clienti.find((c) => c.id === f.clienteId)?.nome ||
        `cliente ${f.clienteId}`,
    );
  if (f.searchTerm) p.push(`«${f.searchTerm}»`);
  if (f.citta) p.push(`a ${f.citta.replace(/\b\w/g, (c) => c.toUpperCase())}`);
  if (f.importoMin != null) p.push(`importo ≥ ${R.euro(f.importoMin)}`);
  if (f.importoMax != null) p.push(`importo ≤ ${R.euro(f.importoMax)}`);
  if (f.senzaImporto) p.push("senza importo");
  if (f.contabilita === true) p.push("con contabilità");
  if (f.contabilita === false) p.push("senza contabilità");
  if (f.campoMancante) p.push(`senza ${f.campoMancante}`);
  if (f.senzaAdempimenti) p.push("senza adempimenti");
  if (f.priorita) p.push(`priorità ${f.priorita}`);
  if (f.periodicita) p.push(f.periodicita);
  if (f.year) p.push(String(f.year));
  return p.join(" · ");
}

function rispostaRicerca(f, cat, ex, { quanti, aprire, t0 }) {
  // raggruppamenti espliciti: «per stato», «per adempimento»…
  const g = t0.match(
    /\b(?:per|suddivis\w* per|raggruppat\w* per|distribuzione per)\s+(stato|adempiment\w*|client\w*|tipolog\w*|mese|periodo)\b/,
  );
  if (g && ["scadenze", "clienti"].includes(f.entity)) {
    const chiave = g[1].startsWith("adem")
      ? "adempimento"
      : g[1].startsWith("client")
        ? "cliente"
        : g[1].startsWith("tipo")
          ? "tipologia"
          : g[1] === "stato"
            ? "stato"
            : "mese";
    if (f.entity === "clienti" && chiave === "tipologia") {
      const result = R.raggruppaClienti(f);
      return {
        reply: `Ecco i clienti attivi suddivisi per tipologia (${result.rows.reduce((s, r) => s + r.clienti, 0)} in totale).`,
        result,
      };
    }
    const result = R.raggruppaScadenze({ ...f, entity: "scadenze" }, chiave);
    const tot = result.rows.reduce((s, r) => s + r.totale, 0);
    return {
      reply: `Ecco le scadenze${descriviFiltri(f, cat, ex) ? ` (${descriviFiltri(f, cat, ex)})` : ""} suddivise per ${chiave === "mese" ? "periodo" : chiave}: ${tot} in totale.`,
      result,
    };
  }

  // «quanti clienti ho?» senza filtri → conteggio per tipologia
  if (f.entity === "clienti" && quanti && Object.keys(f).length === 1) {
    const result = R.raggruppaClienti(f);
    const tot = result.rows.reduce((s, r) => s + r.clienti, 0);
    return {
      reply: `Hai ${tot} ${al(tot, "cliente attivo", "clienti attivi")}.`,
      result,
    };
  }
  if (f.entity === "scadenze" && quanti && Object.keys(f).length === 1) {
    const result = R.raggruppaScadenze(f, "stato");
    const tot = result.rows.reduce((s, r) => s + r.totale, 0);
    return {
      reply: `Nel ${f.year || R.annoCorrente()} ci sono ${tot} ${al(tot, "scadenza assegnata", "scadenze assegnate")}.`,
      result,
    };
  }

  const result = R.eseguiRicerca(f, 0);
  const desc = descriviFiltri(f, cat, ex);
  const n = result.rows.length;
  const piu = result.truncated ? " o più" : "";
  let reply;
  if (f.entity === "scadenze") {
    const t = result.totali || {};
    const tot = t.n || 0;
    if (!tot) {
      reply = `Non ho trovato scadenze${desc ? ` per: ${desc}` : ""}.`;
      const altri = [];
      for (const anno of [
        (f.year || R.annoCorrente()) - 1,
        (f.year || R.annoCorrente()) + 1,
      ]) {
        const x = R.totaliScadenze({ ...f, year: anno });
        if (x.n) altri.push(`${x.n} nel ${anno}`);
      }
      reply += altri.length
        ? ` In altri anni ne ho trovate: ${altri.join(", ")}.`
        : " Prova a cambiare anno, stato o adempimento.";
    } else {
      const parti = [];
      if (t.da_fare) parti.push(`${t.da_fare} da fare`);
      if (t.in_corso) parti.push(`${t.in_corso} in corso`);
      if (t.completato)
        parti.push(
          `${t.completato} ${al(t.completato, "completata", "completate")}`,
        );
      const cl =
        ex.clienteIds.length === 1
          ? ""
          : ` su ${t.clienti} ${al(t.clienti, "cliente", "clienti")}`;
      const importo = t.importo
        ? ` Importi complessivi: ${R.euro(t.importo)}.`
        : "";
      const scad = t.scadute
        ? ` ⚠ ${t.scadute} ${al(t.scadute, "è già scaduta", "sono già scadute")} e ancora ${al(t.scadute, "aperta", "aperte")}.`
        : "";
      if (quanti && /\bclient\w*/.test(t0))
        reply = `${t.clienti} ${al(t.clienti, "cliente ha", "clienti hanno")} ${tot} ${al(tot, "scadenza", "scadenze")}${desc ? ` (${desc})` : ""}.`;
      else
        reply = `${quanti ? "Ci sono" : "Ho trovato"} ${tot} ${al(tot, "scadenza", "scadenze")}${desc ? ` (${desc})` : ""}${cl}${parti.length ? `: ${parti.join(", ")}` : ""}.${scad}${importo}`;
    }
  } else if (!n) {
    const nomi = {
      clienti: "clienti",
      appunti: "scadenze dello studio",
      note: "note",
      adempimenti: "adempimenti",
      tipologie: "tipologie",
      sottotipologie: "sottotipologie",
      cestino: "elementi nel cestino",
      configurazioni: "configurazioni",
    };
    reply = `Non ho trovato ${nomi[f.entity]}${desc ? ` per: ${desc}` : ""}.`;
  } else {
    const nomi = {
      clienti: ["cliente", "clienti"],
      appunti: ["scadenza dello studio", "scadenze dello studio"],
      note: ["nota", "note"],
      adempimenti: ["adempimento", "adempimenti"],
      tipologie: ["tipologia", "tipologie"],
      sottotipologie: ["sottotipologia", "sottotipologie"],
      cestino: ["elemento nel cestino", "elementi nel cestino"],
      configurazioni: ["configurazione", "configurazioni"],
    }[f.entity];
    reply = `${quanti ? (f.entity === "clienti" ? al(n, "C’è", "Ci sono") : "Ci sono") : "Ho trovato"} ${n}${piu} ${al(n, nomi[0], nomi[1])}${desc ? ` (${desc})` : ""}.`;
    if (f.entity === "appunti") {
      const sc = result.rows.filter((r) =>
        String(r.scadenza).includes("scaduta"),
      ).length;
      if (sc) reply += ` ⚠ ${sc} già ${al(sc, "scaduta", "scadute")}.`;
    }
  }
  const out = { reply, result };
  if (aprire && result.page)
    out.navigate = {
      page:
        result.clienteId && f.entity === "scadenze"
          ? "scadenzario"
          : result.page,
      clienteId: result.clienteId,
      anno: f.year,
    };
  return out;
}

function spiegazione(t0, ex, cat) {
  const trovati = [];
  for (const voce of GLOSSARIO) {
    const chiave = voce.chiavi.map(norm).find((k) => haParola(t0, k));
    if (chiave) trovati.push({ voce, chiave });
  }
  const utili = trovati.filter(
    (x) =>
      !trovati.some(
        (y) =>
          y !== x &&
          y.chiave.length > x.chiave.length &&
          y.chiave.split(" ").includes(x.chiave),
      ),
  );
  const visti = new Set();
  const righe = utili
    .filter((x) =>
      visti.has(x.voce.titolo) ? false : visti.add(x.voce.titolo),
    )
    .map((x) => `• ${x.voce.titolo}: ${x.voce.testo}`);
  if (righe.length)
    return `${righe.join("\n")}\n\n(Spiegazione del programma, non consulenza fiscale.)`;
  if (ex.adempimentoIds.length) {
    const a = cat.adempimenti
      .filter((x) => ex.adempimentoIds.includes(x.id))
      .slice(0, 4);
    return a
      .map((x) => `• ${x.codice}: ${x.nome}, adempimento ${x.scadenza_tipo}.`)
      .join("\n");
  }
  return null;
}

function risposteFaq(t0) {
  for (const f of FAQ)
    if (f.chiavi.some((k) => t0.includes(norm(k)))) return f.testo;
  return null;
}

function ricercaLibera(term, cat) {
  const prove = [
    ["clienti", "clienti"],
    ["scadenze", "scadenze"],
    ["appunti", "scadenze dello studio"],
    ["note", "note"],
    ["adempimenti", "adempimenti"],
  ];
  for (const [entity, nome] of prove) {
    const result = R.eseguiRicerca({ entity, searchTerm: term }, 0);
    if (result.rows.length)
      return {
        reply: `Ho cercato «${term}» e ho trovato ${result.rows.length}${result.truncated ? " o più" : ""} risultati tra ${nome}.`,
        result,
      };
  }
  return null;
}

/**
 * Analizza il messaggio. Restituisce un oggetto con uno o più dei campi:
 * reply, result, navigate, intent (da preparare), azioneEsterna, guida, apriManuale, filtri.
 */
function analizza(text, ctx = {}) {
  const cat = caricaCatalogo();
  const t0 = norm(text);
  if (!t0)
    return {
      reply:
        "Scrivi cosa vuoi fare: ad esempio «scadenze F24 da fare» o «apri Clienti».",
    };

  if (
    /^(ciao|salve|buongiorno|buonasera|buon pomeriggio|hey|ehi|hola)\b/.test(
      t0,
    ) &&
    t0.split(" ").length <= 4
  )
    return { reply: SALUTI[0] };
  if (
    /^(grazie|ok grazie|perfetto|grazie mille)\b/.test(t0) &&
    t0.split(" ").length <= 4
  )
    return { reply: "Prego! Se ti serve altro, scrivimi pure." };

  // manuale PDF
  if (
    /\b(manuale|guida pdf|pdf)\b/.test(t0) &&
    /\b(apri|aprimi|mostra\w*|vedere|scarica\w*|dammi|vai)\b/.test(t0)
  )
    return {
      reply: "Apro il manuale PDF in una nuova scheda.",
      apriManuale: true,
    };

  // guida / aiuto
  if (
    /\b(guida|aiuto|help|istruzioni|come si usa|come funziona l assistente|cosa (puoi|sai) fare|che cosa (puoi|sai) fare|comandi|esempi|cosa posso (chiederti|chiedere|fare))\b/.test(
      t0,
    ) &&
    !/\b(clienti|scadenze) /.test(t0)
  )
    return {
      reply: "Ecco la guida: puoi toccare un esempio per provarlo.",
      guida: GUIDA,
    };

  const ex = estrai(text, cat);

  // spiegazioni e acronimi
  const chiedeSpiegazione =
    /\b(cosa (significa|vuol dire|sono|e)|che cos e|cos e|che cosa (e|sono|significa)|spieg\w*|significato|a cosa serve|differenza|che differenza|cosa vuol dire|sigla|acronimo)\b/.test(
      t0,
    );
  if (chiedeSpiegazione) {
    const s = spiegazione(t0, ex, cat);
    if (s) return { reply: s };
  }
  if (/\bcome\b/.test(t0) && !/\b(sono|stanno|va|vanno)\b/.test(t0)) {
    const faq = risposteFaq(t0);
    if (faq) return { reply: faq };
  }
  const soloTermine = GLOSSARIO.find((v) =>
    v.chiavi.map(norm).includes(t0.replace(/\?/g, "").trim()),
  );
  if (soloTermine)
    return {
      reply: `${soloTermine.titolo}: ${soloTermine.testo}\n\n(Spiegazione del programma, non consulenza fiscale.)`,
    };

  // ─── azioni (sempre con conferma) ────────────────────────────────────────
  const verbo = {
    svuota: /\bsvuota\w*\b/.test(t0) && /\bcestino\b/.test(t0),
    ripristina: /\b(ripristin\w*|recuper\w*)\b/.test(t0),
    elimina:
      /\b(elimina|eliminare|eliminami|cancella|cancellare|cancellami|rimuovi|rimuovere|togli|butta|cestina)\b/.test(
        t0,
      ),
    crea: /\b(crea|creare|creami|aggiungi|aggiungere|aggiungimi|inserisci|inserire|registra|registrare|nuovo|nuova)\b/.test(
      t0,
    ),
    assegna:
      /\b(assegna|assegnare|assegnami|applica|applicare|attribuisci|associa)\b/.test(
        t0,
      ),
    stato:
      /\b(segna|segnare|segnami|marca|marcare|imposta|metti|porta|riapri|riaprire|completa|completare|completami|chiudi|chiudere|avvia)\b/.test(
        t0,
      ),
  };
  let esito = null;
  if (verbo.svuota) esito = A.cestino(text, ex, "svuota");
  else if (verbo.ripristina) esito = A.cestino(text, ex, "ripristina");
  else if (verbo.elimina)
    esito = /\b(definitivamente|per sempre|dal cestino)\b/.test(t0)
      ? A.cestino(text, ex, "elimina")
      : A.eliminaOCompleta("elimina", text, ex, cat);
  else if (verbo.crea) {
    const pos = (re) => {
      const m = t0.match(re);
      return m ? m.index : 1e9;
    };
    const candidati = [
      ["nota", pos(/\b(nota|note|documento)\b/)],
      ["scadenza", pos(/\b(scadenza|appunto|promemoria|attivita)\b/)],
      ["adempimento", pos(/\badempimento\b/)],
      ["cliente", pos(/\bcliente\b/)],
    ].sort((a, b) => a[1] - b[1]);
    const cosa = candidati[0][1] < 1e9 ? candidati[0][0] : null;
    if (cosa === "cliente") esito = A.creaCliente(text, ex, cat);
    else if (cosa === "scadenza") esito = A.creaScadenzaStudio(text, ex, cat);
    else if (cosa === "nota") esito = A.creaNota(text, cat);
    else if (cosa === "adempimento") esito = A.creaAdempimento(text, ex, cat);
    else
      esito = {
        errore:
          "Cosa vuoi creare? Posso creare un cliente, una scadenza dello studio, una nota o un adempimento. Esempio: «Crea cliente Mario Bianchi PF ditta ordinario mensile».",
      };
  } else if (verbo.assegna) esito = A.assegna(text, ex, cat);
  else if (verbo.stato) {
    const completa =
      /\b(completa|completare|completami|chiudi|chiudere)\b/.test(t0) ||
      (/\bsegn\w*/.test(t0) && /\bcompletat\w*|\bfatt\w*|\bchius\w*/.test(t0));
    esito =
      ex.clienteIds.length && ex.adempimentoIds.length
        ? A.cambiaStato(text, ex, cat)
        : completa
          ? A.eliminaOCompleta("completa", text, ex, cat)
          : A.cambiaStato(text, ex, cat);
  }
  if (esito) {
    if (esito.errore)
      return {
        reply: esito.errore,
        suggerimenti: esito.suggerimenti,
        apri: esito.apri,
      };
    return esito;
  }

  // ─── riepiloghi generali ─────────────────────────────────────────────────
  const quanti = /\b(quant[ie]|conta\w*|numero di|totale|in tutto)\b/.test(t0);
  const aprire =
    /\b(apri|aprimi|vai|andiamo|portami|porta|passa|torna|mostrami la (pagina|sezione)|visualizza la (pagina|sezione))\b/.test(
      t0,
    );

  const parlaClienteSolo =
    ex.clienteIds.length === 1 &&
    !restoComeTermine(ex) &&
    !ex.adempimentoIds.length &&
    !ex.stati.length &&
    !haFiltriSenzaCliente(ex);
  const paroleEntita =
    /\b(scadenz\w*|adempiment\w*|client\w*|note|nota|document\w*|appunt\w*|promemoria|cestino|tipolog\w*|sottotipolog\w*|configurazion\w*|importi?|versament\w*|dichiarazion\w*)\b/.test(
      t0,
    );

  if (
    /\b(riepilog\w*|panoramica|situazione generale|statistich\w*|sintesi generale|resoconto)\b/.test(
      t0,
    ) &&
    !ex.clienteIds.length &&
    !paroleEntita
  ) {
    return {
      reply: "Ecco il riepilogo aggiornato dal gestionale.",
      result: R.riepilogoGenerale(ex.year),
      navigate: aprire ? { page: "dashboard" } : undefined,
    };
  }
  if (
    /\b(riepilog\w*|situazione|scheda|dimmi tutto|tutto su|panoramica|cosa ha fatto|che cosa ha|cosa ha|cosa abbiamo fatto|cosa e stato fatto|a che punto|avanzamento|stato lavori)\b/.test(
      t0,
    ) &&
    ex.clienteIds.length === 1
  ) {
    const result = R.schedaCliente(ex.clienteIds[0], ex.year);
    if (result)
      return {
        reply: `Ecco la scheda di ${result.rows[0].valore}.`,
        result,
        navigate: aprire
          ? {
              page: "scadenzario",
              clienteId: result.clienteId,
              anno: result.anno,
            }
          : undefined,
      };
  }

  // ─── navigazione verso una pagina ────────────────────────────────────────
  if (aprire) {
    const nav = PAGINE.find(([, re]) => re.test(t0));
    const pagina = nav?.[0];
    if (
      ex.clienteIds.length === 1 &&
      (!pagina ||
        ["scadenzario", "adempimenti"].includes(pagina) ||
        !paroleEntita)
    )
      return {
        reply: `Apro lo scadenzario di ${ex.clienteNomi[0]}.`,
        navigate: {
          page: "scadenzario",
          clienteId: ex.clienteIds[0],
          anno: ex.year,
        },
      };
    if (
      pagina &&
      !haFiltriSenzaCliente(ex) &&
      !ex.adempimentoIds.length &&
      !ex.clienteIds.length
    )
      return {
        reply: `Apro «${ETICHETTE_PAGINA[pagina]}».`,
        navigate: { page: pagina, anno: ex.year },
      };
    if (pagina === "clienti" && ex.clienteIds.length)
      return {
        reply: `Apro «Clienti» filtrando ${ex.clienteNomi[0]}.`,
        navigate: { page: "clienti", search: ex.clienteToken },
      };
    // «apri le scadenze F24 da fare»: mostra i dati E apre la pagina giusta (sotto)
  }

  // ─── ricerche e conteggi ─────────────────────────────────────────────────
  let entity = scegliEntita(t0, ex);
  const ult = ctx.ultimiFiltri;
  const entitaEsplicita =
    /\b(client\w*|scadenz\w*|adempiment\w*|note|nota|document\w*|appunt\w*|promemoria|cestino|tipolog\w*|sottotipolog\w*|configurazion\w*)\b/.test(
      t0,
    );
  if (
    (!entity || !entitaEsplicita) &&
    ult &&
    haFiltri(ex) &&
    t0.split(" ").length <= 8 &&
    !restoComeTermine(ex)
  ) {
    // domanda di seguito: «e per il 2025?», «solo quelle completate»
    const nuovi = filtriDa(ex, ult.entity);
    const f = { ...ult, ...nuovi, entity: ult.entity };
    if (ex.stati.length) f.stati = ex.stati;
    return {
      ...rispostaRicerca(f, cat, ex, { quanti, aprire, t0 }),
      filtri: f,
    };
  }
  if (!entity && parlaClienteSolo) {
    const result = R.schedaCliente(ex.clienteIds[0], ex.year);
    if (result)
      return {
        reply: `Ecco la scheda di ${result.rows[0].valore}. Posso aprirne lo scadenzario.`,
        result,
        navigate: undefined,
      };
  }
  if (!entity && haFiltri(ex))
    entity =
      ex.clienteIds.length || ex.adempimentoIds.length || ex.stati.length
        ? "scadenze"
        : ex.tipologiaIds.length || ex.sottotipologiaIds.length || ex.citta
          ? "clienti"
          : "scadenze";
  if (entity) {
    const f = filtriDa(ex, entity);
    const term = restoComeTermine(ex);
    if (
      term &&
      !ex.clienteIds.length &&
      [
        "clienti",
        "appunti",
        "note",
        "adempimenti",
        "tipologie",
        "sottotipologie",
        "cestino",
        "scadenze",
      ].includes(entity) &&
      !ex.adempimentoIds.length
    )
      f.searchTerm = term;
    return {
      ...rispostaRicerca(f, cat, ex, { quanti, aprire, t0 }),
      filtri: f,
    };
  }

  // ─── ultima spiaggia: ricerca libera sul testo ───────────────────────────
  const term = restoComeTermine(ex);
  if (term) {
    const libera = ricercaLibera(term, cat);
    if (libera) return libera;
  }
  return {
    reply:
      "Non ho capito bene la richiesta. Prova ad esempio: «scadenze F24 da fare», «clienti PF forfettari», «apri Rossi», «cosa significa LIPE?». Scrivi «guida» per tutti gli esempi.",
    suggerimenti: [
      "Scadenze F24 da fare",
      "Quanti clienti ho?",
      "Adempimenti scaduti",
      "Guida",
    ],
  };
}

function haFiltriSenzaCliente(ex) {
  return Boolean(
    ex.year ||
    ex.stati.length ||
    ex.tipologiaIds.length ||
    ex.sottotipologiaIds.length ||
    ex.mese ||
    ex.meseScadenza ||
    ex.trimestre ||
    ex.semestre ||
    ex.scadute ||
    ex.inScadenza ||
    ex.importoMin != null ||
    ex.importoMax != null ||
    ex.senzaImporto ||
    ex.citta ||
    ex.contabilita !== undefined ||
    ex.campoMancante ||
    ex.senzaAdempimenti,
  );
}

function scegliEntita(t0, ex) {
  if (/\b(scadenz\w* (dello )?studio|appunt\w*|promemoria|agenda)\b/.test(t0))
    return "appunti";
  if (
    /\b(nota|note|document\w*|pagina bianca)\b/.test(t0) &&
    !ex.adempimentiNomi.some((n) => n.startsWith("note operative"))
  )
    return "note";
  if (/\bcestino\b|\beliminat[aeoi]\b/.test(t0)) return "cestino";
  if (/\bsottotipolog/.test(t0)) return "sottotipologie";
  if (/\btipolog/.test(t0) && !/\bclient\w*/.test(t0)) return "tipologie";
  if (/\bconfigurazion/.test(t0)) return "configurazioni";
  const filtriPeriodo =
    ex.stati.length ||
    ex.scadute ||
    ex.inScadenza ||
    ex.mese ||
    ex.meseScadenza ||
    ex.trimestre ||
    ex.semestre ||
    ex.importoMin != null ||
    ex.importoMax != null ||
    ex.senzaImporto;
  const parlaClienti =
    /\b(client\w*|anagrafic\w*|professionist\w*|societa|associazion\w*)\b/.test(
      t0,
    ) ||
    ex.tipologiaIds.length ||
    ex.sottotipologiaIds.length ||
    ex.citta ||
    ex.campoMancante ||
    ex.senzaAdempimenti ||
    ex.contabilita !== undefined;
  const parlaScadenze =
    /\b(scadenz\w*|adempiment\w*|versament\w*|dichiarazion\w*|liquidazion\w*|importo|importi|periodi|scadenzario)\b/.test(
      t0,
    );
  if (
    /\badempiment\w*\b/.test(t0) &&
    !filtriPeriodo &&
    !ex.clienteIds.length &&
    !ex.year &&
    /\b(quali|elenco|elenca|catalogo|disponibil\w*|esistono|ci sono|tipi di|lista)\b/.test(
      t0,
    ) &&
    !/\bassegnat\w*/.test(t0)
  )
    return "adempimenti";
  if (
    filtriPeriodo ||
    parlaScadenze ||
    (ex.adempimentoIds.length && !(parlaClienti && !ex.stati.length))
  ) {
    if (parlaClienti && !filtriPeriodo && !/\bscadenz\w*/.test(t0))
      return "clienti";
    return "scadenze";
  }
  if (parlaClienti || ex.clienteIds.length > 1) return "clienti";
  return null;
}

module.exports = { analizza, ETICHETTE_PAGINA };
