"use strict";

const personalizza_MISURE_DEF = {
  testo: 100, // % dimensione di TUTTO il testo (vedi testo.js)
  zoom: 100, // % scala interfaccia
  sidebar: 252, // px
  topbar: 64, // px
  radius: 100, // % arrotondamento
  densita: "normale", // compatta | normale | comoda
  cellY: 12, // px spazio sopra/sotto il testo nelle celle
  cellX: 14, // px spazio a sinistra/destra nelle celle
  tFont: 13.5, // px testo delle tabelle
  headFont: 11, // px intestazioni delle tabelle
  pageX: 0, // px margine laterale pagina (0 = automatico)
  pageY: 0, // px margine alto/basso pagina (0 = automatico)
  maxW: 1680, // px larghezza massima contenuto (2400 = nessun limite)
};

const personalizza_MISURE_RANGE = {
  testo: [80, 160],
  zoom: [85, 130],
  sidebar: [200, 340],
  topbar: [48, 96],
  radius: [0, 200],
  cellY: [2, 36],
  cellX: [4, 40],
  tFont: [10, 20],
  headFont: [9, 16],
  pageX: [0, 80],
  pageY: [0, 80],
  maxW: [960, 2400],
};

// Valori delle 3 densità (bottoni «Compatta / Normale / Comoda»)
const personalizza_DENS_VAL = {
  compatta: { cellY: 5, cellX: 10, tFont: 12.5, headFont: 10 },
  normale: { cellY: 12, cellX: 14, tFont: 13.5, headFont: 11 },
  comoda: { cellY: 18, cellX: 18, tFont: 15, headFont: 12 },
};

const personalizza_FONTS = {
  default: { label: "Predefinito (Inter)", css: null },
  jakarta: {
    label: "Plus Jakarta Sans",
    css: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  system: {
    label: "Di sistema",
    css: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  serif: {
    label: "Con grazie (Fraunces)",
    css: '"Fraunces", Georgia, "Times New Roman", serif',
  },
  mono: {
    label: "Monospazio",
    css: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
  },
};

// Font aggiuntivi (caricati da Google Fonts solo quando li scegli)
Object.assign(personalizza_FONTS, {
  nunito: {
    label: "Nunito (morbido)",
    css: '"Nunito", system-ui, sans-serif',
    gf: "Nunito:wght@400;600;700;800",
  },
  dmsans: {
    label: "DM Sans (pulito)",
    css: '"DM Sans", system-ui, sans-serif',
    gf: "DM+Sans:wght@400;500;600;700",
  },
  plex: {
    label: "IBM Plex Sans (tecnico)",
    css: '"IBM Plex Sans", system-ui, sans-serif',
    gf: "IBM+Plex+Sans:wght@400;500;600;700",
  },
  spacegrotesk: {
    label: "Space Grotesk (moderno)",
    css: '"Space Grotesk", system-ui, sans-serif',
    gf: "Space+Grotesk:wght@400;500;600;700",
  },
  poppins: {
    label: "Poppins (rotondo)",
    css: '"Poppins", system-ui, sans-serif',
    gf: "Poppins:wght@400;500;600;700",
  },
  lora: {
    label: "Lora (elegante, con grazie)",
    css: '"Lora", Georgia, serif',
    gf: "Lora:wght@400;500;600;700",
  },
  merriweather: {
    label: "Merriweather (lettura)",
    css: '"Merriweather", Georgia, serif',
    gf: "Merriweather:wght@400;700",
  },
  sourceserif: {
    label: "Source Serif (editoriale)",
    css: '"Source Serif 4", Georgia, serif',
    gf: "Source+Serif+4:wght@400;600;700",
  },
  playfair: {
    label: "Playfair (titoli eleganti)",
    css: '"Playfair Display", Georgia, serif',
    gf: "Playfair+Display:wght@400;600;700",
  },
});

const personalizza__fontCaricati = new Set();

// ─── TEMI PRONTI ─────────────────────────────────────────────
// Ogni tema definisce accent, accent2, bg, s0, t0 per chiaro e scuro.
const personalizza_PRESETS = {
  ...personalizza_PRESETSDati1(),
  ...personalizza_PRESETSDati2(),
};

// Temi aggiuntivi (js/modules/core/temi-extra.js)
Object.assign(personalizza_PRESETS, window.GF_TEMI_EXTRA || {});

// ─── TASTI DA TASTIERA (fonte unica) ─────────────────────────
// Questo elenco alimenta: il promemoria nel pannello, la guida in-app
// (? / F1) e la pagina "Scorciatoie". I tasti reali sono gestiti più sotto.
const personalizza_isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");

const personalizza_MOD = personalizza_isMac ? "⌘" : "Ctrl";

const personalizza_PRESET_IDS = Object.keys(personalizza_PRESETS);

const personalizza_NUM_MAX = Math.min(9, personalizza_PRESET_IDS.length); // i tasti numerici arrivano a 9

const personalizza_elencoTemi =
  personalizza_PRESET_IDS
    .slice(0, personalizza_NUM_MAX)
    .map(
      (id, i) =>
        `${i + 1} ${personalizza_PRESETS[id].label.replace(/ \(.*\)/, "")}`,
    )
    .join(", ") +
  (personalizza_PRESET_IDS.length > personalizza_NUM_MAX
    ? "; gli altri con ← / →"
    : "");
