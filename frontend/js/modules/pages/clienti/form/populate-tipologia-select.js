// ═══════════════════════════════════════════════════════════════
// CLIENTI-FORM.JS — 4 colonne classificazione, salvataggio, copia config
// Dipende da: clienti-filtri.js, clienti-dettaglio.js
// ═══════════════════════════════════════════════════════════════
// ─── TIPOLOGIA SELECT ─────────────────────────────────────────
function populateTipologiaSelect(selectedId) {
  const sel = document.getElementById("c-tipologia");
  if (!sel) return;
  const cfg = _cfg();
  sel.innerHTML = (state.tipologie || [])
    .map((t) => {
      const meta = (cfg.tipologie || {})[t.codice] || {};
      return `<option value="${t.id}" ${String(t.id) === String(selectedId) ? "selected" : ""}>${meta.icon || "📋"} ${t.codice} — ${meta.desc || t.nome}</option>`;
    })
    .join("");
  _aggiornaTipologiaSelectStyle();
}

function _aggiornaTipologiaSelectStyle() {
  const sel = document.getElementById("c-tipologia");
  if (!sel || !sel.value) return;
  const tipCodice = _getTipologiaCodice();
  const cfg = _cfg();
  const color = (cfg.tipologie || {})[tipCodice]?.color || "var(--accent)";
  sel.style.borderColor = color;
  sel.style.boxShadow = `0 0 0 1px ${color}44`;
}

// ─── 4 COLONNE ────────────────────────────────────────────────
function aggiornaColonneCliente() {
  const tipCodice = _getTipologiaCodice();
  const col2Wrap = document.getElementById("wrap-col2");
  const col2Sel = document.getElementById("c-col2");

  // Generate col2 options dynamically from JSON instead of hardcoded
  const col2Opts = _getCol2OptionsFromJson(tipCodice);
  _aggiornaTipologiaSelectStyle();
  if (!col2Opts || col2Opts.length === 0) {
    col2Wrap.style.display = "none";
    col2Sel.value = "";
    _aggiornaCol3(tipCodice, "");
  } else {
    col2Wrap.style.display = "";
    const col2Current = col2Sel.value;
    col2Sel.innerHTML =
      `<option value="">— Seleziona —</option>` +
      col2Opts
        .map(
          (o) =>
            `<option value="${o.value}" ${col2Current === o.value ? "selected" : ""}>${o.label}</option>`,
        )
        .join("");
    if (!col2Current) col2Sel.value = "";
    _aggiornaCol3(tipCodice, col2Sel.value);
  }

  // Always check if we should show periodicity based on tipologia and paths
  _checkAndShowPeriodicita(tipCodice);
  aggiornaRiepilogoClassificazione();
}

// Helper function to check and show periodicity field
function _checkAndShowPeriodicita(tipCodice) {
  const cfg = _cfg();
  const percorsi = cfg.percorsi?.[tipCodice] || [];
  const col2Val = document.getElementById("c-col2")?.value || "";

  // Check if any path for this tipologia has periodicity
  const hasPeriodicita = percorsi.some((p) => p.hasPer || p.isForfettario);

  const col4Wrap = document.getElementById("wrap-col4");
  // Hide periodicity for privato and socio
  if (col2Val === "privato" || col2Val === "socio") {
    col4Wrap.style.display = "none";
    const col4Sel = document.getElementById("c-col4");
    if (col4Sel) col4Sel.value = "";
  } else if (hasPeriodicita) {
    // Show periodicity field
    col4Wrap.style.display = "";
    // Initialize with empty options if not already populated
    const col4Sel = document.getElementById("c-col4");
    if (col4Sel && !col4Sel.innerHTML.includes("option")) {
      const ivaPer = cfg.periodicitaIva || [];
      const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);

      col4Sel.innerHTML =
        `<option value="">— Seleziona —</option>` +
        ivaPer
          .map((p) => `<option value="${p.value}">${p.label}</option>`)
          .join("") +
        annPer
          .map((p) => `<option value="${p.value}">${p.label}</option>`)
          .join("");
    }
  } else {
    // Hide periodicity field
    _nascondiCol4();
  }
}

// Helper function to generate col2 options from JSON
function _getCol2OptionsFromJson(tipCodice) {
  const cfg = _cfg();
  const percorsi = cfg.percorsi?.[tipCodice] || [];
  const options = [];

  percorsi.forEach((p) => {
    if (p.col2Label) {
      const value =
        p.col2Label === "Ditta Individuale"
          ? "ditta"
          : p.col2Label.toLowerCase();

      // Check if this option already exists
      const existing = options.find((opt) => opt.value === value);
      if (!existing) {
        options.push({
          value,
          label: p.col2Label,
        });
      }
    }
  });

  return options;
}
