"use strict";

// ── KEYDOWN ─────────────────────────────────────────────────
function fieldHistory__onKeydown(e) {
  const el = e.target;
  if (!fieldHistory__isTrackedField(el)) return;

  if (e.key === "Enter") {
    fieldHistory__enterPressed.add(el);
    setTimeout(function () {
      fieldHistory__enterPressed.delete(el);
    }, 200);
    return;
  }

  if (!e.altKey) return;
  if (e.key === "ArrowUp") {
    e.preventDefault();
    fieldHistory__navigate(el, -1);
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    fieldHistory__navigate(el, +1);
  }
}

// ── SALVA AL CLICK "Salva" ──────────────────────────────────
function fieldHistory__onSalvaClick(e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (!(btn.textContent || "").includes("Salva")) return;
  const modal = btn.closest(".modal-overlay");
  if (!modal) return;
  modal.querySelectorAll("input.input, textarea.input").forEach(function (el) {
    if (!fieldHistory__isTrackedField(el)) return;
    const fieldId = el.id || el.name || el.dataset.fhId;
    if (!fieldId) return;
    const val = el.value.trim();
    if (val) fieldHistory__pushValue(modal.id, fieldId, val);
  });
}

// ── HELPER ──────────────────────────────────────────────────
function fieldHistory__isTrackedField(el) {
  if (!el) return false;
  if (
    el.type === "hidden" ||
    el.type === "checkbox" ||
    el.type === "radio" ||
    el.type === "date"
  )
    return false;
  if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") return false;
  if (!el.classList.contains("input")) return false;
  return true;
}

// ── INIT ─────────────────────────────────────────────────────
function fieldHistory_init() {
  document.addEventListener("focusin", fieldHistory__onFocus, true);
  document.addEventListener("focusout", fieldHistory__onBlur, true);
  document.addEventListener("keydown", fieldHistory__onKeydown, true);
  document.addEventListener("click", fieldHistory__onSalvaClick, true);
}

// ═══════════════════════════════════════════════════════════════
// FIELD-HISTORY.JS — Frecce ◀ ▶ per navigare la cronologia di
//                    ogni campo nei form modali.
//
// Regole salvataggio:
//   • Blur reale (tab, clic fuori) → salva
//   • Bottone "Salva" del form     → salva
//   • Invio                        → NON salva
//
// Contatore:
//   • Mostra solo i valori salvati in storia: "2/3"
//   • Quando sei sul valore live (non in navigazione) il
//     contatore è nascosto oppure mostra solo il totale
//
// Reset giornaliero:
//   • Alle 00:00 mantiene solo l'ultimo valore per campo
//   • Durante la stessa giornata i nuovi push si accumulano
// ═══════════════════════════════════════════════════════════════

const fieldHistory_MAX_HISTORY = 20;

const fieldHistory_STORAGE_KEY = "fh_v1";

const fieldHistory_TODAY_KEY = "fh_date";

// ── STORAGE ─────────────────────────────────────────────────
let fieldHistory__db = {};

try {
  const raw = localStorage.getItem(fieldHistory_STORAGE_KEY);
  if (raw) fieldHistory__db = JSON.parse(raw);
} catch (_) {
  fieldHistory__db = {};
}

fieldHistory__dailyReset(); // reset immediato se è un nuovo giorno

fieldHistory__scheduleMidnightReset(); // timer preciso per le 00:00

// ── STATO NAVIGAZIONE ───────────────────────────────────────
// idx === history.length  →  siamo sul valore "live" (non in navigazione)
// idx < history.length    →  siamo su un valore storico
const fieldHistory__nav = new WeakMap();

// ── FLAG INVIO ───────────────────────────────────────────────
const fieldHistory__enterPressed = new WeakSet();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", fieldHistory_init);
} else {
  fieldHistory_init();
}

// ── API PUBBLICA ─────────────────────────────────────────────
window._fieldHistory = {
  push: fieldHistory__pushValue,
  get: fieldHistory__getHistory,
  clearAll: function () {
    fieldHistory__db = {};
    fieldHistory__save();
  },
  clearField: function (modalId, fieldId) {
    delete fieldHistory__db[fieldHistory__key(modalId, fieldId)];
    fieldHistory__save();
  },
};
