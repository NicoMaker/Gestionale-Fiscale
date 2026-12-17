"use strict";

function personalizza_PRESETSDati2() {
  return {
    pera: {
      label: "Pera",
      light: {
        accent: "#587512",
        accent2: "#7f9a1a",
        bg: "#f8f9ec",
        s0: "#ffffff",
        t0: "#252a10",
      },
      dark: {
        accent: "#c5d86d",
        accent2: "#e6d96a",
        bg: "#12150a",
        s0: "#1c210f",
        t0: "#f1f3e0",
      },
    },
    tramonto: {
      label: "Tramonto",
      light: {
        accent: "#c2410c",
        accent2: "#e11d48",
        bg: "#fbf4ef",
        s0: "#ffffff",
        t0: "#2a1409",
      },
      dark: {
        accent: "#fb923c",
        accent2: "#f43f5e",
        bg: "#1a0f0c",
        s0: "#26160f",
        t0: "#fbebe0",
      },
    },
    rosa: {
      label: "Rosa",
      light: {
        accent: "#be185d",
        accent2: "#8b5cf6",
        bg: "#fcf3f7",
        s0: "#ffffff",
        t0: "#2b0d1c",
      },
      dark: {
        accent: "#f472b6",
        accent2: "#a78bfa",
        bg: "#1a0b14",
        s0: "#26101d",
        t0: "#fbe6f0",
      },
    },
    grafite: {
      label: "Grafite",
      light: {
        accent: "#374151",
        accent2: "#6b7280",
        bg: "#f4f4f5",
        s0: "#ffffff",
        t0: "#18181b",
      },
      dark: {
        accent: "#d1d5db",
        accent2: "#9ca3af",
        bg: "#111113",
        s0: "#1b1b1e",
        t0: "#fafafa",
      },
    },
    contrasto: {
      label: "Alto contrasto",
      light: {
        accent: "#0000cc",
        accent2: "#0000cc",
        bg: "#ffffff",
        s0: "#ffffff",
        t0: "#000000",
      },
      dark: {
        accent: "#ffff00",
        accent2: "#ffff00",
        bg: "#000000",
        s0: "#0a0a0a",
        t0: "#ffffff",
      },
    },
  };
}

// ─── STATO ───────────────────────────────────────────────────
function personalizza_stato0() {
  const colori = () =>
    personalizza_COLOR_KEYS.reduce((o, k) => ((o[k] = null), o), {});
  return {
    v: 1,
    preset: "default",
    light: colori(),
    dark: colori(),
    misure: { ...personalizza_MISURE_DEF },
    font: "default",
    effetti: {
      aurora: true,
      animazioni: true,
      leggibile: true,
      zebra: false,
      griglia: false,
    },
  };
}

function personalizza_rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function personalizza_rgba(hex, a) {
  const [r, g, b] = personalizza_rgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function personalizza_luminanza(hex) {
  const c = personalizza_rgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

// Testo (bianco o scuro) più leggibile su TUTTA la sfumatura accento → accento2
function personalizza_testoSuAccento(a, a2) {
  const peggio = (t) =>
    Math.min(personalizza_contrasto(t, a), personalizza_contrasto(t, a2));
  return peggio("#ffffff") >= peggio("#0b0d16") ? "#ffffff" : "#0b0d16";
}
