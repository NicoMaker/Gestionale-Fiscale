function temiExtraDati3() {
  return {
    ametista: {
      label: "Ametista",
      light: {
        accent: "#7e22ce",
        accent2: "#c026d3",
        bg: "#f8f1fd",
        s0: "#ffffff",
        t0: "#240a38",
      },
      dark: {
        accent: "#d8a4ff",
        accent2: "#f0abfc",
        bg: "#150a20",
        s0: "#1f1230",
        t0: "#f5e9fd",
      },
    },
    mezzanotte: {
      label: "Mezzanotte",
      light: {
        accent: "#1d3a8a",
        accent2: "#4f6fd1",
        bg: "#eff2fa",
        s0: "#ffffff",
        t0: "#0b1230",
      },
      dark: {
        accent: "#8fa8ff",
        accent2: "#b4c3ff",
        bg: "#050814",
        s0: "#0b1024",
        t0: "#e8ecfb",
      },
    },
    ghiaccio: {
      label: "Ghiaccio",
      font: "spacegrotesk",
      light: {
        accent: "#0e7490",
        accent2: "#1d9bb2",
        bg: "#eef9fc",
        s0: "#ffffff",
        t0: "#0a2530",
      },
      dark: {
        accent: "#67e8f9",
        accent2: "#a5f3fc",
        bg: "#061519",
        s0: "#0c2229",
        t0: "#e2f8fc",
      },
    },
    carta: {
      label: "Carta e penna",
      font: "merriweather",
      light: {
        accent: "#222222",
        accent2: "#555555",
        bg: "#fbfaf7",
        s0: "#ffffff",
        t0: "#111111",
      },
      dark: {
        accent: "#e8e8e8",
        accent2: "#bdbdbd",
        bg: "#141414",
        s0: "#1e1e1e",
        t0: "#f5f5f5",
      },
    },
  };
}

// ═══════════════════════════════════════════════════════════════
// TEMI-EXTRA.JS — Temi pronti aggiuntivi (chiaro + scuro)
// Generato con controllo del contrasto (WCAG AA): accento, testo e
// sfondo sono sempre leggibili. Caricato PRIMA di personalizza.js.
// Per aggiungere un tema: copia un blocco e cambia id, label e colori.
// "font" (facoltativo) = carattere abbinato, usato dal tasto «Abbina font».
// I colori di STATO (verde, rosso, blu, arancio, viola, giallo) NON
// fanno parte dei temi: restano uguali in ogni tema.
// ═══════════════════════════════════════════════════════════════
window.GF_TEMI_EXTRA = {
  ...temiExtraDati1(),
  ...temiExtraDati2(),
  ...temiExtraDati3(),
};
