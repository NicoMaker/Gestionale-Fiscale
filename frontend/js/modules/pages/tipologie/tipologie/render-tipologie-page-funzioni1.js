function renderTipologiePageFunzioni1(ctx17) {
  ctx17.step = function step(num, label, color) {
    const c = color || "var(--accent)";
    return `
      <div class="tp-step">
        <div class="tp-num" style="background:${c}18;border-color:${c}44;color:${c}">${num}</div>
        <div class="tp-val">${label}</div>
      </div>`;
  };

  ctx17.arrow = function arrow() {
    return `<span class="tp-arr">›</span>`;
  };

  ctx17.buildPercorsoRows = function buildPercorsoRows(p, tipCodice, tipColor) {
    let html = "";

    // Scelta della periodicità:
    // 1. Se è forfettario → Solo Annuale
    // 2. Se hasPer è true  → Mensile + Trimestrale
    // 3. Altrimenti        → Nessuna (es. Privato/Socio)
    let perRows = [null];
    if (p.isForfettario) {
      perRows = ctx17.PERIODICITA_ANNUALE;
    } else if (p.hasPer) {
      perRows = ctx17.PERIODICITA_IVA;
    }

    perRows.forEach((per) => {
      const parts = [];

      // Col 1: Tipologia
      parts.push(ctx17.step(1, tipCodice, tipColor));

      // Col 2: Sottocategoria (se esiste)
      if (p.col2Label) {
        parts.push(ctx17.arrow());
        parts.push(ctx17.step(2, p.col2Label, ctx17.col2Colors[p.col2Label]));
      }

      // Col 3: Regime (se esiste)
      if (p.col3Label) {
        parts.push(ctx17.arrow());
        parts.push(ctx17.step(3, p.col3Label, ctx17.col3Colors[p.col3Label]));
      }

      // Col 4: Periodicità (se applicabile)
      if (per) {
        parts.push(ctx17.arrow());
        parts.push(`
          <div class="tp-step">
            <div class="tp-num" style="background:${per.color}18;border-color:${per.color}44;color:${per.color}">4</div>
            <span class="tp-per" style="color:${per.color};border-color:${per.color}44;background:${per.color}11">${per.label}</span>
          </div>`);
      }

      // Codice univoco finale
      parts.push(
        `<span class="tp-codice" style="background:${tipColor}12;color:${tipColor};border:1px solid ${tipColor}30">${p.codice}</span>`,
      );

      html += `<div class="tp-row">${parts.join("")}</div>`;
    });

    return html;
  };
}

async function renderTipologiePageParte1(ctx17) {
  // ─── CARICAMENTO DATI ─────────────────────────────────────────
  const res = await fetch("json/tipologie-data.json");
  const DATA = await res.json();

  ({
    percorsi: ctx17.PERCORSI,
    periodicitaIva: ctx17.PERIODICITA_IVA,
    periodicitaAnnuale: ctx17.PERIODICITA_ANNUALE,
    tipologie: ctx17.tipologie,
    col2Colors: ctx17.col2Colors,
    col3Colors: ctx17.col3Colors,
    sepColors: ctx17.sepColors,
  } = DATA);

  // ─── HELPER RENDERING ─────────────────────────────────────────

  // ─── COSTRUZIONE LAYOUT ───────────────────────────────────────
  ctx17.html = `
    <div class="infobox" style="margin-bottom:20px">
      🗂️ <strong>Albero di Classificazione:</strong> I numeri indicano le colonne reali del database.
      <span style="margin-left:10px; opacity:0.7">1: Tipo | 2: Sottocategoria | 3: Regime | 4: Periodicità</span>
    </div>
    <div class="tp-grid">`;
}
