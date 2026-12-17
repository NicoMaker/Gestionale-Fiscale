"use strict";

function leggenda_apri(t) {
  if (!leggenda_ov) leggenda_costruisci();
  leggenda_ov.hidden = false;
  leggenda_mostra(t || leggenda_tab);
  leggenda_$(".gf-body", leggenda_ov).focus({ preventScroll: true });
}

function leggenda_chiudi() {
  if (leggenda_ov) leggenda_ov.hidden = true;
}

// ─── TASTIERA (solo a finestra aperta; prima delle altre scorciatoie) ───
document.addEventListener(
  "keydown",
  (e) => {
    if (!leggenda_ov || leggenda_ov.hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const fatto = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const k = e.key.toLowerCase();
    if (e.key === "Escape") return (fatto(), leggenda_chiudi());
    if (k === "1" || (e.key === "ArrowLeft" && leggenda_tab === "paletta"))
      return (fatto(), leggenda_mostra("leggenda"));
    if (k === "2" || (e.key === "ArrowRight" && leggenda_tab === "leggenda"))
      return (fatto(), leggenda_mostra("paletta"));
    if (k === "h") return (fatto(), leggenda_home());
    if (k === "e") {
      fatto();
      leggenda_chiudi();
      return window.apriPersonalizza && window.apriPersonalizza();
    }
    // Tab / frecce / Invio sui colori: comportamento normale
  },
  true,
);

// ─── PULSANTE 🏠 IN ALTO + LOGO ─────────────────────────────
const leggenda_barra = leggenda_$(".topbar");

if (leggenda_barra) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "kb-trigger gf-home no-print";
  b.title = "Torna alla Home (g poi h)";
  b.setAttribute("aria-label", "Torna alla Home");
  b.innerHTML = "🏠 <span>Home</span>";
  b.onclick = leggenda_home;
  leggenda_barra.insertBefore(b, leggenda_barra.firstChild);

  const lg = document.createElement("button");
  lg.type = "button";
  lg.className = "kb-trigger no-print";
  lg.title = "Leggenda e paletta dei colori (g poi l / g poi o)";
  lg.setAttribute("aria-label", "Leggenda e paletta dei colori");
  lg.innerHTML = "🌈 <span>Colori</span>";
  lg.onclick = () => leggenda_apri("leggenda");
  leggenda_barra.appendChild(lg);
}

const leggenda_logo = leggenda_$(".sidebar .logo");

if (leggenda_logo) {
  leggenda_logo.style.cursor = "pointer";
  leggenda_logo.title = "Torna alla Home";
  leggenda_logo.addEventListener("click", leggenda_home);
}

window.GF_AZIONI = {
  home: leggenda_home,
  leggenda: () => leggenda_apri("leggenda"),
  paletta: () => leggenda_apri("paletta"),
};
