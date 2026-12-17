"use strict";

if (shortcuts_barra) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "kb-trigger no-print";
  b.title = "Guida tasti da tastiera (?)";
  b.setAttribute("aria-label", "Guida tasti da tastiera");
  b.innerHTML = "⌨️ <kbd>?</kbd>";
  b.onclick = shortcuts_apriGuida;
  shortcuts_barra.appendChild(b);
}

// Pulsante tema chiaro/scuro nella barra superiore (dopo ⌨)
if (shortcuts_barra) {
  const t = document.createElement("button");
  t.type = "button";
  t.className = "kb-trigger theme-top no-print";
  t.setAttribute("aria-label", "Tema chiaro / scuro");
  const aggiorna = () => {
    const scuro =
      document.documentElement.getAttribute("data-theme") === "dark";
    t.innerHTML = scuro ? "☀️ <span>Chiaro</span>" : "🌙 <span>Scuro</span>";
    t.title = scuro ? "Passa al tema chiaro (t)" : "Passa al tema scuro (t)";
  };
  t.onclick = () => window.toggleTheme?.();
  new MutationObserver(aggiorna).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  aggiorna();
  shortcuts_barra.appendChild(t);
}

window.GF_SHORTCUTS = {
  PAGINE: shortcuts_PAGINE,
  GLOBALI: shortcuts_GLOBALI,
  MODAL: shortcuts_MODAL,
  NAV: shortcuts_NAV,
  LISTA_COMUNE: shortcuts_LISTA_COMUNE,
  ASPETTO: shortcuts_ASPETTO,
};
