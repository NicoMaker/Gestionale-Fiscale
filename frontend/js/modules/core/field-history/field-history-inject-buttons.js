"use strict";

// ── UI BUTTONS ──────────────────────────────────────────────
function fieldHistory__injectButtons(el, modalId, fieldId) {
  const group = el.closest(".form-group");
  if (!group) return;
  if (group.querySelector(".fh-wrap")) return;

  const wrap = document.createElement("div");
  wrap.className = "fh-wrap";
  el.parentNode.insertBefore(wrap, el);
  wrap.appendChild(el);

  const btnBack = document.createElement("button");
  btnBack.type = "button";
  btnBack.className = "fh-btn fh-btn-back";
  btnBack.title = "Valore precedente (Alt+\u2191)";
  btnBack.innerHTML = "&#9664;";
  btnBack.setAttribute("tabindex", "-1");

  const counter = document.createElement("span");
  counter.className = "fh-counter";

  const btnFwd = document.createElement("button");
  btnFwd.type = "button";
  btnFwd.className = "fh-btn fh-btn-fwd";
  btnFwd.title = "Valore successivo (Alt+\u2193)";
  btnFwd.innerHTML = "&#9654;";
  btnFwd.setAttribute("tabindex", "-1");

  wrap.appendChild(btnBack);
  wrap.appendChild(counter);
  wrap.appendChild(btnFwd);

  btnBack.addEventListener("mousedown", function (e) {
    e.preventDefault();
    fieldHistory__navigate(el, -1);
  });
  btnFwd.addEventListener("mousedown", function (e) {
    e.preventDefault();
    fieldHistory__navigate(el, +1);
  });
  btnBack.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      fieldHistory__navigate(el, -1);
    },
    { passive: false },
  );
  btnFwd.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      fieldHistory__navigate(el, +1);
    },
    { passive: false },
  );

  fieldHistory__updateButtons(el);
}

function fieldHistory__updateButtons(el) {
  const group = el.closest(".form-group");
  if (!group) return;
  const wrap = group.querySelector(".fh-wrap");
  if (!wrap) return;
  const state = fieldHistory__nav.get(el);
  if (!state) return;
  const history = fieldHistory__getHistory(state.modalId, state.fieldId);
  const total = history.length;

  const btnBack = wrap.querySelector(".fh-btn-back");
  const btnFwd = wrap.querySelector(".fh-btn-fwd");
  const counter = wrap.querySelector(".fh-counter");

  const onLive = state.idx === total;
  const canBack = state.idx > 0;
  const canFwd = !onLive && state.idx < total;

  btnBack.disabled = !canBack;
  btnFwd.disabled = !canFwd;
  btnBack.classList.toggle("fh-btn-active", canBack);
  btnFwd.classList.toggle("fh-btn-active", canFwd);

  if (total === 0 || onLive) {
    if (total > 0) {
      counter.textContent = String(total);
      counter.title = total + " valori salvati per questo campo";
      counter.style.display = "";
    } else {
      counter.style.display = "none";
    }
  } else {
    const pos = state.idx + 1;
    counter.textContent = pos + "/" + total;
    counter.title = "Valore " + pos + " di " + total + " salvati";
    counter.style.display = "";
  }
}

// ── FOCUS ───────────────────────────────────────────────────
function fieldHistory__onFocus(e) {
  const el = e.target;
  if (!fieldHistory__isTrackedField(el)) return;
  const modal = el.closest(".modal-overlay");
  if (!modal) return;
  const fieldId = el.id || el.name || el.dataset.fhId;
  if (!fieldId) return;
  fieldHistory__initNav(el, modal.id, fieldId);
  fieldHistory__injectButtons(el, modal.id, fieldId);
  fieldHistory__updateButtons(el);
}

// ── BLUR — salva solo se non causato da Invio ───────────────
function fieldHistory__onBlur(e) {
  const el = e.target;
  if (!fieldHistory__isTrackedField(el)) return;

  if (fieldHistory__enterPressed.has(el)) {
    fieldHistory__enterPressed.delete(el);
    return;
  }

  const state = fieldHistory__nav.get(el);
  if (!state) return;
  const val = el.value.trim();
  if (val) {
    fieldHistory__pushValue(state.modalId, state.fieldId, val);
  }
  fieldHistory__resetNavToLive(el);
  fieldHistory__updateButtons(el);
}
