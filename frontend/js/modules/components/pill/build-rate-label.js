// ─── HELPER: label con checkbox per rate ───────────────────────
function _buildRateLabel(r, pillColor) {
  let lb = ["Saldo", "1°Acc.", "2°Acc."];
  try {
    if (r.rate_labels) lb = JSON.parse(r.rate_labels);
  } catch (e) {}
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
  const icons = ["💰", "📥", "📥"];
  const filled = [sNum, a1Num, a2Num].filter(
    (v) => v !== null && v !== 0,
  ).length;
  const allDone = filled >= 3;
  const contDone = parseInt(r.cont_completata) === 1;
  const hasAnyRate = filled >= 1;
  let cRate, cCont;
  if (allDone && contDone) {
    cRate = cCont = "var(--green)";
  } else if (hasAnyRate || contDone) {
    cRate = cCont = "var(--blue)";
  } else {
    cRate = cCont = "var(--red)";
  }
  const rows = [
    { num: sNum, icon: icons[0], label: lb[0] },
    { num: a1Num, icon: icons[1], label: lb[1] },
    { num: a2Num, icon: icons[2], label: lb[2] },
  ]
    .map((item) => {
      const done = item.num !== null && item.num !== 0;
      const display = done
        ? `<span style="color:${item.num < 0 ? "var(--red)" : "var(--green)"}">${formattaNumeroItaliano(item.num)}&euro;</span>`
        : "&mdash;";
      return `<div class="pp-cont-row"><span class="pp-cont-check" style="color:${cRate}">${done ? "✓" : "✗"}</span><span class="pp-cont-lbl" style="color:${cRate}">${item.icon} ${item.label}</span><span class="pp-cont-val" style="color:${cRate}">${display}</span></div>`;
    })
    .join("");
  const contRow = `<div class="pp-cont-row"><span class="pp-cont-check" style="color:${cCont}">${contDone ? "✓" : "✗"}</span><span class="pp-cont-lbl" style="color:${cCont}">📊 PRIMA NOTA</span><span class="pp-cont-val" style="color:${cCont}">${contDone ? "fatto" : "—"}</span></div>`;
  return `<div class="pp-cont-labels">${rows}${contRow}</div>`;
}
