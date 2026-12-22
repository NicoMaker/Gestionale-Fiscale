"use strict";

function personalizza_applica() {
  personalizza_caricaFont(personalizza_state.font);
  let el = document.getElementById(personalizza_STYLE_ID);
  if (!el) {
    el = document.createElement("style");
    el.id = personalizza_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = personalizza_buildCss();
  document
    .querySelectorAll(".gf-az-val")
    .forEach((o) => (o.textContent = personalizza_state.misure.testo + "%"));
  // Testo diverso dal 100%: attivo il ridimensionamento globale (testo.js)
  if (
    personalizza_state.misure.testo !== personalizza_MISURE_DEF.testo &&
    window.GF_TESTO
  )
    window.GF_TESTO.attiva();

  // Colore della barra del browser (mobile)
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const dark = personalizza_modo() === "dark";
    meta.setAttribute(
      "content",
      personalizza_state[personalizza_modo()].bg ||
        personalizza_DEF[dark ? "dark" : "light"].bg,
    );
  }
}

function personalizza_modo() {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

// "Shift Tab" → <kbd>Shift</kbd> <kbd>Tab</kbd>; "a / b" → a oppure b
function personalizza_kbdHtml(k) {
  return k
    .split(" / ")
    .map((p) =>
      p
        .split(" ")
        .map((x) => `<kbd>${personalizza_esc(x)}</kbd>`)
        .join(" "),
    )
    .join(' <span class="pz-or">oppure</span> ');
}

function personalizza_annuncia(msg) {
  const el =
    personalizza_panel && personalizza_panel.querySelector("#pz-status");
  if (!el) return;
  el.textContent = msg;
  clearTimeout(personalizza__statusT);
  personalizza__statusT = setTimeout(() => (el.textContent = ""), 2500);
}

function personalizza_costruisciPannelloParte1(ctx3) {
  personalizza_panel = document.createElement("aside");
  personalizza_panel.className = "pz-panel";
  personalizza_panel.id = "pz-panel";
  personalizza_panel.setAttribute("role", "dialog");
  personalizza_panel.setAttribute("aria-label", "Personalizza aspetto");
  personalizza_panel.hidden = true;

  ctx3.presetsHtml = Object.entries(personalizza_PRESETS)
    .map(
      ([id, p]) =>
        `<button type="button" class="pz-preset" data-preset="${id}" title="${personalizza_esc(p.label)}"
              ${personalizza_PRESET_IDS.indexOf(id) < personalizza_NUM_MAX ? `aria-keyshortcuts="${personalizza_PRESET_IDS.indexOf(id) + 1}"` : ""}>
            <span class="pz-sw"></span>
            <span class="pz-preset-name">${personalizza_esc(p.label)}</span>
            ${personalizza_PRESET_IDS.indexOf(id) < personalizza_NUM_MAX ? `<kbd class="pz-num">${personalizza_PRESET_IDS.indexOf(id) + 1}</kbd>` : ""}
          </button>`,
    )
    .join("");

  const rigaColore = ([k, label]) => `
        <div class="pz-row">
          <label for="pz-h-${k}">${personalizza_esc(label)}<small class="pz-cr" id="pz-cr-${k}"></small></label>
          <input type="text" id="pz-h-${k}" class="pz-hex" data-hex="${k}"
            maxlength="7" spellcheck="false" autocomplete="off"
            aria-label="Codice colore ${personalizza_esc(label)}" />
          <input type="color" id="pz-c-${k}" data-color="${k}"
            aria-label="Selettore colore ${personalizza_esc(label)}" />
          <button type="button" class="pz-mini" data-reset-color="${k}" title="Ripristina">↺</button>
        </div>`;
  ctx3.coloriHtml = personalizza_COLORI_TEMA_UI.map(rigaColore).join("");
  ctx3.statoHtml = personalizza_COLORI_STATO_UI.map(rigaColore).join("");

  const sliderRiga = ([k, label]) => `
        <div class="pz-row pz-row-range">
          <label for="pz-m-${k}">${personalizza_esc(label)}</label>
          <output id="pz-o-${k}"></output>
          <input type="range" id="pz-m-${k}" data-misura="${k}"
            min="${personalizza_MISURE_RANGE[k][0]}" max="${personalizza_MISURE_RANGE[k][1]}"
            step="${personalizza_ALL_SLIDERS.find((x) => x[0] === k)[3]}" />
        </div>`;
  ctx3.slidersHtml = personalizza_SLIDERS_UI.map(sliderRiga).join("");
  ctx3.slidersTabHtml = personalizza_SLIDERS_TAB_UI.map(sliderRiga).join("");

  ctx3.fontHtml = Object.entries(personalizza_FONTS)
    .map(
      ([id, f]) =>
        `<option value="${id}">${personalizza_esc(f.label)}</option>`,
    )
    .join("");
  ctx3.mixOpt =
    `<option value="">— nessuno (resta com'è) —</option>` +
    Object.entries(personalizza_PRESETS)
      .map(
        ([id, p]) =>
          `<option value="${id}">${personalizza_esc(p.label)}</option>`,
      )
      .join("");
}
