"use strict";

function shortcuts_toggleGuida() {
  shortcuts_overlay && !shortcuts_overlay.hidden
    ? shortcuts_chiudiGuida()
    : shortcuts_apriGuida();
}

// ═══════════════════════════════════════════════════════════════
// SHORTCUTS.JS — Scorciatoie da tastiera per TUTTE le pagine
//
//  • Un'unica tabella (REGISTRO) descrive i tasti di ogni pagina.
//  • La stessa tabella genera la guida in-app (tasto ? oppure F1),
//    così guida e comportamento non possono andare fuori sincrono.
//  • I tasti "semplici" (lettere) NON scattano mentre si scrive in un
//    campo di testo; le combinazioni con Ctrl/Alt funzionano sempre.
//  • Le azioni distruttive richiamano le stesse funzioni dei pulsanti,
//    quindi mantengono la loro finestra di conferma.
// ═══════════════════════════════════════════════════════════════

const shortcuts_isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");

const shortcuts_MOD = shortcuts_isMac ? "⌘" : "Ctrl";

// ─── HELPER DOM ─────────────────────────────────────────────
const shortcuts_$ = (s, r = document) => r.querySelector(s);

const shortcuts_$$ = (s, r = document) => [...r.querySelectorAll(s)];

const shortcuts_visible = (el) =>
  !!el && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);

const shortcuts_act =
  (...fns) =>
  () =>
    fns.some((f) => shortcuts_clickFn(f));

// Chiama una funzione globale se esiste (fallback: clic sul pulsante)
const shortcuts_call =
  (fn, ...args) =>
  () => {
    if (shortcuts_clickFn(fn)) return true;
    if (typeof window[fn] === "function") {
      window[fn](...args);
      return true;
    }
    return false;
  };

const shortcuts_isTyping = (t) =>
  !!t &&
  (t.tagName === "INPUT" && !/^(checkbox|radio|button)$/.test(t.type)
    ? true
    : t.tagName === "TEXTAREA" ||
      t.tagName === "SELECT" ||
      t.isContentEditable);

const shortcuts_isInteractive = (t) =>
  !!t && /^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(t.tagName);

// ─── RIGHE / ELENCHI ────────────────────────────────────────
// selector: righe navigabili · cb: checkbox di selezione · all: "seleziona tutto"
const shortcuts_LISTE = {
  clienti: {
    righe: "#content tr.clienti-bulk-row",
    cb: ".clienti-bulk-cb",
    all: "#clienti-select-all",
  },
  adempimenti: {
    righe: "#content .adp-bulk-card",
    cb: ".adp-bulk-cb",
    allFn: "toggleSelezionaTuttiAdp",
  },
  appunti: {
    righe: "#content tr.appunti-bulk-row",
    cb: ".appunti-bulk-cb",
    all: "#appunti-select-all",
  },
  pagina_bianca: {
    righe: "#content .pb-bulk-card",
    cb: ".pb-bulk-cb",
    all: "#pb-select-all",
  },
  cestino: {
    righe: "#content tbody tr:has(.cestino-checkbox)",
    cb: ".cestino-checkbox",
    all: "#cestino-check-all",
  },
  scadenzario: { righe: "#content .adp-card" },
};

const shortcuts_righe = () => {
  const l = shortcuts_LISTE[state.page];
  return l ? shortcuts_$$(l.righe).filter(shortcuts_visible) : [];
};

const shortcuts_rigaApri = () => {
  const r = shortcuts_rigaCorrente();
  if (!r) return false;
  if (r.getAttribute("onclick")) {
    r.click();
    return true;
  }
  const b = shortcuts_$$("button, [onclick]", r).find((x) =>
    /(open|show|edit|ripristina)/i.test(x.getAttribute("onclick") || ""),
  );
  if (b) {
    b.click();
    return true;
  }
  return false;
};

const shortcuts_rigaSeleziona = () => {
  const r = shortcuts_rigaCorrente();
  const l = shortcuts_LISTE[state.page];
  const cb = r && l?.cb ? shortcuts_$(l.cb, r) : null;
  if (!cb) return false;
  cb.checked = !cb.checked;
  cb.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
};

const shortcuts_selezionati = () => {
  const l = shortcuts_LISTE[state.page];
  return l?.cb ? shortcuts_$$(l.cb).filter((c) => c.checked) : [];
};

const shortcuts_selezionaTutti = () => {
  const l = shortcuts_LISTE[state.page];
  if (!l) return false;
  if (l.all && shortcuts_$(l.all)) {
    const a = shortcuts_$(l.all);
    a.checked = true;
    a.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  if (l.allFn) return shortcuts_clickFn(l.allFn);
  return false;
};
