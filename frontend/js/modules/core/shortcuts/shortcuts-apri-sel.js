"use strict";

// Apre un filtro (menu a tendina ricercabile o select normale) dato l'id
const shortcuts_apriSel =
  (...ids) =>
  () => {
    for (const id of ids) {
      const sel = document.getElementById(id);
      if (!sel) continue;
      const t = sel.parentElement?.querySelector(".ss-trigger");
      if (t && shortcuts_visible(t)) {
        t.click();
        t.focus?.();
        return true;
      }
      if (shortcuts_visible(sel)) {
        sel.focus();
        try {
          sel.showPicker?.();
        } catch (_) {}
        return true;
      }
    }
    return false;
  };

const shortcuts_apriFn = (fn) => () =>
  typeof window[fn] === "function" ? (window[fn](), true) : false;

const shortcuts_anno = (fn) => [
  { key: "[", label: "Anno precedente", run: shortcuts_act(`${fn}(-1)`) },
  { key: "]", label: "Anno successivo", run: shortcuts_act(`${fn}(1)`) },
];

const shortcuts_PAGINE = {
  ...shortcuts_PAGINEDati1(),
  ...shortcuts_PAGINEDati2(),
  ...shortcuts_PAGINEDati3(),
  ...shortcuts_PAGINEDati4(),
  ...shortcuts_PAGINEDati5(),
  ...shortcuts_PAGINEDati6(),
  ...shortcuts_PAGINEDati7(),
  ...shortcuts_PAGINEDati8(),
};

// ─── GESTORE TASTI ──────────────────────────────────────────
let shortcuts_attesaG = null;

const shortcuts_hint = document.createElement("div");

shortcuts_hint.className = "kb-hint";

shortcuts_hint.hidden = true;

document.body.appendChild(shortcuts_hint);

const shortcuts_NOMI = {
  Canc: ["Delete", "Backspace"],
  Invio: ["Enter"],
  Esc: ["Escape"],
  Spazio: [" "],
  "↓": ["ArrowDown"],
  "↑": ["ArrowUp"],
  Home: ["Home"],
  End: ["End"],
};
