"use strict";

const personalizza_fmtMis = (k, v) =>
  (k === "pageX" || k === "pageY") && !v
    ? "auto"
    : k === "maxW" && v >= 2400
      ? "illimitata"
      : v + personalizza_ALL_SLIDERS.find((x) => x[0] === k)[2];

const personalizza_esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

let personalizza__statusT = null;

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-gf-az]");
  if (!b) return;
  e.preventDefault();
  const a = b.dataset.gfAz;
  if (a === "meno")
    personalizza_impostaTesto(personalizza_state.misure.testo - 10);
  else if (a === "piu")
    personalizza_impostaTesto(personalizza_state.misure.testo + 10);
  else personalizza_impostaTesto(personalizza_MISURE_DEF.testo);
});

const personalizza_vai = (sel) => {
  const el = personalizza_panel && personalizza_panel.querySelector(sel);
  if (!el) return;
  el.focus();
  if (el.select) el.select();
  el.scrollIntoView({ block: "center" });
};

document.addEventListener("keydown", (e) => {
  if (!personalizza_panel || !personalizza_aperto) return;
  if (e.defaultPrevented || e.isComposing) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  const digitando = personalizza_scrivendo(t);
  const fatto = () => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  if (e.key === "Escape") {
    fatto();
    if (digitando) t.blur();
    else personalizza_chiudi();
    return;
  }
  if (digitando) return; // niente tasti "lettera" mentre si scrive

  const n = Number(e.key);
  if (
    !e.shiftKey &&
    n >= 1 &&
    n <= personalizza_NUM_MAX &&
    /^\d$/.test(e.key)
  ) {
    fatto();
    return personalizza_applicaPreset(personalizza_PRESET_IDS[n - 1]);
  }
  // ← / → cambiano tema, tranne sugli slider dove regolano il valore
  if (
    (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
    !(t && t.type === "range")
  ) {
    fatto();
    return personalizza_temaRelativo(e.key === "ArrowRight" ? 1 : -1);
  }
  if (e.shiftKey) return;
  switch (e.key.toLowerCase()) {
    case "d":
      fatto();
      return personalizza_chiudi();
    case "t":
      fatto();
      return window.toggleTheme && window.toggleTheme();
    case "c":
      fatto();
      return personalizza_vai("#pz-h-accent");
    case "m":
      fatto();
      return personalizza_vai("#pz-m-zoom");
    case "f":
      fatto();
      return personalizza_vai("#pz-font");
    case "x":
      fatto();
      return personalizza_vai("#pz-mix-acc");
    case "b":
      fatto();
      return personalizza_vai("#pz-m-cellY");
    case "s":
      fatto();
      return personalizza_vai("#pz-h-green");
    case "h":
      fatto();
      personalizza_chiudi();
      return window.GF_AZIONI && window.GF_AZIONI.home();
    case "l":
      fatto();
      return window.GF_AZIONI && window.GF_AZIONI.leggenda();
    case "o":
      fatto();
      return window.GF_AZIONI && window.GF_AZIONI.paletta();
    case "r":
      fatto();
      return personalizza_ripristinaTutto();
    case "e":
      fatto();
      return personalizza_esporta();
    case "i":
      fatto();
      return personalizza_panel.querySelector("#pz-file").click();
  }
});
