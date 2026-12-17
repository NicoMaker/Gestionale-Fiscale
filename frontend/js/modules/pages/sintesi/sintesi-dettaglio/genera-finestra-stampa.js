function _generaFinestraStampa() {
  const ctx14 = {};
  _generaFinestraStampaParte1(ctx14);
  _generaFinestraStampaParte2(ctx14);
  _generaFinestraStampaParte3(ctx14);
  _generaFinestraStampaParte4(ctx14);
}

// ═══════════════════════════════════════════════════════════════
// ESPOSIZIONE GLOBALE
// ═══════════════════════════════════════════════════════════════
window.renderSintesiPage = renderSintesiPage;

window.changeAnnoSintesi = changeAnnoSintesi;

window.loadSintesi = loadSintesi;

window.renderSintesiTabella = renderSintesiTabella;

window.onSintesiSearchInput = onSintesiSearchInput;

window.applySintesiFiltriLocali = applySintesiFiltriLocali;

window.resetSintesiFiltri = resetSintesiFiltri;

window.stampaSintesiCompleta = stampaSintesiCompleta;

window.onSintesiTipoUtenteChange = onSintesiTipoUtenteChange;
