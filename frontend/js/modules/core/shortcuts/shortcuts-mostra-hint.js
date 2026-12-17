"use strict";

function shortcuts_mostraHint(html) {
  shortcuts_hint.innerHTML = html;
  shortcuts_hint.hidden = !html;
}

function shortcuts_finisciG() {
  clearTimeout(shortcuts_attesaG);
  shortcuts_attesaG = null;
  shortcuts_mostraHint("");
}

// spec: "n", "Shift A", "Canc", "[" …
function shortcuts_combacia(spec, e) {
  const m = spec.match(/^Shift (.)$/);
  if (m) return e.shiftKey && e.key.toLowerCase() === m[1].toLowerCase();
  if (shortcuts_NOMI[spec]) return shortcuts_NOMI[spec].includes(e.key);
  if (spec.length === 1) {
    if (/[a-z]/i.test(spec))
      return !e.shiftKey && e.key.toLowerCase() === spec.toLowerCase();
    return e.key === spec;
  }
  return false;
}

function shortcuts_tastoPagina(e) {
  const cfg = shortcuts_PAGINE[state.page];
  const tasti = [...(cfg?.tasti || [])];
  if (cfg?.lista) tasti.push(...shortcuts_LISTA_COMUNE);
  for (const t of tasti) {
    if (!t.run) continue;
    if (!t.key.split(" / ").some((spec) => shortcuts_combacia(spec, e)))
      continue;
    // Invio/Spazio su pulsanti, link e campi mantengono il loro uso nativo
    if (
      shortcuts_isInteractive(e.target) &&
      (e.key === "Enter" || e.key === " ")
    )
      continue;
    if (t.run(e) !== false) {
      e.preventDefault();
      return true;
    }
  }
  return false;
}

function shortcuts_tastoLista(e) {
  if (!shortcuts_PAGINE[state.page]?.lista) return false;
  if (e.key === "Home") return shortcuts_focusRiga(0, 0);
  if (e.key === "End") return shortcuts_focusRiga(0, -1);
  return false;
}

function shortcuts_nelModal(e) {
  const m = shortcuts_openModalEl();
  if (!m) return false;
  const mod = e.ctrlKey || e.metaKey;
  // Salva / Conferma
  if ((mod && e.key === "Enter") || (mod && e.key.toLowerCase() === "s")) {
    e.preventDefault();
    const bottoni = shortcuts_$$("button", m).filter(shortcuts_visible);
    const conferma =
      bottoni.find(
        (b) =>
          /(^|[^a-z])(save|esegui|crea|conferma|applica|aggiungi|elimina)[A-Za-z]*\(/i.test(
            b.getAttribute("onclick") || "",
          ) && !/closeModal/.test(b.getAttribute("onclick") || ""),
      ) || bottoni.find((b) => b.classList.contains("btn-primary"));
    conferma?.click();
    return true;
  }
  // Schede: Alt+1 / Alt+2
  if (e.altKey && /^Digit[1-9]$/.test(e.code)) {
    const schede = shortcuts_$$(
      ".modal-tabs button, [onclick*='switchAddAdpTab'], [onclick*='setApplicaModalita']",
      m,
    ).filter(shortcuts_visible);
    const s = schede[Number(e.code.slice(5)) - 1];
    if (s) {
      e.preventDefault();
      s.click();
      return true;
    }
  }
  return false;
}

function shortcuts_costruisciGuida() {
  const cfg = shortcuts_PAGINE[state.page];
  const corrente = cfg
    ? `<section class="kb-sec kb-cur"><h3>Questa pagina · ${cfg.titolo}</h3><table>${shortcuts_righeHtml(
        [...cfg.tasti, ...(cfg.lista ? shortcuts_LISTA_COMUNE : [])],
      )}</table></section>`
    : "";
  const nav = `<section class="kb-sec"><h3>Vai a… (premi <kbd>g</kbd> e poi la lettera)</h3><div class="kb-nav">${shortcuts_NAV
    .map((n) => `<span><kbd>g</kbd> <kbd>${n[0]}</kbd> ${n[2]}</span>`)
    .join("")}</div></section>`;
  const altre = Object.entries(shortcuts_PAGINE)
    .filter(([k]) => k !== state.page)
    .map(
      ([, p]) =>
        `<details><summary>${p.titolo}</summary><table>${shortcuts_righeHtml([
          ...p.tasti,
          ...(p.lista ? shortcuts_LISTA_COMUNE : []),
        ])}</table></details>`,
    )
    .join("");
  return `<div class="kb-guida" role="dialog" aria-label="Guida tasti da tastiera">
      <div class="kb-head"><h2>⌨️ Tasti da tastiera</h2>${window.GF_PERSONALIZZA?.testoHtml?.() || ""}<button type="button" class="kb-x" aria-label="Chiudi">Esc</button></div>
      <div class="kb-body">
        ${corrente}
        <section class="kb-sec"><h3>Ovunque</h3><table>${shortcuts_righeHtml(shortcuts_GLOBALI)}</table></section>
        ${
          shortcuts_ASPETTO.pannello.length
            ? `<section class="kb-sec"><h3>🎨 Aspetto e colori</h3><table>${shortcuts_righeHtml(shortcuts_ASPETTO.ovunque)}</table>
               <h4 class="kb-sub">Con il pannello «Personalizza aspetto» aperto</h4><table>${shortcuts_righeHtml(shortcuts_ASPETTO.pannello)}</table></section>`
            : ""
        }
        ${nav}
        <section class="kb-sec"><h3>Nelle finestre (modal)</h3><table>${shortcuts_righeHtml(shortcuts_MODAL)}</table></section>
        <section class="kb-sec"><h3>Tutte le altre pagine</h3>${altre}</section>
        <p class="kb-note">I tasti con lettera funzionano solo quando non stai scrivendo in un campo.
        Le eliminazioni chiedono sempre conferma.</p>
      </div></div>`;
}

function shortcuts_apriGuida() {
  if (!shortcuts_overlay) {
    shortcuts_overlay = document.createElement("div");
    shortcuts_overlay.id = "kb-guida-overlay";
    shortcuts_overlay.className = "kb-overlay";
    shortcuts_overlay.addEventListener(
      "mousedown",
      (e) => e.target === shortcuts_overlay && shortcuts_chiudiGuida(),
    );
    document.body.appendChild(shortcuts_overlay);
  }
  shortcuts_overlay.innerHTML = shortcuts_costruisciGuida();
  shortcuts_overlay.querySelector(".kb-x").onclick = shortcuts_chiudiGuida;
  shortcuts_overlay.hidden = false;
  shortcuts_overlay.querySelector(".kb-body").focus?.();
}

function shortcuts_chiudiGuida() {
  if (shortcuts_overlay) shortcuts_overlay.hidden = true;
}
