"use strict";

function personalizza_temaRelativo(delta) {
  const i = personalizza_PRESET_IDS.indexOf(personalizza_state.preset);
  const n = personalizza_PRESET_IDS.length;
  const next = i < 0 ? (delta > 0 ? 0 : n - 1) : (i + delta + n) % n;
  personalizza_applicaPreset(personalizza_PRESET_IDS[next]);
}

// ─── ESPORTA / IMPORTA ───────────────────────────────────────
function personalizza_esporta() {
  const blob = new Blob([JSON.stringify(personalizza_state, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "gestionale-tema.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function personalizza_importaFile(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      personalizza_state = personalizza_sanifica(JSON.parse(String(r.result)));
      personalizza_aggiorna();
    } catch (_) {
      alert("File non valido: impossibile importare il tema.");
    }
  };
  r.readAsText(file);
}

// ─── APRI / CHIUDI ───────────────────────────────────────────
function personalizza_apri() {
  if (!personalizza_panel) personalizza_costruisciPannello();
  personalizza_sincronizza();
  personalizza_aperto = true;
  personalizza_panel.hidden = false;
  requestAnimationFrame(
    () => personalizza_aperto && personalizza_panel.classList.add("open"),
  );
  const first = personalizza_panel.querySelector(".pz-preset");
  if (first) first.focus({ preventScroll: true });
}

function personalizza_chiudi() {
  if (!personalizza_panel) return;
  personalizza_aperto = false;
  personalizza_panel.classList.remove("open");
  setTimeout(() => {
    if (!personalizza_aperto) personalizza_panel.hidden = true;
  }, 220);
}

function personalizza_toggle() {
  if (personalizza_aperto) personalizza_chiudi();
  else personalizza_apri();
}

// ─── TASTIERA (attiva solo a pannello aperto) ────────────────
// Registrato all'avvio, prima di shortcuts.js: con il pannello aperto i
// suoi tasti hanno la precedenza su quelli delle pagine (es. "e", "r").
function personalizza_scrivendo(t) {
  if (!t) return false;
  if (t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)
    return true;
  return (
    t.tagName === "INPUT" &&
    /^(text|search|number|email|url|tel|password)$/.test(t.type || "text")
  );
}

// ═══════════════════════════════════════════════════════════════
// PERSONALIZZA.JS — Temi, colori, misure, font ed effetti
//
// Come funziona: nessun CSS esistente viene toccato. Questo modulo
// genera un <style id="gf-personalizza"> (caricato per ultimo) che
// ridefinisce le variabili CSS (--accent, --bg, --sidebar-w, …) e le
// poche misure scritte "fisse" nei file CSS. Le scelte vengono
// salvate nel localStorage (chiave gf_personalizza).
//
// Va incluso nell'<head>, DOPO i fogli di stile, così gli stili
// salvati vengono applicati subito, senza "lampeggio".
// ═══════════════════════════════════════════════════════════════

const personalizza_STORAGE_KEY = "gf_personalizza";

const personalizza_STYLE_ID = "gf-personalizza";

// ─── VALORI DI DEFAULT (quelli di modern-2026.css) ───────────
const personalizza_DEF = {
  light: {
    accent: "#4f46e5",
    accent2: "#d946ef",
    bg: "#f6f7fb",
    s0: "#ffffff",
    t0: "#0f1222",
    green: "#12805c",
    red: "#d92d3a",
    yellow: "#b7791f",
    blue: "#2563eb",
    orange: "#d9650b",
    purple: "#7c3aed",
  },
  dark: {
    accent: "#818cf8",
    accent2: "#e879f9",
    bg: "#0b0d16",
    s0: "#141827",
    t0: "#f1f3fb",
    green: "#34d399",
    red: "#f87171",
    yellow: "#fbbf24",
    blue: "#60a5fa",
    orange: "#fb923c",
    purple: "#a78bfa",
  },
};

// Colori del TEMA (cambiano con i temi) e colori di STATO (restano uguali
// in ogni tema: verde = fatto, rosso = da fare, blu = parziale, ecc.)
const personalizza_TEMA_KEYS = ["accent", "accent2", "bg", "s0", "t0"];

const personalizza_STATO_KEYS = [
  "green",
  "red",
  "blue",
  "yellow",
  "orange",
  "purple",
];

const personalizza_COLOR_KEYS = Object.keys(personalizza_DEF.light);
