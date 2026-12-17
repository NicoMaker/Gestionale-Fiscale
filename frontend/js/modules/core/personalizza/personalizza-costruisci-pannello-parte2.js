"use strict";

function personalizza_costruisciPannelloParte2(ctx3) {
  personalizza_panel.innerHTML = `
      <header class="pz-head">
        <h2>🎨 Personalizza aspetto</h2>
        ${personalizza_testoHtml()}
        <span class="pz-head-btns">
          <button type="button" class="pz-close" data-pz="home" title="Torna alla Home (h)" aria-label="Torna alla Home">🏠</button>
          <button type="button" class="pz-close" data-pz="chiudi" aria-label="Chiudi">✕</button>
        </span>
      </header>
      <nav class="pz-nav" aria-label="Sezioni del pannello">
        <button type="button" data-vai="temi">Temi</button>
        <button type="button" data-vai="mix">Mescola</button>
        <button type="button" data-vai="colori">Colori</button>
        <button type="button" data-vai="stato">Stato</button>
        <button type="button" data-vai="misure">Testo e misure</button>
        <button type="button" data-vai="tabelle">Tabelle</button>
        <button type="button" data-vai="font">Font</button>
        <button type="button" data-vai="effetti">Effetti</button>
      </nav>
      <div class="pz-body">
        <section class="pz-sec" id="pz-sec-temi">
          <h3>Temi pronti <span class="pz-modo">· ${personalizza_PRESET_IDS.length} temi, ognuno con versione chiara e scura</span></h3>
          <div class="pz-presets">${ctx3.presetsHtml}</div>
        </section>

        <section class="pz-sec" id="pz-sec-mix">
          <h3>🧪 Mescola temi</h3>
          <p class="pz-hint">Prendi l'accento da un tema e lo sfondo con il testo da un altro. Il carattere si sceglie a parte (sezione Font) e non cambia con i temi.</p>
          <div class="pz-row"><label for="pz-mix-acc">Accento da</label><select id="pz-mix-acc">${ctx3.mixOpt}</select></div>
          <div class="pz-row"><label for="pz-mix-sfo">Sfondo e testo da</label><select id="pz-mix-sfo">${ctx3.mixOpt}</select></div>
        </section>

        <section class="pz-sec" id="pz-sec-colori">
          <h3>Colori del tema <span class="pz-modo" id="pz-modo"></span></h3>
          <p class="pz-hint">Scrivi il codice (es. <b>#1e3a5f</b>) oppure usa il selettore: si applica subito a tutta l'app. Valgono per il tema attivo; per l'altro usa il pulsante.</p>
          <button type="button" class="pz-btn" data-pz="cambia-tema">🌓 Passa a tema <span id="pz-altro"></span></button>
          ${ctx3.coloriHtml}
        </section>

        <section class="pz-sec" id="pz-sec-stato">
          <h3>Colori di stato</h3>
          <p class="pz-hint">Verde, rosso, blu… <b>restano uguali in ogni tema</b>: cambiando tema non si confondono mai. Puoi comunque cambiarli qui.</p>
          ${ctx3.statoHtml}
        </section>

        <section class="pz-sec" id="pz-sec-misure">
          <h3>Misure dell'interfaccia</h3>
          <div class="pz-row pz-row-seg">
            <span class="pz-lbl">Testo rapido</span>
            <span class="pz-seg">
              <button type="button" data-testo="90">Piccolo</button>
              <button type="button" data-testo="100">Normale</button>
              <button type="button" data-testo="120">Grande</button>
              <button type="button" data-testo="140">Enorme</button>
            </span>
          </div>
          ${ctx3.slidersHtml}
        </section>

        <section class="pz-sec" id="pz-sec-tabelle">
          <h3>Tabelle e spazi</h3>
          <div class="pz-row pz-row-seg">
            <span class="pz-lbl">Densità rapida</span>
            <span class="pz-seg">
              <button type="button" data-densita="compatta">Compatta</button>
              <button type="button" data-densita="normale">Normale</button>
              <button type="button" data-densita="comoda">Comoda</button>
            </span>
          </div>
          ${ctx3.slidersTabHtml}
          <label class="pz-check"><input type="checkbox" id="pz-zebra" /> Righe a strisce (zebra)</label>
          <label class="pz-check"><input type="checkbox" id="pz-griglia" /> Griglia completa tra le celle</label>
        </section>

        <section class="pz-sec" id="pz-sec-font">
          <h3>Carattere</h3>
          <div class="pz-row">
            <label for="pz-font">Font dell'interfaccia</label>
            <select id="pz-font">${ctx3.fontHtml}</select>
          </div>
          <div class="pz-row"><button type="button" class="pz-btn" data-pz="font-tema" id="pz-font-tema">🔤 Usa il font consigliato dal tema</button></div>
        </section>

        <section class="pz-sec" id="pz-sec-effetti">
          <h3>Effetti e leggibilità</h3>
          <label class="pz-check"><input type="checkbox" id="pz-aurora" /> Sfondo sfumato (aurora)</label>
          <label class="pz-check"><input type="checkbox" id="pz-anim" /> Animazioni e transizioni</label>
          <label class="pz-check"><input type="checkbox" id="pz-leggibile" /> Correggi in automatico i colori poco leggibili</label>
        </section>
      </div>
      <details class="pz-keys">
        <summary>⌨️ Comandi da tastiera</summary>
        <table>${personalizza_TASTI.ovunque
          .concat(personalizza_TASTI.pannello)
          .map(
            (t) =>
              `<tr><td>${personalizza_kbdHtml(t.key)}</td><td>${personalizza_esc(t.label)}</td></tr>`,
          )
          .join("")}</table>
        <button type="button" class="pz-btn" data-pz="guida">Guida tasti (?)</button>
        <button type="button" class="pz-btn" data-pz="manuale">📖 Guida del programma (PDF)</button>
      </details>
      <div class="pz-status" id="pz-status" role="status" aria-live="polite"></div>
      <footer class="pz-foot">
        <button type="button" class="pz-btn pz-danger" data-pz="reset">Ripristina tutto</button>
        <button type="button" class="pz-btn" data-pz="leggenda">Leggenda</button>
        <button type="button" class="pz-btn" data-pz="paletta">Paletta</button>
        <button type="button" class="pz-btn" data-pz="esporta">Esporta</button>
        <button type="button" class="pz-btn" data-pz="importa">Importa</button>
        <input type="file" id="pz-file" accept="application/json,.json" hidden />
      </footer>`;
  document.body.appendChild(personalizza_panel);

  // ── Eventi ──
  personalizza_panel.addEventListener("input", personalizza_onInput);
  personalizza_panel.addEventListener("change", personalizza_onChange);
  personalizza_panel.addEventListener("click", personalizza_onClick);
}

function personalizza_costruisciPannelloParte3(ctx3) {
  // Se cambia il tema chiaro/scuro, aggiorna colori e pannello
  new MutationObserver(() => {
    personalizza_applica();
    personalizza_sincronizza();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

function personalizza_costruisciPannello() {
  const ctx3 = {};
  personalizza_costruisciPannelloParte1(ctx3);
  personalizza_costruisciPannelloParte2(ctx3);
  personalizza_costruisciPannelloParte3(ctx3);
}
