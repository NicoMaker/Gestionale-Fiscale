"use strict";

function personalizza_onInput(e) {
  const t = e.target;
  if (t.dataset.hex) {
    const k = t.dataset.hex;
    let v = t.value.trim().toLowerCase();
    if (v && v[0] !== "#") v = "#" + v;
    if (/^#[0-9a-f]{3}$/.test(v))
      v = "#" + v.slice(1).replace(/./g, (c) => c + c);
    if (personalizza_isHex(v)) {
      t.classList.remove("pz-bad");
      personalizza_state[personalizza_modo()][k] = v;
      personalizza_state.preset = "custom";
      personalizza_panel.querySelector(`#pz-c-${k}`).value = v;
      personalizza_panel.querySelector(
        `[data-reset-color="${k}"]`,
      ).style.visibility = "visible";
      personalizza_panel
        .querySelectorAll(".pz-preset.on")
        .forEach((b) => b.classList.remove("on"));
      personalizza_applica();
      personalizza_salva();
    } else {
      t.classList.add("pz-bad");
    }
  } else if (t.dataset.color) {
    const hx = personalizza_panel.querySelector(`#pz-h-${t.dataset.color}`);
    if (hx) {
      hx.value = t.value.toLowerCase();
      hx.classList.remove("pz-bad");
    }
    personalizza_state[personalizza_modo()][t.dataset.color] =
      t.value.toLowerCase();
    personalizza_state.preset = "custom";
    personalizza_applica();
    // aggiorno solo i pulsanti reset/preset senza toccare il color picker in uso
    personalizza_panel.querySelector(
      `[data-reset-color="${t.dataset.color}"]`,
    ).style.visibility = "visible";
    personalizza_panel
      .querySelectorAll(".pz-preset.on")
      .forEach((b) => b.classList.remove("on"));
    personalizza_salva();
  } else if (t.dataset.misura) {
    personalizza_state.misure[t.dataset.misura] = Number(t.value);
    if (["cellY", "cellX", "tFont", "headFont"].includes(t.dataset.misura)) {
      personalizza_state.misure.densita = "custom";
      personalizza_panel
        .querySelectorAll("[data-densita]")
        .forEach((b) => b.classList.remove("on"));
    }
    personalizza_panel.querySelector(`#pz-o-${t.dataset.misura}`).textContent =
      personalizza_fmtMis(t.dataset.misura, Number(t.value));
    personalizza_applica();
    personalizza_salva();
  }
}

function personalizza_onChange(e) {
  const t = e.target;
  if (t.dataset && t.dataset.hex) {
    personalizza_sincronizza(); // se il codice è incompleto/non valido torna al valore attivo
    return;
  }
  if (t.id === "pz-font") {
    personalizza_state.font =
      t.value in personalizza_FONTS ? t.value : "default";
    personalizza_aggiorna();
  } else if (t.id === "pz-aurora") {
    personalizza_state.effetti.aurora = t.checked;
    personalizza_aggiorna();
  } else if (t.id === "pz-anim") {
    personalizza_state.effetti.animazioni = t.checked;
    personalizza_aggiorna();
  } else if (t.id === "pz-zebra") {
    personalizza_state.effetti.zebra = t.checked;
    personalizza_aggiorna();
  } else if (t.id === "pz-griglia") {
    personalizza_state.effetti.griglia = t.checked;
    personalizza_aggiorna();
  } else if (t.id === "pz-leggibile") {
    personalizza_state.effetti.leggibile = t.checked;
    personalizza_aggiorna();
  } else if (t.id === "pz-mix-acc" || t.id === "pz-mix-sfo") {
    personalizza_applicaMix(
      personalizza_panel.querySelector("#pz-mix-acc").value,
      personalizza_panel.querySelector("#pz-mix-sfo").value,
    );
  } else if (t.id === "pz-file") {
    personalizza_importaFile(t.files && t.files[0]);
    t.value = "";
  }
}
