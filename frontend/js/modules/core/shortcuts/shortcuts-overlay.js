"use strict";

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.isComposing) return;
  const guida = shortcuts_$("#kb-guida-overlay:not([hidden])");
  const paletteAperta = shortcuts_$(".cmdk-overlay:not([hidden])");
  if (paletteAperta) return;

  // Guida aperta: Esc / ? la chiudono
  if (guida) {
    if (e.key === "Escape" || e.key === "?" || e.key === "F1") {
      e.preventDefault();
      shortcuts_chiudiGuida();
    }
    return;
  }

  if (e.key === "F1") {
    e.preventDefault();
    shortcuts_apriGuida();
    return;
  }

  // Finestre aperte: solo i tasti specifici del modal
  if (shortcuts_openModalEl()) {
    shortcuts_nelModal(e);
    return;
  }

  // AltGr (Windows/Linux) arriva come Ctrl+Alt, Option (Mac) come Alt: se produce
  // un carattere stampabile non alfanumerico (es. "[" e "]" sulla tastiera
  // italiana) non è una vera combinazione e deve funzionare come tasto normale.
  const altGr =
    (e.getModifierState && e.getModifierState("AltGraph")) ||
    (e.ctrlKey && e.altKey) ||
    (shortcuts_isMac && e.altKey && !e.ctrlKey && !e.metaKey);
  const carattere = e.key.length === 1 && !/[a-z0-9]/i.test(e.key);
  const mod = (e.ctrlKey || e.metaKey || e.altKey) && !(altGr && carattere);
  if (mod) return; // le combinazioni sono gestite altrove (palette, cronologia, browser)

  // Sequenza "g" + lettera
  if (shortcuts_attesaG) {
    const voce = shortcuts_NAV.find((n) => n[0] === e.key.toLowerCase());
    shortcuts_finisciG();
    if (voce) {
      e.preventDefault();
      if (voce[1][0] === "@") window.GF_AZIONI?.[voce[1].slice(1)]?.();
      else shortcuts_$(`.nav-item[data-page="${voce[1]}"]`)?.click();
    }
    return;
  }

  // Esc fuori dai modal: chiude pannelli e selezioni aperte
  if (e.key === "Escape") {
    if (shortcuts_isTyping(e.target)) {
      e.target.blur();
      return;
    }
    document
      .querySelectorAll(".kb-focus")
      .forEach((r) => r.classList.remove("kb-focus"));
    const pannello = shortcuts_$$(
      "[onclick*='close'][onclick*='FiltroPanel']",
    ).find(shortcuts_visible);
    pannello?.click();
    shortcuts_PAGINE[state.page]?.tasti.find((t) => t.key === "Esc")?.run?.();
    return;
  }

  // Cliente precedente/successivo nello scadenzario
  if (
    !shortcuts_isTyping(e.target) &&
    state.page === "scadenzario" &&
    (e.key === "," || e.key === ".")
  ) {
    const s = shortcuts_$("#sel-cliente");
    if (s) {
      const i = s.selectedIndex + (e.key === "." ? 1 : -1);
      if (i >= 1 && i < s.options.length) {
        s.selectedIndex = i;
        s.dispatchEvent(new Event("change", { bubbles: true }));
        e.preventDefault();
      }
      return;
    }
  }

  if (shortcuts_isTyping(e.target)) return;

  if (e.key.toLowerCase() === "g" && !e.shiftKey) {
    e.preventDefault();
    shortcuts_mostraHint(
      "<b>g</b> poi: " +
        shortcuts_NAV.map((n) => `<kbd>${n[0]}</kbd> ${n[2]}`).join(" · "),
    );
    shortcuts_attesaG = setTimeout(shortcuts_finisciG, 2500);
    return;
  }
  if (e.key === "?") {
    e.preventDefault();
    shortcuts_apriGuida();
    return;
  }
  if (shortcuts_tastoPagina(e)) return;
  if (shortcuts_tastoLista(e)) {
    e.preventDefault();
    return;
  }
  // Globali semplici
  for (const t of shortcuts_GLOBALI) {
    if (t.run && shortcuts_combacia(t.key, e)) {
      if (t.run() !== false) e.preventDefault();
      return;
    }
  }
});

// ─── GUIDA IN-APP ───────────────────────────────────────────
let shortcuts_overlay;

const shortcuts_kbd = (s) =>
  s
    .split(" / ")
    .map((p) =>
      p
        .split(" ")
        .map((x) => (/^(poi|lettera)$/.test(x) ? x : `<kbd>${x}</kbd>`))
        .join(" "),
    )
    .join(" <span class='kb-or'>oppure</span> ");

const shortcuts_righeHtml = (arr) =>
  arr
    .map((t) => `<tr><td>${shortcuts_kbd(t.key)}</td><td>${t.label}</td></tr>`)
    .join("");

window.apriGuidaTastiera = shortcuts_apriGuida;

// Pulsante "⌨" nella barra superiore (accanto a "Vai a…")
const shortcuts_barra = shortcuts_$(".topbar");
