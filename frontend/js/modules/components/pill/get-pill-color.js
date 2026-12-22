// ═══════════════════════════════════════════════════════════════
// PILL.JS — Rendering delle pill adempimento (colore, testo, checkbox, periodo)
// ═══════════════════════════════════════════════════════════════

// ─── COLORE PILLOLA ───────────────────────────────────────────
function getPillColor(r, stato) {
  if (isTextOnly(r)) return "var(--purple)";
  const isCompletato = stato === "completato";
  const isNA = stato === "n_a";
  if (isCheckbox(r)) {
    if (isNA) return "var(--text3)";
    if (isCompletato) return "var(--green)";
    return "var(--red)";
  }
  if (isContabilita(r)) {
    const hasIva = parseInt(r.iva_completata) === 1;
    const contDone = parseInt(r.cont_completata) === 1;
    if (hasIva && contDone) return "var(--green)";
    if (hasIva || contDone) return "var(--blue)";
    return "var(--red)";
  }
  if (hasRate(r)) {
    const sNum =
      r.importo_saldo != null && r.importo_saldo !== ""
        ? parseFloat(r.importo_saldo)
        : null;
    const a1Num =
      r.importo_acconto1 != null && r.importo_acconto1 !== ""
        ? parseFloat(r.importo_acconto1)
        : null;
    const a2Num =
      r.importo_acconto2 != null && r.importo_acconto2 !== ""
        ? parseFloat(r.importo_acconto2)
        : null;
    const filled = [sNum, a1Num, a2Num].filter(
      (v) => v !== null && v !== 0,
    ).length;
    const contDone = parseInt(r.cont_completata) === 1;
    const hasAnyRate = filled >= 1;
    if (hasAnyRate && contDone) return "var(--green)";
    if (hasAnyRate || contDone) return "var(--blue)";
    return "var(--red)";
  }
  // Solo scadenza — usa isSoloScadenzaScaduto che legge OGGI globale
  if (isCompletato) return "var(--green)";
  if (isNA) return "var(--text3)";
  if (isSoloScadenzaScaduto(r)) return "var(--orange)";
  return "var(--red)";
}

// ─── BADGE SCADUTO / NON SCADUTO ────────────────────────────────
// Generalizzato per TUTTI i tipi di adempimento (solo scadenza, checkbox,
// contabilità, rate, testo libero): si basa unicamente su data_scadenza
// confrontata con OGGI (variabile globale aggiornata a mezzanotte, vedi oggi.js).
// Non viene mostrato solo se manca la data di scadenza oppure lo stato è "n_a".
function buildScadutoBadge(r) {
  if (!r || !r.data_scadenza) return "";
  const stato = r.stato || "da_fare";
  if (stato === "n_a") return "";
  const _dataScad = new Date(r.data_scadenza);
  if (isNaN(_dataScad.getTime())) return "";
  _dataScad.setHours(0, 0, 0, 0);
  if (_dataScad < OGGI) {
    return `<div class="pp-scaduto-badge" style="margin-top:4px;display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:0.05em;background:var(--orange);color:#fff">⚠️ SCADUTO</div>`;
  }
  return `<div class="pp-scaduto-badge" style="margin-top:4px;display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:0.05em;background:var(--green);color:#fff;opacity:0.85">✓ Non scaduto</div>`;
}

// ─── SOLO TESTO PILL ────────────────────────────────────────────
function renderTextOnlyPill(r) {
  const ps = getPeriodoShort(r);
  const pillColor = "var(--purple)";
  const scadutoBadge = buildScadutoBadge(r);
  return `<div class="periodo-pill text-only-pill" data-id="${r.id}"
    onclick="openAdpById(${r.id})"
    title="${escAttr(getPeriodoLabel(r))} — Click: modifica"
    style="border-color:${pillColor};min-width:145px;flex:1 1 145px;position:relative">
    <div class="pp-top">
      <span class="pp-tag" style="border-color:${pillColor};color:${pillColor}">📝 ${ps}</span>
    </div>
    <div class="pp-nome" style="color:${pillColor};font-weight:600">${r.adempimento_nome || ""}</div>
    ${scadutoBadge}
    ${r.note ? `<div class="pp-note" style="margin-top:4px">📝 ${r.note}</div>` : ""}
  </div>`;
}

// ─── CHECKBOX PILL ────────────────────────────────────────────
function renderCheckboxPill(r) {
  const stato = r.stato || "da_fare";
  const ps = getPeriodoShort(r);
  const isDone = stato === "completato";
  const isNA = stato === "n_a";
  const isDaFare = !isDone && !isNA;
  let color;
  if (isDone) color = "var(--green)";
  else if (isNA) color = "var(--text3)";
  else color = "var(--red)";
  const icon = isDone ? "✅" : isNA ? "➖" : "✗";
  const btnReset = `<button class="cbx-btn${isDaFare ? " cbx-active cbx-red" : ""}" onclick="setCbxStato(event,${r.id},'da_fare')" title="Segna da fare">☐</button>`;
  const btnNA = `<button class="cbx-btn${isNA ? " cbx-active cbx-gray" : ""}" onclick="setCbxStato(event,${r.id},'n_a')" title="Segna N/A">➖</button>`;
  const btnDone = `<button class="cbx-btn${isDone ? " cbx-active cbx-green" : ""}" onclick="setCbxStato(event,${r.id},'completato')" title="Segna completato">✅</button>`;
  const nomeHtml = r.adempimento_nome
    ? `<div class="pp-nome" style="color:${color};font-size:11px;line-height:1.3;margin-bottom:2px">${r.adempimento_nome}</div>`
    : "";
  const dateLine = r.data_scadenza
    ? `<div class="pp-dates"><span class="pp-date" title="Data scadenza">📅 ${formattaDataItaliana(r.data_scadenza)}</span></div>`
    : "";
  const scadutoBadge = buildScadutoBadge(r);
  return `<div class="periodo-pill checkbox-pill s-${stato}" data-id="${r.id}" onclick="openAdpById(${r.id})" oncontextmenu="toggleAdpCompletato(event,${r.id})" title="${escAttr(getPeriodoLabel(r))} — Click: modifica | Tasto DX: toggle completato" style="border-color:${color};min-width:120px;flex:0 1 120px;position:relative">
    <div class="pp-top" style="justify-content:space-between;gap:4px">
      <span class="pp-tag" style="border-color:${color};color:${color}">${ps}</span>
      <span style="font-size:18px;line-height:1">${icon}</span>
    </div>
    ${nomeHtml}
    ${dateLine}
    ${scadutoBadge}
    <div class="cbx-btn-row" onclick="event.stopPropagation()">${btnReset}${btnNA}${btnDone}</div>
    ${r.note ? `<div class="pp-note" title="${escAttr(r.note)}">📝 ${r.note}</div>` : ""}
  </div>`;
}
