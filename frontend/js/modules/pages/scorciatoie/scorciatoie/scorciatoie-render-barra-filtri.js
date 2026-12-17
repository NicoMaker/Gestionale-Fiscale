"use strict";

// ── Barra filtri ────────────────────────────────────────────
function scorciatoie_renderBarraFiltri() {
  const tutteLeCategorie = scorciatoie_CATEGORIE_FISSE.concat(
    Object.keys(scorciatoie_ICONE).map((k) => ({
      id: k,
      label: `${scorciatoie_ICONE[k]} ${k.replace(/_/g, " ")}`,
      icona: scorciatoie_ICONE[k],
      dinamica: true,
    })),
  );

  const chips = tutteLeCategorie
    .map((c) => {
      const attiva = scorciatoie_FILTRI.categorie.has(c.id);
      return `<button class="sc-chip ${attiva ? "sc-chip-on" : ""}"
                        data-cat="${c.id}"
                        onclick="window.scToggleCategoria('${c.id}')">${c.label}</button>`;
    })
    .join("");

  return `
      <div class="sc-filtri no-print">
        <div class="sc-filtri-row">
          <div class="sc-search-wrap">
            <input type="text"
                   id="sc-search-input"
                   class="sc-search-input"
                   placeholder="Cerca testo o descrizione…"
                   value="${scorciatoie_FILTRI.ricerca.replace(/"/g, "&quot;")}"
                   oninput="window.scSetRicerca(this.value)" />
            ${
              scorciatoie_FILTRI.ricerca
                ? `<button class="sc-search-clear" onclick="window.scClearRicerca()" title="Pulisci">✕</button>`
                : ""
            }
          </div>
          <button class="sc-chip sc-chip-reset ${scorciatoie_FILTRI.categorie.size > 0 || scorciatoie_FILTRI.ricerca ? "sc-chip-reset-on" : ""}"
                  onclick="window.scResetFiltri()"
                  title="Azzera tutti i filtri">
            ↺ Reset
          </button>
        </div>
        <div class="sc-filtri-cats">
          <span class="sc-filtri-lbl">Categorie:</span>
          ${chips}
        </div>
        <div class="sc-filtri-info" id="sc-filtri-info"></div>
      </div>
    `;
}

// ── Render principale ───────────────────────────────────────
function scorciatoie_renderContenuto() {
  const { errore, sezioni } = scorciatoie_buildSezioni();
  if (errore) {
    return `<div class="empty"><p>Registro scorciatoie non caricato.</p></div>`;
  }

  const visibili = sezioni.filter(scorciatoie_sezioneVisibile);
  const totale = sezioni.length;

  const htmlSezioni = visibili
    .map((s) =>
      scorciatoie_sezione(
        s.icona,
        s.titolo,
        scorciatoie_tabella(s.tasti),
        "",
        s.id,
      ),
    )
    .join("");

  const infoTesto =
    scorciatoie_FILTRI.ricerca || scorciatoie_FILTRI.categorie.size
      ? `Mostrate <strong>${visibili.length}</strong> di ${totale} sezioni`
      : `Mostrate <strong>${totale}</strong> sezioni`;

  setTimeout(() => {
    const el = document.getElementById("sc-filtri-info");
    if (el) el.innerHTML = infoTesto;
  }, 0);

  const contenuto = visibili.length
    ? `<div class="sc-grid">${htmlSezioni}</div>`
    : `<div class="empty sc-empty-filtri">
           <p>😕 Nessun risultato con i filtri attuali.</p>
           <button class="btn btn-secondary btn-sm" onclick="window.scResetFiltri()">↺ Azzera filtri</button>
         </div>`;

  return contenuto;
}

// Aggiorna solo il blocco contenuto (mantiene il focus sull'input)
function scorciatoie_aggiornaSoloContenuto() {
  const wrap = document.getElementById("sc-contenuto-wrap");
  if (!wrap) return;

  const input = document.getElementById("sc-search-input");
  const selStart = input ? input.selectionStart : null;
  const selEnd = input ? input.selectionEnd : null;
  const hasFocus = input && document.activeElement === input;

  wrap.innerHTML =
    scorciatoie_renderBarraFiltri() +
    `<div id="sc-sezioni">${scorciatoie_renderContenuto()}</div>`;

  const nuovoInput = document.getElementById("sc-search-input");
  if (nuovoInput && hasFocus) {
    nuovoInput.focus();
    if (selStart !== null && selEnd !== null) {
      try {
        nuovoInput.setSelectionRange(selStart, selEnd);
      } catch (e) {
        /* noop */
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// SCORCIATOIE.JS — Pagina "Scorciatoie": elenco stampabile di TUTTI i
// tasti da tastiera di TUTTE le pagine. Legge lo stesso registro di
// shortcuts.js (window.GF_SHORTCUTS), quindi resta sempre allineata.
// Con FILTRI per categoria + RICERCA testuale.
// ═══════════════════════════════════════════════════════════════

const scorciatoie_ICONE = {
  dashboard: "📊",
  clienti: "👥",
  scadenzario: "📅",
  scadenzario_globale: "🌐",
  sintesi: "🗓️",
  adempimenti: "📋",
  tipologie: "🏷️",
  appunti: "📆",
  pagina_bianca: "📝",
  cestino: "🗑️",
  scorciatoie: "⌨️",
};

// ── Stato dei filtri (persistente in sessione) ──────────────
const scorciatoie_FILTRI = {
  ricerca: "",
  categorie: new Set(), // vuoto = tutte
};
