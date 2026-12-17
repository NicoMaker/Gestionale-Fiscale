"use strict";

// ═══════════════════════════════════════════════════════════════
// TESTO.JS — Dimensione del testo di TUTTA l'interfaccia
//
// Il progetto scrive i font in "px" (nei CSS e negli stili inline dei
// template JS), quindi cambiare il font-size della radice non basta.
// Questo modulo, senza modificare nessun file esistente:
//
//   1. legge tutti i fogli di stile e genera un foglio "gf-testo"
//      che ripete ogni font-size in px come  calc(Npx * var(--gf-txt))
//   2. riscrive allo stesso modo gli stili inline  style="font-size:Npx"
//      (anche quelli creati dopo, quando le pagine si ridisegnano)
//
// Poi basta cambiare la variabile CSS  --gf-txt  (1 = 100%) e tutto il
// testo si ridimensiona all'istante. La variabile la imposta
// personalizza.js dallo slider «Dimensione testo».
//
// Finché la scala resta al 100% questo modulo non fa nulla.
// ═══════════════════════════════════════════════════════════════

const testo_STYLE_ID = "gf-testo";

const testo_FATTORE = "var(--gf-txt,1)";

const testo_PX = /^\s*(\d*\.?\d+)px\s*$/;

let testo_attivo = false;

let testo_styleEl = null;

const testo_visti = new WeakSet(); // fogli di stile già letti

let testo_observer = null;

const testo_scala = (n) => `calc(${n}px * ${testo_FATTORE})`;

// ─── 1. FOGLI DI STILE ───────────────────────────────────────
// Restituisce le regole "selettore{font-size:…}" (con eventuali @media)
function testo_leggiRegole(rules, out) {
  for (const r of Array.from(rules)) {
    // Regola normale
    if (r.type === 1 && r.style) {
      let n = null;
      const fs = r.style.getPropertyValue("font-size");
      const m = testo_PX.exec(fs);
      if (m) n = m[1];
      else if (!fs) {
        // font: 600 13px var(--sans)  →  con var() il browser non espande
        // la scorciatoia, quindi cerco la misura nel testo
        const f = r.style.getPropertyValue("font");
        const mf = f && /(?:^|\s)(\d*\.?\d+)px(?:\s|\/|$)/.exec(f);
        if (mf) n = mf[1];
      }
      if (n !== null) {
        const imp = r.style.getPropertyPriority("font-size")
          ? "!important"
          : "";
        out.push(`${r.selectorText}{font-size:${testo_scala(n)}${imp}}`);
      }
      continue;
    }
    // @media / @supports: riscrivo il blocco con le sole regole di font
    if ((r.type === 4 || r.type === 12) && r.cssRules) {
      const dentro = [];
      testo_leggiRegole(r.cssRules, dentro);
      if (dentro.length) {
        const nome = r.type === 4 ? "media" : "supports";
        out.push(
          `@${nome} ${r.conditionText || (r.media && r.media.mediaText) || ""}{${dentro.join("")}}`,
        );
      }
      continue;
    }
    // @import dello stesso sito
    if (r.type === 3 && r.styleSheet) {
      try {
        testo_leggiRegole(r.styleSheet.cssRules, out);
      } catch (_) {
        /* foglio di un altro sito (es. Google Fonts): non leggibile */
      }
    }
  }
}

function testo_scansionaFogli() {
  const nuovi = [];
  for (const sheet of Array.from(document.styleSheets)) {
    if (testo_visti.has(sheet)) continue;
    const id = sheet.ownerNode && sheet.ownerNode.id;
    // salto il mio foglio e quello di personalizza.js (usa già --gf-txt)
    if (id === testo_STYLE_ID || id === "gf-personalizza") continue;
    testo_visti.add(sheet);
    try {
      testo_leggiRegole(sheet.cssRules, nuovi);
    } catch (_) {
      /* foglio non leggibile: lo salto */
    }
  }
  if (!nuovi.length && testo_styleEl) return;
  if (!testo_styleEl) {
    testo_styleEl = document.createElement("style");
    testo_styleEl.id = testo_STYLE_ID;
  }
  testo_styleEl.textContent += nuovi.join("\n");
  // Deve venire DOPO tutti gli altri fogli per vincere a parità di specificità
  document.head.appendChild(testo_styleEl);
}

// ─── 2. STILI INLINE ─────────────────────────────────────────
const testo_INLINE = /font-size\s*:\s*(\d*\.?\d+)px/gi;

function testo_scalaElemento(el) {
  const s = el.getAttribute && el.getAttribute("style");
  if (!s || s.indexOf("font-size") === -1) return;
  const nuovo = s.replace(
    testo_INLINE,
    (_, n) => `font-size:${testo_scala(n)}`,
  );
  if (nuovo !== s) el.setAttribute("style", nuovo);
}

function testo_scalaAlbero(root) {
  if (root.nodeType !== 1) return;
  testo_scalaElemento(root);
  root.querySelectorAll('[style*="font-size"]').forEach(testo_scalaElemento);
}

function testo_avviaOsservatore() {
  if (testo_observer) return;
  testo_observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "attributes") testo_scalaElemento(m.target);
      else m.addedNodes.forEach(testo_scalaAlbero);
    }
  });
  testo_observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });
}
