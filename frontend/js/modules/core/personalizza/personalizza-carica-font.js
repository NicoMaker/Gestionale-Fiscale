"use strict";

function personalizza_caricaFont(id) {
  const f = personalizza_FONTS[id];
  if (!f || !f.gf || personalizza__fontCaricati.has(id)) return;
  personalizza__fontCaricati.add(id);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=" + f.gf + "&display=swap";
  document.head.appendChild(l);
}

function personalizza_PRESETSDati1() {
  return {
    default: { label: "Indaco (predefinito)", light: null, dark: null },
    classico: {
      label: "Classico",
      light: {
        accent: "#1a56db",
        accent2: "#3b82f6",
        bg: "#f3f4f6",
        s0: "#ffffff",
        t0: "#111827",
      },
      dark: {
        accent: "#60a5fa",
        accent2: "#93c5fd",
        bg: "#111827",
        s0: "#1f2937",
        t0: "#f9fafb",
      },
    },
    ledger: {
      label: "Ledger (carta e inchiostro)",
      light: {
        accent: "#1e3a5f",
        accent2: "#2c567f",
        bg: "#f7f5f1",
        s0: "#ffffff",
        t0: "#1c1b18",
      },
      dark: {
        accent: "#d4a24c",
        accent2: "#e3b563",
        bg: "#10131a",
        s0: "#1a1f29",
        t0: "#f0ede4",
      },
    },
    oceano: {
      label: "Oceano",
      light: {
        accent: "#0369a1",
        accent2: "#06b6d4",
        bg: "#f0f7fb",
        s0: "#ffffff",
        t0: "#0b1f2e",
      },
      dark: {
        accent: "#38bdf8",
        accent2: "#22d3ee",
        bg: "#07131c",
        s0: "#0e1f2c",
        t0: "#e6f3fb",
      },
    },
    smeraldo: {
      label: "Smeraldo",
      light: {
        accent: "#047857",
        accent2: "#14b8a6",
        bg: "#f1f8f4",
        s0: "#ffffff",
        t0: "#0c1f17",
      },
      dark: {
        accent: "#34d399",
        accent2: "#2dd4bf",
        bg: "#08150f",
        s0: "#10231a",
        t0: "#e4f5ec",
      },
    },
    menta: {
      label: "Menta",
      light: {
        accent: "#0a7a68",
        accent2: "#16a085",
        bg: "#eefaf6",
        s0: "#ffffff",
        t0: "#0d2a24",
      },
      dark: {
        accent: "#6ee7c7",
        accent2: "#a7f3d0",
        bg: "#07161a",
        s0: "#0d2328",
        t0: "#e3f8f1",
      },
    },
  };
}
