"use strict";

// ═══════════════════════════════════════════════════════════════
// LEGGENDA.JS — Home, Leggenda dei colori e Paletta
//
//  • 🏠 Home      → torna sempre alla Dashboard (tasto "g h", pulsante in
//                   alto a sinistra, clic sul logo, ricerca Ctrl K, tasto "h"
//                   nel pannello Personalizza).
//  • 🌈 Leggenda  → cosa significa ogni colore (tasto "g l").
//  • 🖌️ Paletta   → tutti i colori in uso, con codice e leggibilità
//                   (tasto "g o"). Un clic su un colore del tema apre il
//                   pannello Personalizza proprio su quel colore.
//
// Legge i colori VERI dell'app (variabili CSS), quindi segue sempre il
// tema attivo e le tue personalizzazioni.
// ═══════════════════════════════════════════════════════════════

const leggenda_$ = (s, r = document) => r.querySelector(s);

const leggenda_esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

// ─── 🏠 HOME ────────────────────────────────────────────────
function leggenda_home() {
  leggenda_chiudi();
  window.chiudiPersonalizza && window.chiudiPersonalizza();
  const ms = window.mobileSidebar;
  if (ms && ms.isOpen && ms.isOpen() && ms.close) ms.close();
  const voce = leggenda_$('.nav-item[data-page="dashboard"]');
  if (voce) voce.click();
  const c = leggenda_$("#content") || leggenda_$(".content");
  if (c && c.scrollTo) c.scrollTo(0, 0);
}

// ─── LETTURA COLORI ─────────────────────────────────────────
function leggenda_parseCol(str) {
  let m = String(str).match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number);
    return p.slice(0, 3).map(Math.round);
  }
  m = String(str).match(/color\(srgb\s+([\d.\s-]+)/);
  if (m) {
    const p = m[1].trim().split(/\s+/).map(Number);
    return p.slice(0, 3).map((v) => Math.round(v * 255));
  }
  return null;
}

const leggenda_toHex = (a) =>
  a ? "#" + a.map((v) => v.toString(16).padStart(2, "0")).join("") : null;

function leggenda_varHex(nome) {
  const t = document.createElement("i");
  t.style.cssText = `position:absolute;visibility:hidden;color:var(${nome})`;
  document.body.appendChild(t);
  const c = getComputedStyle(t).color;
  t.remove();
  return leggenda_toHex(leggenda_parseCol(c));
}

const leggenda_contrasto = (a, b) =>
  window.GF_PERSONALIZZA && window.GF_PERSONALIZZA.contrasto && a && b
    ? window.GF_PERSONALIZZA.contrasto(a, b)
    : null;

// ─── DATI ───────────────────────────────────────────────────
// [chiave modificabile | null, variabile CSS | null, nome, spiegazione]
const leggenda_TEMA = [
  ["accent", "--accent", "Accento", "bottoni, voce di menu attiva, link"],
  ["accent2", null, "Accento secondario", "seconda tinta delle sfumature"],
  ["bg", "--bg", "Sfondo pagina", "il fondo dietro a tutto"],
  ["s0", "--s0", "Schede e pannelli", "tabelle, finestre, menu"],
  ["t0", "--t0", "Testo", "il colore principale delle scritte"],
  [null, "--s1", "Superficie 2", "intestazioni tabella, campi (derivato)"],
  [null, "--b1", "Bordi", "linee e contorni (derivato)"],
  [null, "--t2", "Testo secondario", "etichette e note (derivato)"],
];

const leggenda_STATO = [
  ["green", "--green", "Verde", "completato, tutto a posto"],
  ["red", "--red", "Rosso", "da fare, errore"],
  ["blue", "--blue", "Blu", "parziale: una parte è fatta"],
  ["yellow", "--yellow", "Giallo", "in corso, avviso"],
  ["orange", "--orange", "Arancio", "scaduto"],
  ["purple", "--purple", "Viola", "solo testo (nota)"],
  [null, "--t3", "Grigio", "N/A, non dovuto (derivato)"],
];

// ─── OVERLAY ────────────────────────────────────────────────
let leggenda_ov = null,
  leggenda_tab = "leggenda";

function leggenda_costruisci() {
  leggenda_ov = document.createElement("div");
  leggenda_ov.className = "gf-ov";
  leggenda_ov.id = "gf-ov";
  leggenda_ov.hidden = true;
  leggenda_ov.innerHTML = `
      <div class="gf-card" role="dialog" aria-modal="true" aria-label="Leggenda e paletta dei colori">
        <header class="gf-head">
          <h2>🎨 Colori</h2>
          <div class="gf-tabs" role="tablist">
            <button type="button" role="tab" data-tab="leggenda"><kbd>1</kbd> 🌈 Leggenda</button>
            <button type="button" role="tab" data-tab="paletta"><kbd>2</kbd> 🖌️ Paletta</button>
          </div>
          ${window.GF_PERSONALIZZA?.testoHtml?.() || ""}
          <button type="button" class="gf-x" data-az="chiudi" aria-label="Chiudi">Esc</button>
        </header>
        <div class="gf-body" tabindex="-1"></div>
        <footer class="gf-foot">
          <span><kbd>1</kbd> <kbd>2</kbd> o <kbd>←</kbd> <kbd>→</kbd> cambia scheda</span>
          <span><kbd>e</kbd> Personalizza</span>
          <span><kbd>h</kbd> 🏠 Home</span>
          <span><kbd>Esc</kbd> chiudi</span>
        </footer>
      </div>`;
  document.body.appendChild(leggenda_ov);
  leggenda_ov.addEventListener(
    "mousedown",
    (e) => e.target === leggenda_ov && leggenda_chiudi(),
  );
  leggenda_ov.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab) return leggenda_mostra(b.dataset.tab);
    if (b.dataset.az === "chiudi") return leggenda_chiudi();
    if (b.dataset.az === "home") return leggenda_home();
    if (b.dataset.az === "stato") {
      leggenda_chiudi();
      return window.GF_PERSONALIZZA.apriSezione("stato");
    }
    if (b.dataset.az === "personalizza") {
      leggenda_chiudi();
      return window.apriPersonalizza && window.apriPersonalizza();
    }
    if (b.dataset.k) return leggenda_scegli(b.dataset.k, b.dataset.hex);
  });
}
