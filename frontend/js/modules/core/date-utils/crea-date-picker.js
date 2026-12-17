// ─── DATE PICKER ─────────────────────────────────────────────────────
/**
 * Crea un date picker personalizzato per l'input italiano
 * @param {HTMLInputElement} inputElement - L'elemento input a cui associare il picker
 */
function creaDatePicker(inputElement) {
  const ctx2 = { inputElement: inputElement };
  creaDatePickerFunzioni1(ctx2);
  creaDatePickerFunzioni2(ctx2);
  creaDatePickerParte1(ctx2);
  creaDatePickerParte2(ctx2);
  creaDatePickerParte3(ctx2);
}

// Esporta le funzioni globalmente per l'uso in altri moduli
if (typeof window !== "undefined") {
  window.formattaDataItaliana = formattaDataItaliana;
  window.formattaDataOraItaliana = formattaDataOraItaliana;
  window.daItalianaAISO = daItalianaAISO;
  window.oggiItaliano = oggiItaliano;
  window.oraOggiItaliano = oraOggiItaliano;
  window.formattaInputData = formattaInputData;
  window.validaDataItaliana = validaDataItaliana;
  window.gestisciInputData = gestisciInputData;
  window.creaDatePicker = creaDatePicker;
}

// Export per module system (se usato)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    formattaDataItaliana,
    formattaDataOraItaliana,
    daItalianaAISO,
    oggiItaliano,
    oraOggiItaliano,
  };
}
