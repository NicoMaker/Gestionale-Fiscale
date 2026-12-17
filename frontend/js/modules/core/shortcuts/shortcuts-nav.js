"use strict";

// ─── REGISTRO TASTI ─────────────────────────────────────────
// key: tasto · label: descrizione · run: azione (ritorna false se non applicabile)
// `shift: true` richiede Maiusc. I tasti comuni a tutte le pagine sono in GLOBALI.
const shortcuts_NAV = [
  ["d", "dashboard", "Dashboard"],
  ["c", "clienti", "Clienti"],
  ["s", "scadenzario", "Scadenzario cliente"],
  ["v", "scadenzario_globale", "Vista Globale"],
  ["y", "sintesi", "Sintesi Adempimenti"],
  ["a", "adempimenti", "Adempimenti"],
  ["t", "tipologie", "Tipologie Clienti"],
  ["p", "appunti", "Scadenze Studio"],
  ["n", "pagina_bianca", "Note"],
  ["x", "cestino", "Cestino"],
  ["k", "scorciatoie", "Scorciatoie"],
  // Voci speciali: "@nome" non è una pagina ma un'azione (vedi leggenda.js)
  ["h", "dashboard", "🏠 Home"],
  ["l", "@leggenda", "Leggenda colori"],
  ["o", "@paletta", "Paletta colori"],
];

const shortcuts_cercaCampo = () =>
  shortcuts_$$(
    "#topbar-actions input.input, #content input[type=search], #content input.input[placeholder*='erca'], #adp-filter-search",
  ).find(shortcuts_visible);

const shortcuts_GLOBALI = [
  {
    key: "?",
    label: "Apri / chiudi questa guida (anche F1)",
    run: () => shortcuts_toggleGuida(),
  },
  {
    key: `${shortcuts_MOD} K`,
    label: "Cerca una pagina e salta (palette)",
    info: true,
  },
  {
    key: "g poi lettera",
    label: "Vai a una pagina (vedi elenco sotto)",
    info: true,
  },
  {
    key: "/",
    label: "Vai al campo di ricerca della pagina",
    run: () => {
      const c = shortcuts_cercaCampo();
      if (!c) return false;
      c.focus();
      c.select?.();
      return true;
    },
  },
  {
    key: "t",
    label: "Tema chiaro / scuro",
    run: shortcuts_call("toggleTheme"),
  },
  {
    key: "d",
    label: "Personalizza aspetto: temi, colori e misure (pannello)",
    run: shortcuts_call("togglePersonalizza"),
  },
  {
    key: "b",
    label: "Scarica il database (backup)",
    run: () => {
      const b = shortcuts_$("#btn-scarica-db");
      if (!b) return false;
      b.click();
      return true;
    },
  },
  { key: "Esc", label: "Chiude finestra, pannello o selezione", info: true },
  {
    key: "Alt ↑ / ↓",
    label: "Nei campi di testo: scorre la cronologia dei valori",
    info: true,
  },
];

// Tasti del pannello "Personalizza aspetto" (definiti in personalizza.js)
const shortcuts_ASPETTO = (window.GF_PERSONALIZZA &&
  window.GF_PERSONALIZZA.TASTI) || {
  ovunque: [],
  pannello: [],
};

const shortcuts_MODAL = [
  {
    key: `${shortcuts_MOD} Invio`,
    label: "Conferma / Salva nella finestra aperta",
    info: true,
  },
  { key: `${shortcuts_MOD} S`, label: "Come sopra: salva", info: true },
  { key: "Esc", label: "Chiude la finestra senza salvare", info: true },
  {
    key: "Alt 1 / Alt 2",
    label: "Cambia scheda (Aggiungi/Elimina, Inserisci/Elimina…)",
    info: true,
  },
];

const shortcuts_LISTA_COMUNE = [
  {
    key: "j / ↓",
    label: "Riga successiva (le frecce dopo il primo j)",
    run: (e) =>
      e?.key.startsWith("Arrow") && !shortcuts_rigaCorrente()
        ? false
        : shortcuts_focusRiga(+1),
  },
  {
    key: "k / ↑",
    label: "Riga precedente",
    run: (e) =>
      e?.key.startsWith("Arrow") && !shortcuts_rigaCorrente()
        ? false
        : shortcuts_focusRiga(-1),
  },
  { key: "Home / End", label: "Prima / ultima riga", info: true },
  { key: "Invio", label: "Apri la riga evidenziata", run: shortcuts_rigaApri },
  {
    key: "Spazio / x",
    label: "Seleziona / deseleziona la riga",
    run: shortcuts_rigaSeleziona,
  },
  {
    key: "Shift A",
    label: "Seleziona tutte le righe",
    run: shortcuts_selezionaTutti,
    shift: true,
  },
];
