"use strict";

function fieldHistory__save() {
  try {
    localStorage.setItem(
      fieldHistory_STORAGE_KEY,
      JSON.stringify(fieldHistory__db),
    );
  } catch (_) {}
}

function fieldHistory__key(modalId, fieldId) {
  return modalId + "__" + fieldId;
}

function fieldHistory__getHistory(modalId, fieldId) {
  return fieldHistory__db[fieldHistory__key(modalId, fieldId)] || [];
}

function fieldHistory__pushValue(modalId, fieldId, value) {
  if (!value || !value.trim()) return;
  const k = fieldHistory__key(modalId, fieldId);
  const arr = fieldHistory__db[k] || [];
  if (arr[arr.length - 1] === value) return;
  const filtered = arr.filter(function (v) {
    return v !== value;
  });
  filtered.push(value);
  if (filtered.length > fieldHistory_MAX_HISTORY) filtered.shift();
  fieldHistory__db[k] = filtered;
  fieldHistory__save();
}

// ── RESET GIORNALIERO ────────────────────────────────────────
// Alle 00:00 mantiene solo l'ultimo valore per campo.
// Durante la stessa giornata i nuovi push si accumulano normalmente.
function fieldHistory__dailyReset() {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  const lastDate = localStorage.getItem(fieldHistory_TODAY_KEY);
  if (lastDate === today) return; // stessa giornata → niente da fare

  Object.keys(fieldHistory__db).forEach(function (k) {
    const arr = fieldHistory__db[k];
    if (arr && arr.length > 0) {
      fieldHistory__db[k] = [arr[arr.length - 1]]; // tieni solo l'ultimo
    } else {
      delete fieldHistory__db[k];
    }
  });

  localStorage.setItem(fieldHistory_TODAY_KEY, today);
  fieldHistory__save();
}

// Pianifica il prossimo reset esatto a mezzanotte (anche a browser aperto)
function fieldHistory__scheduleMidnightReset() {
  const now = new Date();
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );
  const msDiff = midnight - now;

  setTimeout(function () {
    fieldHistory__dailyReset();
    fieldHistory__scheduleMidnightReset(); // ripianifica per la notte successiva
  }, msDiff);
}

function fieldHistory__initNav(el, modalId, fieldId) {
  // non reinizializzare se già presente (evita reset dell'idx durante navigazione)
  if (fieldHistory__nav.has(el)) return;
  const h = fieldHistory__getHistory(modalId, fieldId);
  fieldHistory__nav.set(el, {
    modalId: modalId,
    fieldId: fieldId,
    idx: h.length,
    liveValue: undefined,
  });
}

function fieldHistory__resetNavToLive(el) {
  const state = fieldHistory__nav.get(el);
  if (!state) return;
  const h = fieldHistory__getHistory(state.modalId, state.fieldId);
  state.idx = h.length;
  state.liveValue = undefined;
  fieldHistory__nav.set(el, state);
}

// ── NAVIGAZIONE ─────────────────────────────────────────────
function fieldHistory__navigate(el, direction) {
  const state = fieldHistory__nav.get(el);
  if (!state) return;
  const history = fieldHistory__getHistory(state.modalId, state.fieldId);
  if (history.length === 0) {
    fieldHistory__flashEmpty(el);
    return;
  }

  // prima di andare indietro, salva il valore live corrente
  if (state.idx === history.length && direction === -1) {
    state.liveValue = el.value;
  }

  let newIdx = state.idx + direction;
  if (newIdx < 0) newIdx = 0;
  if (newIdx > history.length) newIdx = history.length;
  state.idx = newIdx;
  fieldHistory__nav.set(el, state);

  if (newIdx === history.length) {
    // torna al live
    el.value = state.liveValue !== undefined ? state.liveValue : "";
  } else {
    el.value = history[newIdx];
  }

  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  fieldHistory__updateButtons(el);
  fieldHistory__flashField(el);
}

function fieldHistory__flashField(el) {
  el.classList.add("fh-flash");
  setTimeout(function () {
    el.classList.remove("fh-flash");
  }, 350);
}

function fieldHistory__flashEmpty(el) {
  el.classList.add("fh-flash-empty");
  setTimeout(function () {
    el.classList.remove("fh-flash-empty");
  }, 400);
}
