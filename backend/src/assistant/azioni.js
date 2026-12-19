/**
 * AZIONI.JS — Trasforma una richiesta di modifica in un'«intenzione» da confermare.
 * Nessuna modifica avviene qui: il gestionale mostra una proposta e la applica
 * solo dopo la conferma dell'utente (route /assistant/confirm).
 * In più gestisce il cambio di stato di un adempimento (set_status).
 */
const { queryAll, queryOne, runQuery } = require("../config/database");
const { norm, estrai } = require("./catalogo");
const { oggiISO, MESI, STATI, annoCorrente } = require("./ricerca");
const {
  percorsiDi,
  risolviClassificazione,
  elencoScelte,
  periodicitaAmmesse,
  etichettaPercorso,
} = require("../config/percorsi");

const CAMPI = [
  "kind",
  "reply",
  "page",
  "entity",
  "searchTerm",
  "year",
  "status",
  "activeOnly",
  "operation",
  "targetId",
  "targetName",
  "categoryName",
  "adempimentoName",
  "noteTitle",
  "content",
  "dueDate",
  "priority",
  "documentType",
  "adempimentoType",
  // classificazione completa del cliente (tipologia → sottocategoria → regime → periodicità → contabilità)
  "subcategoryCode",
  "clientPeriodicity",
  "hasAccounting",
  "adempimentoKind",
];
function intent(operation, campi) {
  const o = Object.fromEntries(CAMPI.map((c) => [c, null]));
  return { ...o, kind: "prepare_action", operation, ...campi };
}
const errore = (messaggio, extra) => ({ errore: messaggio, ...(extra || {}) });

/** Frase completa per ogni percorso del JSON: il tocco su un pulsante la invia all'assistente. */
function fraseCreaCliente(nome, tipCodice, p, periodicita) {
  const parti = [
    `Crea cliente «${nome}»`,
    tipCodice,
    p.col2_value,
    p.col3_value,
    periodicita,
  ].filter(Boolean);
  return parti.join(" ");
}
/** Pulsanti di scelta (sottocategorie o periodicità) + preimpostazione Vista globale/Sintesi sulla tipologia. */
function aiutoCreazione(nome, tip, percorsi, periodicita) {
  const suggerimenti = [];
  for (const p of percorsi) {
    const per = periodicitaAmmesse(p);
    if (periodicita || !per.length || p.isForfettario)
      suggerimenti.push([
        etichettaPercorso(p),
        fraseCreaCliente(nome, tip.codice, p, periodicita || null),
      ]);
    else
      suggerimenti.push([
        etichettaPercorso(p),
        fraseCreaCliente(nome, tip.codice, p, null),
      ]);
  }
  let clienteIds = [];
  try {
    clienteIds = queryAll(
      `SELECT DISTINCT c.id FROM clienti c JOIN clienti_config_annuale cc ON cc.id_cliente = c.id
       WHERE c.attivo = 1 AND cc.id_tipologia = ?`,
      [tip.id],
    ).map((r) => r.id);
  } catch (e) {
    /* solo di cortesia */
  }
  return {
    suggerimenti,
    apri: { tipi: [tip.codice], clienteIds, mancanti: true },
  };
}

function citato(orig) {
  const m = String(orig).match(/[“"«]([^”"»]{2,160})[”"»]/);
  return m ? m[1].trim() : null;
}
const SIGLE = new Set([
  "srl",
  "srls",
  "spa",
  "snc",
  "sas",
  "sapa",
  "asd",
  "aps",
  "ss",
  "onlus",
  "gmbh",
  "ltd",
  "sa",
]);
const PARTICELLE = new Set([
  "di",
  "de",
  "del",
  "della",
  "dei",
  "delle",
  "degli",
  "da",
  "e",
  "il",
  "la",
  "lo",
  "le",
  "dal",
  "dalla",
  "al",
  "in",
  "per",
]);
/** Sistema le maiuscole solo se il testo è tutto minuscolo o tutto maiuscolo; altrimenti rispetta come l'hai scritto. */
function nomeProprio(testo) {
  const t = String(testo || "").trim();
  if (!t || (t !== t.toLowerCase() && t !== t.toUpperCase())) return t;
  return t
    .toLowerCase()
    .split(/(\s+)/)
    .map((p, i, a) => {
      if (/^\s+$/.test(p) || !p) return p;
      const pura = p.replace(/[.,;]/g, "");
      if (SIGLE.has(pura)) return p.toUpperCase();
      if (i > 0 && PARTICELLE.has(pura)) return p;
      return p.replace(
        /(^|['’\-])([a-zà-ù])/g,
        (m, a1, c) => a1 + c.toUpperCase(),
      );
    })
    .join("");
}
function frase(testo) {
  const t = String(testo || "").trim();
  return t && t === t.toLowerCase()
    ? t.charAt(0).toUpperCase() + t.slice(1)
    : t;
}

function senzaCitato(orig) {
  return String(orig).replace(/[“"«][^”"»]{2,160}[”"»]/, " ");
}

function scegliCliente(ex, ruolo = "il cliente") {
  if (ex.clienteIds.length === 1)
    return { id: ex.clienteIds[0], nome: ex.clienteNomi[0] };
  if (ex.clienteIds.length > 1)
    return errore(
      `Ho trovato più clienti che corrispondono: ${ex.clienteNomi.slice(0, 6).join(", ")}. Scrivi il nome completo di ${ruolo}.`,
    );
  return null;
}
function scegliAdempimento(ex, cat) {
  if (ex.adempimentoIds.length === 1)
    return cat.adempimenti.find((a) => a.id === ex.adempimentoIds[0]);
  if (ex.adempimentoIds.length > 1) {
    const nomi = cat.adempimenti
      .filter((a) => ex.adempimentoIds.includes(a.id))
      .map((a) => `${a.codice} (${a.nome})`);
    return errore(`Quale adempimento intendi? ${nomi.slice(0, 6).join("; ")}.`);
  }
  return null;
}

/** Trova un record per titolo: virgolette → esatto/contenuto; altrimenti parole in comune. */
function trovaPerTitolo(righe, campo, orig, ex) {
  const q = citato(orig);
  const cerca = norm(
    q ||
      ex.resto
        .replace(
          /\b(elimin\w*|cancell\w*|rimuov\w*|complet\w*|segna\w*|come|fatt\w*|chiud\w*|scadenz\w*|appunt\w*|promemoria|nota|note|document\w*|studio|cliente|il|lo|la|l|l'|un|una|del|della|di|dal|dallo|nel|dalla|e)\b/g,
          " ",
        )
        .replace(/\s+/g, " ")
        .trim(),
  );
  if (!cerca) return { nessuno: true };
  const esatti = righe.filter((r) => norm(r[campo]) === cerca);
  if (esatti.length === 1) return { riga: esatti[0] };
  const contenuti = righe.filter(
    (r) => norm(r[campo]).includes(cerca) || cerca.includes(norm(r[campo])),
  );
  if (contenuti.length === 1) return { riga: contenuti[0] };
  if (contenuti.length > 1) return { ambigui: contenuti };
  const parole = cerca.split(" ").filter((x) => x.length > 2);
  if (!parole.length) return { nessuno: true };
  const punteggi = righe
    .map((r) => ({
      r,
      p: parole.filter((w) => norm(r[campo]).includes(w)).length,
    }))
    .filter((x) => x.p > 0);
  if (!punteggi.length) return { nessuno: true };
  const max = Math.max(...punteggi.map((x) => x.p));
  const migliori = punteggi.filter((x) => x.p === max).map((x) => x.r);
  return migliori.length === 1 ? { riga: migliori[0] } : { ambigui: migliori };
}

function titoloNonCitato(orig, dopoRe) {
  const m = String(orig).match(dopoRe);
  if (!m) return null;
  let r = m[1];
  r = r.split(
    /\s+(?:per il|per la|per l[’']?|entro|il giorno|con priorit|priorit|per (?:il )?cliente|cliente|scade|scadenza il|data|contenuto|testo|con (?:testo|contenuto)|alle?|domani|oggi|dopodomani|tra|fra)\b/i,
  )[0];
  r = r.replace(/\b\d{1,2}[/\-.]\d{1,2}(?:[/\-.]\d{2,4})?\b.*$/, "").trim();
  return r.replace(/^[:\-–\s]+|[,.;:\s]+$/g, "") || null;
}

// ─── costruzione intenzioni ──────────────────────────────────────────────────
// parole che chiudono il nome del cliente e iniziano la classificazione
const FINE_NOME_CLIENTE =
  "tipologia|tipo|categoria|come|pf\\b|sp\\b|sc\\b|ass\\b|persona fisica|persone fisiche|societ[aà]|associazione|" +
  "privato\\b|socio\\b|ditta\\b|professionista\\b|ordinari[oa]\\b|semplificat[oa]\\b|forfettari[oa]\\b|" +
  "mensile\\b|trimestrale\\b|annuale\\b|(?:con|senza)\\s+(?:la\\s+)?contabilit[aà]|(?:per il|nel|anno)\\s+20\\d{2}";

function creaCliente(orig, ex, cat) {
  let nome = citato(orig);
  if (!nome) {
    const m = orig.match(
      new RegExp(
        `\\bcliente\\s+(?:chiamato\\s+|di nome\\s+|denominato\\s+)?(.+?)(?=\\s+(?:${FINE_NOME_CLIENTE})|[,.;]|$)`,
        "i",
      ),
    );
    nome = m ? m[1].trim() : null;
  }
  if (!nome || nome.length < 2)
    return errore(
      "Come si chiama il nuovo cliente? Esempio: «Crea cliente Mario Bianchi PF ditta ordinario mensile».",
    );

  // la classificazione si legge solo dal testo che resta tolto il nome (un nome può contenere «Socio», «Ditta»…)
  const resto = orig.replace(nome, " ");
  const cl = estrai(resto, cat, { senzaData: true });

  let tipId = cl.tipologiaIds[0] || ex.tipologiaIds[0];
  if (!tipId) {
    const n = norm(nome);
    const codice = /\b(srl|srls|spa|sapa)\b/.test(n)
      ? "SC"
      : /\b(snc|sas)\b/.test(n)
        ? "SP"
        : /\b(asd|aps|onlus)\b/.test(n)
          ? "ASS"
          : null;
    tipId = cat.tipologie.find((t) => t.codice === codice)?.id;
  }
  if (!tipId && cl.sottotipologiaIds.length) {
    // «ditta forfettario» senza scrivere PF: la tipologia si deduce se è una sola
    const tipDeduce = [
      ...new Set(
        cat.sottotipologie
          .filter((s) => cl.sottotipologiaIds.includes(s.id))
          .map((s) => s.id_tipologia),
      ),
    ];
    if (tipDeduce.length === 1) tipId = tipDeduce[0];
  }
  const tip = cat.tipologie.find((t) => t.id === tipId);
  if (!tip)
    return errore(
      `Che tipologia ha il cliente «${nome}»? Scegli tra: ${cat.tipologie.map((t) => `${t.codice} (${t.nome})`).join(", ")}.`,
      {
        suggerimenti: cat.tipologie.map((t) => [
          `${t.codice} · ${t.nome}`,
          `Crea cliente «${nomeProprio(nome)}» ${t.codice}`,
        ]),
      },
    );

  // sottocategoria: tra i percorsi della tipologia secondo il JSON
  const percorsi = percorsiDi(tip.codice);
  let candidati = percorsi;
  if (cl.sottotipologiaIds.length) {
    const codici = new Set(
      cat.sottotipologie
        .filter((s) => cl.sottotipologiaIds.includes(s.id))
        .map((s) => s.codice),
    );
    candidati = percorsi.filter((p) => codici.has(p.codice));
    if (!candidati.length)
      return errore(
        `Per ${tip.codice} (${tip.nome}) quella sottocategoria non esiste. Le possibili sono: ${elencoScelte(percorsi)}.`,
      );
  }
  const esempio = `Esempio: «Crea cliente ${nomeProprio(nome)} ${tip.codice}${tip.codice === "PF" ? " ditta ordinario mensile" : " ordinaria mensile"}».`;
  if (candidati.length > 1)
    return errore(
      `Che sottocategoria ha «${nomeProprio(nome)}» (${tip.codice})? Scegli tra: ${elencoScelte(candidati)}. ${esempio}`,
      aiutoCreazione(nomeProprio(nome), tip, candidati, cl.periodicita || null),
    );

  const esito = risolviClassificazione({
    tip: tip.codice,
    codice: candidati[0].codice,
    periodicita: cl.periodicita || null,
  });
  if (esito.errore) {
    const serve = esito.percorso && periodicitaAmmesse(esito.percorso);
    const extra =
      serve && serve.length && !cl.periodicita
        ? {
            suggerimenti: serve.map((per) => [
              per.charAt(0).toUpperCase() + per.slice(1),
              fraseCreaCliente(
                nomeProprio(nome),
                tip.codice,
                esito.percorso,
                per,
              ),
            ]),
            apri: aiutoCreazione(nomeProprio(nome), tip, [], null).apri,
          }
        : aiutoCreazione(nomeProprio(nome), tip, [], null);
    return errore(`${esito.errore} ${esempio}`, extra);
  }

  return {
    intent: intent("create_client", {
      targetName: nomeProprio(nome),
      categoryName: tip.nome,
      subcategoryCode: esito.percorso.codice,
      clientPeriodicity: esito.periodicita,
      hasAccounting: cl.contabilita === true,
      year: cl.year || null,
    }),
  };
}

function creaScadenzaStudio(orig, ex0, cat) {
  const titolo =
    citato(orig) ||
    titoloNonCitato(
      orig,
      /\b(?:scadenza(?: dello studio| studio)?|appunto|promemoria|attivit[aà])\s+(.+)$/i,
    );
  if (!titolo || titolo.length < 2)
    return errore(
      "Che titolo ha la scadenza? Esempio: «Crea scadenza «Inviare fatture» per il 20/01/2027 priorità alta».",
    );
  const ex = estrai(senzaCitato(orig).replace(titolo, " "), cat);
  const cl = scegliCliente(ex);
  if (cl?.errore) return cl;
  const contenuto =
    orig.match(/(?:contenuto|testo|descrizione)\s*[:\-]?\s*(.+)$/i)?.[1] ||
    null;
  return {
    intent: intent("create_note", {
      noteTitle: frase(titolo),
      content: contenuto,
      targetName: cl?.nome || null,
      dueDate: ex.data || null,
      priority: ex.priorita || null,
    }),
  };
}

function creaNota(orig, cat) {
  const titolo =
    citato(orig) ||
    titoloNonCitato(
      orig,
      /\b(?:nota|documento)(?: dello studio| studio| cliente)?\s+(.+)$/i,
    );
  const contenuto =
    orig.match(/(?:contenuto|testo|descrizione)\s*[:\-]?\s*(.+)$/i)?.[1] ||
    null;
  if (!titolo && !contenuto)
    return errore(
      "Che titolo o contenuto ha la nota? Esempio: «Crea nota studio «Promemoria agosto»».",
    );
  const ex = estrai(senzaCitato(orig), cat, { senzaData: true });
  const cl = scegliCliente(ex);
  if (cl?.errore) return cl;
  return {
    intent: intent("create_document", {
      noteTitle: frase(titolo),
      content: contenuto,
      documentType: cl ? "cliente" : "studio",
      targetName: cl?.nome || null,
    }),
  };
}

const TIPI_ADEMPIMENTO = [
  ["standard", "Standard"],
  ["contabilita", "Contabilità"],
  ["checkbox", "Checkbox (fatto / non fatto)"],
  ["testo", "Solo testo"],
  ["rate", "A rate"],
];
function creaAdempimento(orig, ex, cat) {
  const nome =
    citato(orig) ||
    titoloNonCitato(
      orig,
      /\badempimento(?: personalizzato)?\s+(.+?)(?:\s+(?:annuale|mensile|trimestrale|semestrale|contabilit|checkbox|spunta|solo testo|a rate|con rate)\b.*)?$/i,
    );
  const periodo = /\bmensile\b/i.test(orig)
    ? "mensile"
    : /\btrimestrale\b/i.test(orig)
      ? "trimestrale"
      : /\bsemestrale\b/i.test(orig)
        ? "semestrale"
        : /\bannuale\b/i.test(orig)
          ? "annuale"
          : null;
  const resto = nome ? orig.replace(nome, " ") : orig;
  const tipo = /contabilit[aà]/i.test(resto)
    ? "contabilita"
    : /\b(checkbox|spunta|check)\b/i.test(resto)
      ? "checkbox"
      : /\b(solo testo|testuale)\b/i.test(resto)
        ? "testo"
        : /\b(a rate|con rate|rateale|rate)\b/i.test(resto)
          ? "rate"
          : "standard";
  if (!nome)
    return errore(
      "Come si chiama il nuovo adempimento? Esempio: «Crea adempimento Visure trimestrale».",
    );
  const base = `Crea adempimento «${frase(nome)}»`;
  if (!periodo)
    return errore(
      `Che periodicità ha «${nome}»? Scegli tra annuale, semestrale, trimestrale o mensile.`,
      {
        suggerimenti: ["annuale", "semestrale", "trimestrale", "mensile"].map(
          (p) => [
            p.charAt(0).toUpperCase() + p.slice(1),
            `${base} ${p}${tipo !== "standard" ? " " + { contabilita: "contabilità", checkbox: "checkbox", testo: "solo testo", rate: "a rate" }[tipo] : ""}`,
          ],
        ),
      },
    );
  return {
    intent: intent("create_adempimento", {
      adempimentoName: frase(nome),
      adempimentoType: periodo,
      adempimentoKind: tipo,
    }),
  };
}

function assegna(orig, ex, cat) {
  const cl = scegliCliente(ex);
  if (cl?.errore) return cl;
  if (!cl)
    return errore(
      "A quale cliente lo assegno? Esempio: «Assegna F24 a Rossi per il 2026».",
    );
  const adp = scegliAdempimento(ex, cat);
  if (adp?.errore) return adp;
  if (!adp)
    return errore(
      "Quale adempimento assegno? Esempio: «Assegna F24 a Rossi per il 2026».",
    );
  return {
    intent: intent("assign_adempimento", {
      targetName: cl.nome,
      adempimentoName: adp.nome,
      year: ex.year || annoCorrente(),
    }),
  };
}

function eliminaOCompleta(verbo, orig, ex, cat) {
  const t = norm(orig);
  const parlaStudio =
    /\b(scadenz\w* (dello )?studio|appunt\w*|promemoria)\b/.test(t);
  const parlaNota = /\b(nota|note|document\w*)\b/.test(t);
  const cl = scegliCliente(ex);
  if (cl?.errore) return cl;
  const adp = scegliAdempimento(ex, cat);
  if (adp?.errore) return adp;

  if (verbo === "completa") {
    if (cl && adp && !parlaStudio)
      return statoAdempimento(orig, ex, cat, cl, adp, "completato");
    const aperti = queryAll(
      "SELECT id, titolo FROM appunti WHERE completato = 0",
    );
    const r = trovaPerTitolo(aperti, "titolo", orig, ex);
    if (r.riga)
      return { intent: intent("complete_note", { noteTitle: r.riga.titolo }) };
    if (r.ambigui)
      return errore(
        `Ci sono più scadenze simili: ${r.ambigui
          .slice(0, 5)
          .map((x) => `«${x.titolo}»`)
          .join(", ")}. Scrivi il titolo completo tra virgolette.`,
      );
    return errore(
      "Quale scadenza dello studio devo segnare come completata? Scrivi il titolo tra virgolette, oppure indica adempimento e cliente (es. «Segna F24 di Rossi come completato»).",
    );
  }

  // eliminazioni
  if (cl && adp && !parlaStudio && !parlaNota)
    return {
      intent: intent("delete_assignment", {
        targetName: cl.nome,
        adempimentoName: adp.nome,
        year: ex.year || annoCorrente(),
      }),
    };
  if (parlaNota) {
    const note = queryAll(
      "SELECT id, titolo FROM pagina_bianca WHERE titolo IS NOT NULL AND TRIM(titolo) <> ''",
    );
    const r = trovaPerTitolo(note, "titolo", orig, ex);
    if (r.riga)
      return {
        intent: intent("delete_document", { noteTitle: r.riga.titolo }),
      };
    if (r.ambigui)
      return errore(
        `Ci sono più note simili: ${r.ambigui
          .slice(0, 5)
          .map((x) => `«${x.titolo}»`)
          .join(", ")}. Scrivi il titolo completo tra virgolette.`,
      );
    return errore(
      "Quale nota devo eliminare? Scrivi il titolo tra virgolette.",
    );
  }
  if (parlaStudio) {
    const appunti = queryAll("SELECT id, titolo FROM appunti");
    const r = trovaPerTitolo(appunti, "titolo", orig, ex);
    if (r.riga)
      return { intent: intent("delete_note", { noteTitle: r.riga.titolo }) };
    if (r.ambigui)
      return errore(
        `Ci sono più scadenze simili: ${r.ambigui
          .slice(0, 5)
          .map((x) => `«${x.titolo}»`)
          .join(", ")}. Scrivi il titolo completo tra virgolette.`,
      );
    return errore(
      "Quale scadenza dello studio devo eliminare? Scrivi il titolo tra virgolette.",
    );
  }
  if (adp && !cl && /\badempimento\b/.test(t))
    return {
      intent: intent("delete_adempimento", { adempimentoName: adp.nome }),
    };
  if (cl) return { intent: intent("delete_client", { targetName: cl.nome }) };
  return errore(
    "Cosa devo eliminare? Indica ad esempio «Elimina cliente Rossi», «Elimina F24 di Rossi 2026» oppure «Elimina nota «Titolo»».",
  );
}

// ─── stato di un adempimento assegnato (non presente nel flusso originale) ───
function statoAdempimento(orig, ex, cat, cl, adp, stato) {
  const where = ["ac.id_cliente = ?", "ac.id_adempimento = ?", "ac.anno = ?"];
  const par = [cl.id, adp.id, ex.year || annoCorrente()];
  if (ex.mese) {
    where.push("ac.mese = ?");
    par.push(ex.mese);
  }
  if (ex.trimestre) {
    where.push("ac.trimestre = ?");
    par.push(ex.trimestre);
  }
  if (ex.semestre) {
    where.push("ac.semestre = ?");
    par.push(ex.semestre);
  }
  const righe = queryAll(
    `SELECT ac.id, ac.anno, ac.mese, ac.trimestre, ac.semestre, ac.stato FROM adempimenti_cliente ac WHERE ${where.join(" AND ")} ORDER BY ac.mese, ac.trimestre, ac.semestre`,
    par,
  );
  if (!righe.length)
    return errore(
      `Non trovo «${adp.nome}» assegnato a ${cl.nome} per il ${par[2]}${ex.mese ? ` (${MESI[ex.mese]})` : ""}. Controlla nello Scadenzario cliente.`,
    );
  const daCambiare = righe.filter((r) => r.stato !== stato);
  if (!daCambiare.length)
    return errore(
      `Tutti i periodi di «${adp.nome}» di ${cl.nome} sono già «${STATI[stato]}».`,
    );
  if (daCambiare.length > 12)
    return errore(
      "Sono troppi periodi in una volta: specifica mese, trimestre o semestre.",
    );
  const etichetta = (r) =>
    (r.mese
      ? MESI[r.mese]
      : r.trimestre
        ? `${r.trimestre}° trimestre`
        : r.semestre
          ? `${r.semestre}° semestre`
          : "Annuale") + ` ${r.anno}`;
  return {
    azioneEsterna: {
      operation: "set_status",
      ids: daCambiare.map((r) => r.id),
      stato,
      clientName: cl.nome,
      clienteId: cl.id,
      anno: par[2],
      adempimentoName: adp.nome,
      description: `Segnare come «${STATI[stato]}» ${adp.nome} di ${cl.nome}: ${daCambiare.map(etichetta).join(", ")} (${daCambiare.length} ${daCambiare.length === 1 ? "periodo" : "periodi"}).`,
    },
  };
}

function cambiaStato(orig, ex, cat) {
  const t = norm(orig);
  const stato = /\b(riapri|riaprire|riporta|rimetti|da fare)\b/.test(t)
    ? "da_fare"
    : /\b(in corso|avvia|iniziato|in lavorazione)\b/.test(t)
      ? "in_corso"
      : /\bn a\b|non applicabil/.test(t)
        ? "n_a"
        : "completato";
  const cl = scegliCliente(ex);
  if (cl?.errore) return cl;
  const adp = scegliAdempimento(ex, cat);
  if (adp?.errore) return adp;
  if (!cl || !adp)
    return errore(
      "Indica cliente e adempimento. Esempio: «Segna F24 di Rossi di gennaio come completato».",
    );
  return statoAdempimento(orig, ex, cat, cl, adp, stato);
}

// ─── cestino ─────────────────────────────────────────────────────────────────
function cestino(orig, ex, verbo) {
  const t = norm(orig);
  if (verbo === "svuota") return { intent: intent("empty_trash", {}) };
  if (verbo === "ripristina" && /\b(tutto|tutti|tutte|ogni)\b/.test(t))
    return { intent: intent("restore_all_trash", {}) };
  const cestinoRepository = require("../repositories/cestinoRepository");
  const {
    getTrashItemLabel,
  } = require("../routes/assistantRoutes/search-data-parte3");
  const elementi = cestinoRepository
    .getCestino()
    .map((i) => ({ id: i.id, etichetta: getTrashItemLabel(i) }));
  const r = trovaPerTitolo(elementi, "etichetta", orig, ex);
  const op = verbo === "ripristina" ? "restore_trash" : "delete_trash_item";
  if (r.riga) return { intent: intent(op, { targetId: Number(r.riga.id) }) };
  if (r.ambigui)
    return errore(
      `Nel cestino ci sono più elementi simili: ${r.ambigui
        .slice(0, 5)
        .map((x) => `«${x.etichetta}»`)
        .join(", ")}. Scrivi il nome completo tra virgolette.`,
    );
  if (!elementi.length) return errore("Il cestino è vuoto.");
  return errore(
    "Quale elemento del cestino intendi? Scrivi il nome, ad esempio «Ripristina Rossi Marco», oppure «Ripristina tutto dal cestino».",
  );
}

// ─── conferma di set_status (chiamata da /assistant/confirm) ─────────────────
function applicaSetStato(action) {
  const stato = action.stato;
  let n = 0;
  for (const id of action.ids) {
    const riga = queryOne("SELECT id FROM adempimenti_cliente WHERE id = ?", [
      id,
    ]);
    if (!riga) continue;
    runQuery(
      "UPDATE adempimenti_cliente SET stato = ?, data_completamento = ? WHERE id = ?",
      [stato, stato === "completato" ? oggiISO() : null, id],
    );
    n++;
  }
  if (!n) throw new Error("NESSUN_PERIODO");
  return `${n} ${n === 1 ? "periodo" : "periodi"} di ${action.adempimentoName} (${action.clientName}) ${n === 1 ? "segnato" : "segnati"} come «${STATI[stato]}».`;
}

module.exports = {
  citato,
  creaCliente,
  creaScadenzaStudio,
  creaNota,
  creaAdempimento,
  assegna,
  eliminaOCompleta,
  cambiaStato,
  cestino,
  applicaSetStato,
};
