"use strict";

const personalizza_TASTI = {
  // Come aprire il pannello e cambiare tema (valgono ovunque)
  ovunque: [
    {
      key: "d",
      label: "Apre / chiude «Personalizza aspetto» (temi, colori, misure)",
    },
    { key: "t", label: "Passa dal tema chiaro al tema scuro e viceversa" },
    {
      key: `${personalizza_MOD} K`,
      label: "Palette comandi: scrivi «Personalizza» e premi Invio",
    },
  ],
  // Valgono solo con il pannello aperto
  pannello: [
    {
      key: `1 … ${personalizza_NUM_MAX}`,
      label: `Applica un tema pronto (${personalizza_elencoTemi})`,
    },
    { key: "← / →", label: "Tema pronto precedente / successivo" },
    {
      key: "c",
      label: "Vai ai colori: il cursore va sul codice del colore accento",
    },
    {
      key: "#rrggbb",
      label:
        "Nei campi colore scrivi il codice (es. #1e3a5f): si applica subito",
    },
    {
      key: "m",
      label:
        "Vai alle misure (poi ← / → cambiano il valore, Home / End min e max)",
    },
    { key: "f", label: "Vai alla scelta del font" },
    {
      key: "x",
      label: "Vai a «Mescola»: accento, sfondo e font da temi diversi",
    },
    {
      key: "b",
      label: "Vai alle misure di tabelle e spazi (righe, celle, margini)",
    },
    { key: "s", label: "Vai ai colori di stato (verde, rosso, blu…)" },
    { key: "h", label: "Chiude il pannello e torna alla Home" },
    { key: "l / o", label: "Apre la Leggenda / la Paletta dei colori" },
    { key: "Tab / Shift Tab", label: "Scorri colori, misure e opzioni" },
    {
      key: "r",
      label: "Ripristina tutto ai valori originali (chiede conferma)",
    },
    { key: "e", label: "Esporta il tema in un file" },
    { key: "i", label: "Importa un tema da file" },
    {
      key: "Esc",
      label: "Chiude il pannello (in un campo di testo: esce dal campo)",
    },
  ],
};

window.GF_PERSONALIZZA = {
  TASTI: personalizza_TASTI,
  presets: personalizza_PRESET_IDS.map((id) => ({
    id,
    label: personalizza_PRESETS[id].label,
  })),
};

let personalizza_state = personalizza_stato0();

// ─── UTILITÀ COLORE ──────────────────────────────────────────
const personalizza_HEX = /^#[0-9a-f]{6}$/i;

const personalizza_isHex = (v) =>
  typeof v === "string" && personalizza_HEX.test(v);

const personalizza_contrasto = (a, b) => {
  const [x, y] = [personalizza_luminanza(a), personalizza_luminanza(b)].sort(
    (p, q) => q - p,
  );
  return (x + 0.05) / (y + 0.05);
};

const personalizza_mix = (a, pa, b) => `color-mix(in srgb, ${a} ${pa}%, ${b})`;

// ─── SANITIZZAZIONE (localStorage e import: mai fidarsi) ─────
const personalizza_clamp = (n, [lo, hi]) => Math.min(hi, Math.max(lo, n));

let personalizza__saveT = null;

// Applica subito (siamo nell'<head>)
personalizza_carica();

personalizza_applica();

// ═════════════════════════════════════════════════════════════
// PANNELLO
// ═════════════════════════════════════════════════════════════
let personalizza_panel = null;

let personalizza_aperto = false; // stato logico: vero da subito dopo apri(), falso subito dopo chiudi()

const personalizza_COLORI_TEMA_UI = [
  ["accent", "Accento"],
  ["accent2", "Accento secondario (sfumatura)"],
  ["bg", "Sfondo pagina"],
  ["s0", "Schede e pannelli"],
  ["t0", "Testo"],
];

const personalizza_COLORI_STATO_UI = [
  ["green", "🟢 Verde · completato, successo"],
  ["red", "🔴 Rosso · da fare, errore"],
  ["blue", "🔵 Blu · parziale, in lavorazione"],
  ["yellow", "🟡 Giallo · in corso, avviso"],
  ["orange", "🟠 Arancio · scaduto"],
  ["purple", "🟣 Viola · solo testo"],
];

const personalizza_COLORI_UI = personalizza_COLORI_TEMA_UI.concat(
  personalizza_COLORI_STATO_UI,
);

const personalizza_SLIDERS_UI = [
  ["testo", "Dimensione del testo (tutta l'app)", "%", 5],
  ["zoom", "Scala interfaccia (testo e spazi)", "%", 5],
  ["sidebar", "Larghezza menu laterale", "px", 4],
  ["topbar", "Altezza barra superiore", "px", 2],
  ["radius", "Arrotondamento angoli", "%", 10],
];

const personalizza_SLIDERS_TAB_UI = [
  ["cellY", "Altezza righe (spazio sopra e sotto)", "px", 1],
  ["cellX", "Spazio nelle celle (sinistra e destra)", "px", 1],
  ["tFont", "Grandezza testo delle tabelle", "px", 0.5],
  ["headFont", "Grandezza testo intestazioni", "px", 0.5],
  ["pageY", "Margine pagina in alto e in basso", "px", 2],
  ["pageX", "Margine pagina a destra e a sinistra", "px", 2],
  ["maxW", "Larghezza massima del contenuto", "px", 20],
];

const personalizza_ALL_SLIDERS = personalizza_SLIDERS_UI.concat(
  personalizza_SLIDERS_TAB_UI,
);
