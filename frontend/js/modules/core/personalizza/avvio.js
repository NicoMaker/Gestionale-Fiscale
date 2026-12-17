"use strict";

// API per Leggenda / Paletta / guida
Object.assign(window.GF_PERSONALIZZA, {
  stato: () => personalizza_state,
  testoHtml: personalizza_testoHtml,
  impostaTesto: personalizza_impostaTesto,
  applica: personalizza_applica, // riapplica i colori (usato dalle pagine esterne quando cambia il tema)
  // Colore effettivo di ogni chiave nel tema attivo (scelto da te oppure di default)
  effettivi: () => {
    const o = {};
    personalizza_COLOR_KEYS.forEach(
      (k) =>
        (o[k] =
          personalizza_state[personalizza_modo()][k] ||
          personalizza_DEF[personalizza_modo()][k]),
    );
    return o;
  },
  modo: personalizza_modo,
  contrasto: personalizza_contrasto,
  apriColore: (k) => {
    personalizza_apri();
    requestAnimationFrame(() => personalizza_vai(`#pz-h-${k}`));
  },
  apriSezione: (id) => {
    personalizza_apri();
    requestAnimationFrame(() => personalizza_vaiSezione(id));
  },
});

window.apriPersonalizza = personalizza_apri;

window.chiudiPersonalizza = personalizza_chiudi;

window.togglePersonalizza = personalizza_toggle;

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btn-personalizza");
  if (btn) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      personalizza_toggle();
      if (
        window.mobileSidebar &&
        window.mobileSidebar.isOpen &&
        window.mobileSidebar.isOpen()
      )
        window.mobileSidebar.close();
    });
  }
  personalizza_applica(); // ora data-theme e <meta theme-color> esistono
});
