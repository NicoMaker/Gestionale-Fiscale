"use strict";

// Categorie disponibili (le "macro" oltre alle singole pagine)
const scorciatoie_CATEGORIE_FISSE = [
  { id: "palette", label: "🔎 Ricerca rapida", icona: "🔎" },
  { id: "globali", label: "🌍 Ovunque", icona: "🌍" },
  { id: "nav", label: "🧭 Vai a… (g + lettera)", icona: "🧭" },
  { id: "aspetto", label: "🎨 Aspetto e colori", icona: "🎨" },
  { id: "modal", label: "🪟 Nelle finestre (modal)", icona: "🪟" },
];

// ── Utility ─────────────────────────────────────────────────
const scorciatoie_kbd = (s) =>
  s
    .split(" / ")
    .map((p) =>
      p
        .split(" ")
        .map((x) => (/^(poi|lettera)$/.test(x) ? x : `<kbd>${x}</kbd>`))
        .join(" "),
    )
    .join(" <span class='sc-or'>oppure</span> ");

const scorciatoie_tabella = (arr) =>
  `<table class="sc-table"><tbody>${arr
    .map(
      (t) =>
        `<tr><td class="sc-k">${scorciatoie_kbd(t.key)}</td><td>${t.label}</td></tr>`,
    )
    .join("")}</tbody></table>`;

const scorciatoie_sezione = (icona, titolo, corpo, extra = "", idCat = "") =>
  `<section class="sc-card ${extra}" data-cat="${idCat}"><h3><span class="sc-ico">${icona}</span>${titolo}</h3>${corpo}</section>`;

// Normalizza per ricerca (minuscolo, senza accenti)
const scorciatoie_norm = (s) =>
  (s || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// ── API globale ─────────────────────────────────────────────
window.scSetRicerca = function (v) {
  scorciatoie_FILTRI.ricerca = v;
  scorciatoie_aggiornaSoloContenuto();
};

window.scClearRicerca = function () {
  scorciatoie_FILTRI.ricerca = "";
  scorciatoie_aggiornaSoloContenuto();
};

window.scToggleCategoria = function (id) {
  if (scorciatoie_FILTRI.categorie.has(id))
    scorciatoie_FILTRI.categorie.delete(id);
  else scorciatoie_FILTRI.categorie.add(id);
  scorciatoie_aggiornaSoloContenuto();
};

window.scResetFiltri = function () {
  scorciatoie_FILTRI.ricerca = "";
  scorciatoie_FILTRI.categorie.clear();
  scorciatoie_aggiornaSoloContenuto();
};

// ── Entry point pagina ──────────────────────────────────────
window.renderScorciatoiePage = function () {
  document.getElementById("topbar-actions").innerHTML =
    `<button class="btn btn-print btn-sm no-print" onclick="window.print()" title="Stampa (Shift P)" style="font-size:13px">🖨️ Stampa</button>`;

  const hero = `
      <div class="sc-hero no-print">
        <div>
          <h2>Tutti i tasti, in un solo posto</h2>
          <p>Premi <kbd>Ctrl</kbd> <kbd>K</kbd> per cercare una pagina, <kbd>?</kbd> per la guida
          della pagina in cui sei, <kbd>D</kbd> per scegliere temi, colori e misure,
          <kbd>Esc</kbd> per chiudere. Stampa questo foglio con
          <kbd>Shift</kbd> <kbd>P</kbd>.</p>
        </div>
      </div>`;

  document.getElementById("content").innerHTML = `
      <div class="sc-page">
        <div class="sc-print-title">⌨️ Scorciatoie da tastiera — Studio Fiscale</div>
        ${hero}
        <div id="sc-contenuto-wrap">
          ${scorciatoie_renderBarraFiltri()}
          <div id="sc-sezioni">${scorciatoie_renderContenuto()}</div>
        </div>
        <p class="sc-note">I tasti con lettera funzionano solo quando non stai scrivendo in un campo.
        Le eliminazioni chiedono sempre conferma.</p>
      </div>`;
};
