function renderTipologiePageParte2(ctx17) {
  Object.entries(ctx17.PERCORSI).forEach(([tipCodice, percorsi]) => {
    const tip = ctx17.tipologie[tipCodice];
    const tipColor = tip.color;

    // Conteggio totale righe generate
    const totalLines = percorsi.reduce((acc, p) => {
      if (p.isForfettario) return acc + 1;
      if (p.hasPer) return acc + 2;
      return acc + 1;
    }, 0);

    ctx17.html += `
      <div class="tp-card">
        <div class="tp-card-header" style="border-left:4px solid ${tipColor}">
          <div class="tp-badge" style="background:${tipColor}18;border:1px solid ${tipColor}44;color:${tipColor}">
            ${tip.icon} ${tipCodice}
          </div>
          <div>
            <div class="tp-card-title">${tip.desc}</div>
            <div class="tp-card-sub">${totalLines} percorsi configurati</div>
          </div>
        </div>
        <div class="tp-percorsi">`;

    percorsi.forEach((p) => {
      if (p.sepLabel) {
        const sc = ctx17.sepColors[p.sepLabel] || tipColor;
        ctx17.html += `<div class="tp-sep-label"><span style="color:${sc}">● ${p.sepLabel}</span></div>`;
      }
      ctx17.html += ctx17.buildPercorsoRows(p, tipCodice, tipColor);
    });

    ctx17.html += `</div></div>`;
  });

  ctx17.html += `</div>

  <style>
    .tp-grid { display:flex; flex-direction:column; gap:18px; }
    .tp-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); overflow:hidden; }
    .tp-card-header { display:flex; align-items:center; gap:14px; padding:14px 18px; background:var(--surface2); border-bottom:1px solid var(--border); }
    .tp-badge { display:inline-flex; align-items:center; gap:7px; padding:8px 14px; border-radius:var(--r-sm); font-size:14px; font-weight:800; font-family:var(--mono); white-space:nowrap; }
    .tp-card-title { font-size:15px; font-weight:700; }
    .tp-card-sub { font-size:11px; color:var(--text3); margin-top:2px; }
    .tp-percorsi { padding:12px 16px; display:flex; flex-direction:column; gap:6px; }
    .tp-sep-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; padding:10px 0 4px; border-bottom:1px solid var(--border); margin:6px 0 2px; opacity:0.8; }
    .tp-row { display:flex; align-items:center; flex-wrap:wrap; gap:4px; padding:8px 12px; background:var(--surface2); border:1px solid var(--border2); border-radius:8px; transition:all .15s ease; }
    .tp-row:hover { border-color:var(--accent); background:var(--surface3); transform:translateX(5px); }
    .tp-step { display:flex; align-items:center; gap:6px; }
    .tp-num { width:20px; height:20px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; border:1px solid; flex-shrink:0; font-family:var(--mono); }
    .tp-val { font-size:12px; font-weight:600; color:var(--text); white-space:nowrap; }
    .tp-arr { color:var(--text3); font-size:18px; line-height:1; margin:0 2px; opacity:0.5; }
    .tp-per { display:inline-flex; align-items:center; gap:4px; padding:2px 10px; border:1px solid; border-radius:20px; font-size:11px; font-weight:700; white-space:nowrap; }
    .tp-codice { font-family:var(--mono); font-size:10px; font-weight:700; padding:3px 8px; border-radius:4px; margin-left:auto; flex-shrink:0; letter-spacing:0.02em; }
  </style>`;

  document.getElementById("content").innerHTML = ctx17.html;
}

// ═══════════════════════════════════════════════════════════════
// TIPOLOGIE.JS — Logica pura, tutti i dati in tipologie-data.json
// ═══════════════════════════════════════════════════════════════

async function renderTipologiePage() {
  const ctx17 = {};
  renderTipologiePageFunzioni1(ctx17);
  await renderTipologiePageParte1(ctx17);
  renderTipologiePageParte2(ctx17);
}
