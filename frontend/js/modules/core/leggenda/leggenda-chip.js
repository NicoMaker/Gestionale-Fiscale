"use strict";

// ── Leggenda ──
const leggenda_chip = (cssVar, testo) =>
  `<span class="gf-chip" style="--c:var(${cssVar})">${leggenda_esc(testo)}</span>`;

function leggenda_htmlLeggenda() {
  const riga = (campione, titolo, desc) =>
    `<tr><td class="gf-sample">${campione}</td><td><b>${titolo}</b><br><span class="gf-muted">${desc}</span></td></tr>`;
  const righe = [
    riga(
      '<span class="badge b-completato">Completato</span>',
      "🟢 Verde",
      "Fatto: l'adempimento è completato (o tutte le parti sono completate).",
    ),
    riga(
      '<span class="badge b-da_fare">Da fare</span>',
      "🔴 Rosso",
      "Da fare: non ancora iniziato, oppure manca tutto.",
    ),
    riga(
      leggenda_chip("--blue", "Parziale"),
      "🔵 Blu",
      "Parziale: una parte è fatta (es. IVA fatta ma contabilità no, o qualche rata).",
    ),
    riga(
      '<span class="badge b-in_corso">In corso</span>',
      "🟡 Giallo",
      "In corso di lavorazione. Il giallo è usato anche per gli avvisi.",
    ),
    riga(
      '<span class="gf-scaduto">⚠️ SCADUTO</span>',
      "🟠 Arancio",
      "Scaduto: la data di scadenza è passata e l'adempimento non è completato.",
    ),
    riga(
      leggenda_chip("--purple", "📝 Solo testo"),
      "🟣 Viola",
      "Voce di solo testo: una nota, senza stato da completare.",
    ),
    riga(
      '<span class="badge b-n_a">N/A</span>',
      "⚪ Grigio",
      "Non applicabile: non dovuto per questo cliente.",
    ),
  ].join("");

  let tip = "";
  if (typeof TIPOLOGIE_INFO !== "undefined") {
    tip = Object.entries(TIPOLOGIE_INFO)
      .map(
        ([cod, t]) =>
          `<span class="gf-tip"><i style="background:${leggenda_esc(t.color)}"></i><b>${leggenda_esc(cod)}</b> ${leggenda_esc(t.desc)}</span>`,
      )
      .join("");
  }

  return `
      <p class="gf-lead">I colori di <b>stato</b> hanno sempre lo stesso significato e
        <b>non cambiano con il tema</b>: così verde, blu e rosso non si confondono mai.</p>
      <table class="gf-leg">${righe}</table>
      <h3>Come cambia la pillola di un adempimento</h3>
      <ul class="gf-reg">
        <li><b>Spunta</b> (sì/no): ${leggenda_chip("--red", "rosso")} → ${leggenda_chip("--green", "verde")} quando la spunti.</li>
        <li><b>Contabilità / IVA</b>: ${leggenda_chip("--red", "rosso")} nessuna parte · ${leggenda_chip("--blue", "blu")} una sola parte · ${leggenda_chip("--green", "verde")} entrambe.</li>
        <li><b>Rate</b> (saldo, acconti): ${leggenda_chip("--red", "rosso")} niente · ${leggenda_chip("--blue", "blu")} qualcosa fatto · ${leggenda_chip("--green", "verde")} tutto fatto.</li>
        <li><b>Solo scadenza</b>: ${leggenda_chip("--red", "rosso")} da fare · ${leggenda_chip("--orange", "arancio")} scaduta · ${leggenda_chip("--green", "verde")} completata.</li>
      </ul>
      ${tip ? `<h3>Tipi di cliente</h3><div class="gf-tips">${tip}</div>` : ""}
      <p class="gf-act">
        <button type="button" class="gf-btn" data-az="stato">🎨 Cambia i colori di stato</button>
        <button type="button" class="gf-btn" data-az="home">🏠 Torna alla Home</button>
      </p>`;
}

// ── Paletta ──
function leggenda_htmlPaletta() {
  const P = window.GF_PERSONALIZZA;
  let eff = {};
  try {
    eff = P.effettivi();
  } catch (_) {}
  const s0 = leggenda_varHex("--s0");
  const card = ([chiave, v, nome, desc]) => {
    const hex = (v && leggenda_varHex(v)) || (chiave && eff[chiave]) || null;
    const bg = hex || "transparent";
    const r =
      hex && s0 && v !== "--bg" && v !== "--s0"
        ? leggenda_contrasto(hex, s0)
        : null;
    const rt = r
      ? `<span class="gf-cr ${r >= 4.5 ? "ok" : r >= 3 ? "mid" : "bad"}">${r.toFixed(1)}:1</span>`
      : "";
    const act = chiave
      ? "✏️ clic per modificare"
      : "clic per copiare il codice";
    return `<button type="button" class="gf-sw" data-k="${chiave || ""}" data-hex="${hex || ""}" title="${act}">
        <span class="gf-sw-c" style="background:${bg}"></span>
        <span class="gf-sw-t"><b>${leggenda_esc(nome)}</b><small>${leggenda_esc(desc)}</small></span>
        <code>${hex || "—"}</code>${rt}
      </button>`;
  };
  const modo = P && P.modo && P.modo() === "dark" ? "scuro" : "chiaro";
  return `
      <p class="gf-lead">Tema <b>${modo}</b>. I numeri a destra sono la leggibilità sulle schede
        (<span class="gf-cr ok">4.5:1</span> ottimo). Clic su un colore con ✏️ per cambiarlo: si apre il
        pannello già sul suo codice.</p>
      <h3>Colori del tema</h3>
      <div class="gf-grid">${leggenda_TEMA.map(card).join("")}</div>
      <h3>Colori di stato <span class="gf-muted">(uguali in ogni tema)</span></h3>
      <div class="gf-grid">${leggenda_STATO.map(card).join("")}</div>
      <p class="gf-act">
        <button type="button" class="gf-btn" data-az="personalizza">🎨 Apri Personalizza</button>
        <button type="button" class="gf-btn" data-az="home">🏠 Torna alla Home</button>
      </p>`;
}

function leggenda_scegli(chiave, hex) {
  if (chiave) {
    leggenda_chiudi();
    return window.GF_PERSONALIZZA.apriColore(chiave);
  }
  if (hex && navigator.clipboard) {
    navigator.clipboard.writeText(hex).then(() => {
      if (typeof showNotif === "function")
        showNotif(`Codice ${hex} copiato`, "success");
    });
  }
}

function leggenda_mostra(t) {
  leggenda_tab = t === "paletta" ? "paletta" : "leggenda";
  leggenda_ov.querySelectorAll("[data-tab]").forEach((b) => {
    const on = b.dataset.tab === leggenda_tab;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", on);
  });
  const body = leggenda_$(".gf-body", leggenda_ov);
  body.innerHTML =
    leggenda_tab === "leggenda"
      ? leggenda_htmlLeggenda()
      : leggenda_htmlPaletta();
  body.scrollTop = 0;
}
