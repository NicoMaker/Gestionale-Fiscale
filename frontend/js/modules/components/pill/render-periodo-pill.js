// ─── PERIODO PILL ─────────────────────────────────────────────
function renderPeriodoPill(r) {
  if (isCheckbox(r)) return renderCheckboxPill(r);
  if (isTextOnly(r)) return renderTextOnlyPill(r);

  const stato = r.stato || "da_fare";
  const ps = getPeriodoShort(r);
  const pillColor = getPillColor(r, stato);
  let statoIcon, statoLabel;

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
    statoIcon = filled >= 3 ? "✅" : filled >= 1 ? "🔄" : "";
    statoLabel =
      filled >= 3
        ? "Tutte le rate"
        : filled >= 1
          ? `${filled}/3 rate`
          : "Nessuna rata";
  } else {
    statoIcon =
      stato === "da_fare"
        ? ""
        : stato === "in_corso"
          ? "🔄"
          : stato === "completato"
            ? "✅"
            : "➖";
    statoLabel =
      stato === "da_fare"
        ? "Da fare"
        : stato === "in_corso"
          ? "In corso"
          : stato === "completato"
            ? "Completato"
            : "N/A";
  }

  const impHtml = renderImportoCellCompact(r);
  const hasImp = impHtml !== `<span class="imp-empty">—</span>`;
  let importiInline = "";
  if (isContabilita(r)) importiInline = _buildContabilitaLabel(r, pillColor);
  else if (hasRate(r)) importiInline = _buildRateLabel(r, pillColor);

  // Badge SCADUTO / Non scaduto — generalizzato per TUTTI i tipi di adempimento
  // (solo scadenza, contabilità, rate): usa OGGI globale aggiornato a mezzanotte.
  const scadutoBadge = buildScadutoBadge(r);
  const _isSoloScad =
    !isContabilita(r) && !hasRate(r) && !isCheckbox(r) && !isTextOnly(r);

  // Per "solo scadenza": mostra solo la data di scadenza, mai quella di completamento
  let dateLine = "";
  if (_isSoloScad) {
    if (r.data_scadenza)
      dateLine = `<div class="pp-dates"><span class="pp-date" title="Data scadenza">📅 ${formattaDataItaliana(r.data_scadenza)}</span></div>`;
  } else if (r.data_scadenza || r.data_completamento) {
    dateLine = `<div class="pp-dates">`;
    if (r.data_scadenza)
      dateLine += `<span class="pp-date" title="Data scadenza">📅 ${formattaDataItaliana(r.data_scadenza)}</span>`;
    if (r.data_completamento)
      dateLine += `<span class="pp-date" style="color:var(--green)" title="Data completamento">✅ ${formattaDataItaliana(r.data_completamento)}</span>`;
    dateLine += `</div>`;
  }

  const tooltipText = `${getPeriodoLabel(r)} — ${statoLabel}${r.data_scadenza ? ` | Scad: ${formattaDataItaliana(r.data_scadenza)}` : ""}${r.data_completamento ? ` | Compl: ${formattaDataItaliana(r.data_completamento)}` : ""}\nClick sinistro: modifica | Click destro: toggle completato`;
  const tagColor =
    isContabilita(r) && parseInt(r.iva_completata) === 1
      ? "var(--green)"
      : pillColor;

  return `<div class="periodo-pill s-${stato}" data-id="${r.id}" onclick="openAdpById(${r.id})" oncontextmenu="toggleAdpCompletato(event,${r.id})" title="${escAttr(tooltipText)}" style="border-color:${pillColor};color:${pillColor};position:relative">
    <div class="pp-top">
      <span class="pp-tag" style="border-color:${tagColor};color:${tagColor}">${ps}</span>
      <span class="pp-stato-icon" title="${escAttr(statoLabel)}">${statoIcon}</span>
    </div>
    <div class="pp-nome" style="color:${pillColor}">${r.adempimento_nome || ""}</div>
    ${importiInline}
    ${dateLine}
    ${scadutoBadge}
    ${!importiInline && hasImp ? `<div class="pp-imp">${impHtml}</div>` : ""}
    ${r.note ? `<div class="pp-note" title="${escAttr(r.note)}">📝 ${r.note}</div>` : ""}
  </div>`;
}

// ─── HELPER: label con checkbox per contabilità ───────────────
function _buildContabilitaLabel(r, pillColor) {
  const ivaNum =
    r.importo_iva != null && r.importo_iva !== ""
      ? parseFloat(r.importo_iva)
      : null;
  const hasIva = parseInt(r.iva_completata) === 1;
  const contDone = parseInt(r.cont_completata) === 1;
  let cIva, cCont;
  if (hasIva && contDone) {
    cIva = cCont = "var(--green)";
  } else if (hasIva || contDone) {
    cIva = cCont = "var(--blue)";
  } else {
    cIva = cCont = "var(--red)";
  }
  const ivaVal =
    ivaNum !== null
      ? `<span style="color:${ivaNum < 0 ? "var(--red)" : "var(--green)"}">${formattaNumeroItaliano(ivaNum)}&euro;</span>`
      : "&mdash;";
  return `<div class="pp-cont-labels">
    <div class="pp-cont-row"><span class="pp-cont-check" style="color:${cIva}">${hasIva ? "✓" : "✗"}</span><span class="pp-cont-lbl" style="color:${cIva}">💰 IVA</span><span class="pp-cont-val" style="color:${cIva}">${ivaVal}</span></div>
    <div class="pp-cont-row"><span class="pp-cont-check" style="color:${cCont}">${contDone ? "✓" : "✗"}</span><span class="pp-cont-lbl" style="color:${cCont}">📊 PRIMA NOTA</span><span class="pp-cont-val" style="color:${cCont}">${contDone ? "fatto" : "—"}</span></div>
  </div>`;
}
