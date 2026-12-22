"use strict";

function personalizza_sincronizza() {
  if (!personalizza_panel) return;
  const mo = personalizza_modo();
  const d = personalizza_DEF[mo];
  const c = personalizza_state[mo];

  personalizza_panel.querySelector("#pz-modo").textContent =
    mo === "dark" ? "· tema scuro" : "· tema chiaro";
  personalizza_panel.querySelector("#pz-altro").textContent =
    mo === "dark" ? "chiaro" : "scuro";

  personalizza_COLORI_UI.forEach(([k]) => {
    const inp = personalizza_panel.querySelector(`#pz-c-${k}`);
    inp.value = c[k] || d[k];
    const hx = personalizza_panel.querySelector(`#pz-h-${k}`);
    if (hx && document.activeElement !== hx) {
      hx.value = c[k] || d[k];
      hx.classList.remove("pz-bad");
    }
    personalizza_panel.querySelector(
      `[data-reset-color="${k}"]`,
    ).style.visibility = c[k] ? "visible" : "hidden";
  });

  personalizza_ALL_SLIDERS.forEach(([k]) => {
    personalizza_panel.querySelector(`#pz-m-${k}`).value =
      personalizza_state.misure[k];
    personalizza_panel.querySelector(`#pz-o-${k}`).textContent =
      personalizza_fmtMis(k, personalizza_state.misure[k]);
  });

  // Contrasto di ogni colore (lettura: ≥ 4.5 ottimo, ≥ 3 sufficiente per elementi grandi)
  const eff = (k) => c[k] || d[k];
  const fondoS = eff("s0");
  personalizza_COLORI_UI.forEach(([k]) => {
    const el = personalizza_panel.querySelector(`#pz-cr-${k}`);
    if (!el) return;
    if (k === "bg" || k === "s0") {
      el.textContent = "";
      return;
    }
    const rif =
      k === "accent2" ? 3 : personalizza_STATO_KEYS.includes(k) ? 3.2 : 4.5;
    const r = personalizza_contrasto(eff(k), k === "t0" ? fondoS : fondoS);
    const ok = r >= rif;
    el.className = "pz-cr " + (ok ? "ok" : "bad");
    el.textContent = ok
      ? `leggibilità ${r.toFixed(1)}:1 ✓`
      : `⚠ poco leggibile ${r.toFixed(1)}:1` +
        (personalizza_state.effetti.leggibile
          ? " · corretto in automatico"
          : "");
  });
  const tema = personalizza_PRESETS[personalizza_state.preset];
  const bf = personalizza_panel.querySelector("#pz-font-tema");
  if (bf) {
    bf.disabled = !(tema && tema.font);
    bf.textContent =
      tema && tema.font
        ? `🔤 Usa il font del tema: ${personalizza_FONTS[tema.font].label}`
        : "🔤 Questo tema non ha un font consigliato";
  }
  const set = (id, v) => {
    const e = personalizza_panel.querySelector(id);
    if (e) e.checked = v;
  };
  set("#pz-zebra", personalizza_state.effetti.zebra);
  set("#pz-griglia", personalizza_state.effetti.griglia);
  set("#pz-leggibile", personalizza_state.effetti.leggibile);

  personalizza_panel.querySelectorAll("[data-testo]").forEach((b) => {
    const on = Number(b.dataset.testo) === personalizza_state.misure.testo;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });
  personalizza_panel.querySelectorAll("[data-densita]").forEach((b) => {
    const on = b.dataset.densita === personalizza_state.misure.densita;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });

  personalizza_panel.querySelector("#pz-font").value = personalizza_state.font;
  personalizza_panel.querySelector("#pz-aurora").checked =
    personalizza_state.effetti.aurora;
  personalizza_panel.querySelector("#pz-anim").checked =
    personalizza_state.effetti.animazioni;

  personalizza_panel.querySelectorAll(".pz-preset").forEach((b) => {
    const id = b.dataset.preset;
    const p = personalizza_PRESETS[id];
    const col = p[mo] || personalizza_DEF[mo];
    const sw = b.querySelector(".pz-sw");
    sw.style.background = `linear-gradient(135deg, ${col.accent} 0 50%, ${col.accent2 || col.accent} 50% 100%)`;
    sw.style.borderColor = col.bg || personalizza_DEF[mo].bg;
    sw.style.boxShadow = `0 0 0 3px ${col.bg || personalizza_DEF[mo].bg}`;
    b.classList.toggle("on", personalizza_state.preset === id);
  });
}

function personalizza_aggiorna() {
  personalizza_applica();
  personalizza_sincronizza();
  personalizza_salva();
}
