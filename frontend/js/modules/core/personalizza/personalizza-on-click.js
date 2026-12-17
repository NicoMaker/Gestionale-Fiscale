"use strict";

function personalizza_onClick(e) {
  const b = e.target.closest("button");
  if (!b || !personalizza_panel.contains(b)) return;

  if (b.dataset.preset) return personalizza_applicaPreset(b.dataset.preset);

  if (b.dataset.resetColor) {
    personalizza_state[personalizza_modo()][b.dataset.resetColor] = null;
    personalizza_state.preset = "custom";
    return personalizza_aggiorna();
  }
  if (b.dataset.testo) {
    personalizza_state.misure.testo = Number(b.dataset.testo);
    return personalizza_aggiorna();
  }
  if (b.dataset.densita) {
    Object.assign(
      personalizza_state.misure,
      personalizza_DENS_VAL[b.dataset.densita],
      {
        densita: b.dataset.densita,
      },
    );
    return personalizza_aggiorna();
  }
  if (b.dataset.vai) return personalizza_vaiSezione(b.dataset.vai);
  switch (b.dataset.pz) {
    case "chiudi":
      return personalizza_chiudi();
    case "cambia-tema":
      if (window.toggleTheme) window.toggleTheme();
      return;
    case "reset":
      return personalizza_ripristinaTutto();
    case "guida":
      return window.apriGuidaTastiera && window.apriGuidaTastiera();
    case "manuale":
      return personalizza_apriGuidaPdf();
    case "home":
      personalizza_chiudi();
      return window.GF_AZIONI && window.GF_AZIONI.home();
    case "leggenda":
      return window.GF_AZIONI && window.GF_AZIONI.leggenda();
    case "paletta":
      return window.GF_AZIONI && window.GF_AZIONI.paletta();
    case "font-tema": {
      const t = personalizza_PRESETS[personalizza_state.preset];
      if (t && t.font) {
        personalizza_state.font = t.font;
        personalizza_aggiorna();
        personalizza_annuncia(`Font: ${personalizza_FONTS[t.font].label}`);
      }
      return;
    }
    case "esporta":
      return personalizza_esporta();
    case "importa":
      return personalizza_panel.querySelector("#pz-file").click();
  }
}

// Guida del programma: manuale-utente-gestionale.pdf (radice del progetto)
function personalizza_apriGuidaPdf() {
  if (window.apriGuida) return window.apriGuida();
  window.open("/manuale-utente-gestionale.pdf", "_blank", "noopener");
}

// ─── CONTROLLO RAPIDO DEL TESTO (A− / 100% / A+) ─────────────
// Appare nell'intestazione di Personalizza, Guida tasti e Colori:
// si può ingrandire il testo senza uscire da quelle finestre.
function personalizza_impostaTesto(n) {
  const [lo, hi] = personalizza_MISURE_RANGE.testo;
  personalizza_state.misure.testo =
    Math.round(personalizza_clamp(n, [lo, hi]) / 5) * 5;
  personalizza_aggiorna();
}

function personalizza_testoHtml() {
  return `<span class="gf-az" role="group" aria-label="Dimensione del testo">
      <button type="button" data-gf-az="meno" title="Riduci il testo" aria-label="Riduci il testo">A−</button>
      <button type="button" class="gf-az-val" data-gf-az="reset" title="Torna al 100%" aria-label="Dimensione testo, clic per tornare al 100%">${personalizza_state.misure.testo}%</button>
      <button type="button" data-gf-az="piu" title="Ingrandisci il testo" aria-label="Ingrandisci il testo">A+</button>
    </span>`;
}

function personalizza_ripristinaTutto() {
  if (confirm("Ripristinare colori, misure e font ai valori originali?")) {
    personalizza_state = personalizza_stato0();
    personalizza_aggiorna();
    personalizza_annuncia("Tutto ripristinato ai valori originali");
  }
}

function personalizza_applicaPreset(id) {
  const p = personalizza_PRESETS[id];
  if (!p) return;
  ["light", "dark"].forEach((m) => {
    personalizza_TEMA_KEYS.forEach((k) => (personalizza_state[m][k] = null));
    if (p[m])
      personalizza_TEMA_KEYS.forEach(
        (k) => p[m][k] && (personalizza_state[m][k] = p[m][k]),
      );
  });
  personalizza_state.preset = id;
  personalizza_aggiorna();
  personalizza_annuncia(`Tema: ${p.label}`);
}

// Mescola: accento da un tema, sfondo + testo da un altro
function personalizza_applicaMix(accId, sfoId) {
  if (!accId && !sfoId) return;
  ["light", "dark"].forEach((m) => {
    const val = (id) =>
      (personalizza_PRESETS[id] && personalizza_PRESETS[id][m]) ||
      personalizza_DEF[m];
    if (accId) {
      const a = val(accId);
      personalizza_state[m].accent = a.accent;
      personalizza_state[m].accent2 = a.accent2;
    }
    if (sfoId) {
      const b = val(sfoId);
      personalizza_state[m].bg = b.bg;
      personalizza_state[m].s0 = b.s0;
      personalizza_state[m].t0 = b.t0;
    }
  });
  personalizza_state.preset = "custom";
  personalizza_aggiorna();
  personalizza_annuncia("Temi mescolati");
}

function personalizza_vaiSezione(id) {
  const sec =
    personalizza_panel && personalizza_panel.querySelector(`#pz-sec-${id}`);
  if (!sec) return;
  sec.scrollIntoView({ block: "start", behavior: "smooth" });
  const f = sec.querySelector("input:not([type=hidden]),select,button");
  if (f) f.focus({ preventScroll: true });
}
