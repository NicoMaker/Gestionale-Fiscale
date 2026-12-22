function creaDatePickerFunzioni2(ctx2) {
  ctx2.getNomeMese = function getNomeMese(monthIndex) {
    const mesi = [
      "Gennaio",
      "Febbraio",
      "Marzo",
      "Aprile",
      "Maggio",
      "Giugno",
      "Luglio",
      "Agosto",
      "Settembre",
      "Ottobre",
      "Novembre",
      "Dicembre",
    ];
    return mesi[monthIndex];
  };

  ctx2.hidePicker = function hidePicker() {
    if (!ctx2.isVisible) return;
    ctx2.pickerContainer.style.display = "none";
    if (ctx2.pickerContainer.parentNode) {
      document.body.removeChild(ctx2.pickerContainer);
    }
    ctx2.isVisible = false;
  };

  ctx2.showPicker = function showPicker() {
    if (ctx2.isVisible) return;

    // Posiziona il picker con logica anti-sovrapposizione
    const rect = ctx2.inputElement.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Calcola la posizione ideale
    let top = rect.bottom + 4;
    let left = rect.left;

    // Controlla se il picker esce dal basso dello schermo
    const pickerHeight = 320; // altezza stimata del picker
    if (top + pickerHeight > viewportHeight) {
      // Posiziona sopra l'input
      top = rect.top - pickerHeight - 4;
    }

    // Controlla se il picker esce dal lato destro dello schermo
    const pickerWidth = 280; // larghezza del picker
    if (left + pickerWidth > viewportWidth) {
      // Allinea a destra
      left = viewportWidth - pickerWidth - 20;
    }

    // Assicurati che non esca dal lato sinistro
    if (left < 10) {
      left = 10;
    }

    ctx2.pickerContainer.style.top = `${top}px`;
    ctx2.pickerContainer.style.left = `${left}px`;

    document.body.appendChild(ctx2.pickerContainer);
    ctx2.pickerContainer.style.display = "block";
    ctx2.isVisible = true;

    // Imposta la data corrente dal valore dell'input
    const inputValue = ctx2.inputElement.value;
    if (inputValue && validaDataItaliana(inputValue)) {
      const parts = inputValue.split("/");
      ctx2.currentDate = new Date(
        parseInt(parts[2]),
        parseInt(parts[1]) - 1,
        parseInt(parts[0]),
      );
      ctx2.selectedDate = new Date(ctx2.currentDate);
    } else {
      ctx2.currentDate = new Date();
      ctx2.selectedDate = null;
    }

    ctx2.renderCalendar();
  };
}
