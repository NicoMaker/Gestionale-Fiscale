"use strict";

// ─── API ─────────────────────────────────────────────────────
// Da chiamare quando la scala è diversa dal 100%. Si può richiamare
// quante volte si vuole: fa il lavoro pesante solo la prima volta
// (e legge i fogli aggiunti dopo).
function testo_attiva() {
  testo_scansionaFogli();
  if (!testo_attivo) {
    testo_attivo = true;
    const avvia = () => {
      testo_scansionaFogli();
      testo_scalaAlbero(document.documentElement);
      testo_avviaOsservatore();
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", avvia, { once: true });
    } else avvia();
    // a pagina finita rileggo i fogli, nel caso ne mancasse qualcuno
    window.addEventListener("load", testo_scansionaFogli, { once: true });
  }
}

window.GF_TESTO = { attiva: testo_attiva };
