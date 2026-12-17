/**
 * Formatta automaticamente l'input di una data mentre l'utente digita
 * @param {string} input - L'input dell'utente
 * @returns {string} - L'input formattato
 */
function formattaInputData(input) {
  // Rimuovi tutti i caratteri non numerici
  let numeri = input.replace(/\D/g, "");

  // Limita a 8 caratteri (ggmmaaaa)
  if (numeri.length > 8) {
    numeri = numeri.substring(0, 8);
  }

  // Aggiungi le barre
  if (numeri.length >= 5) {
    return `${numeri.substring(0, 2)}/${numeri.substring(2, 4)}/${numeri.substring(4, 8)}`;
  } else if (numeri.length >= 3) {
    return `${numeri.substring(0, 2)}/${numeri.substring(2, 4)}`;
  } else {
    return numeri;
  }
}

/**
 * Valida una data in formato italiano
 * @param {string} dataItaliana - La data in formato gg/mm/aaaa
 * @returns {boolean} - True se la data è valida
 */
function validaDataItaliana(dataItaliana) {
  if (!dataItaliana) return false;

  const parti = dataItaliana.split("/");
  if (parti.length !== 3) return false;

  const giorno = parseInt(parti[0], 10);
  const mese = parseInt(parti[1], 10);
  const anno = parseInt(parti[2], 10);

  // Controlli base
  if (isNaN(giorno) || isNaN(mese) || isNaN(anno)) return false;
  if (giorno < 1 || giorno > 31) return false;
  if (mese < 1 || mese > 12) return false;
  if (anno < 1900 || anno > 2100) return false;

  // Creiamo l'oggetto Date per validare la data
  const dataObj = new Date(anno, mese - 1, giorno);

  // Verifichiamo che la data sia valida (es. 31/02 non è valido)
  return (
    dataObj.getDate() === giorno &&
    dataObj.getMonth() === mese - 1 &&
    dataObj.getFullYear() === anno
  );
}

/**
 * Gestisce l'input di un campo data formattandolo automaticamente
 * @param {HTMLInputElement} inputElement - L'elemento input
 */
function gestisciInputData(inputElement) {
  inputElement.addEventListener("input", function (e) {
    const cursorPos = e.target.selectionStart;
    const valoreOriginale = e.target.value;
    const valoreFormattato = formattaInputData(valoreOriginale);

    if (valoreOriginale !== valoreFormattato) {
      e.target.value = valoreFormattato;

      // Riposiziona il cursore
      let nuovoCursorPos = cursorPos;
      if (valoreFormattato.length > valoreOriginale.length) {
        nuovoCursorPos++;
      }
      e.target.setSelectionRange(nuovoCursorPos, nuovoCursorPos);
    }
  });

  // Aggiungi validazione al blur (perdita focus)
  inputElement.addEventListener("blur", function (e) {
    const valore = e.target.value.trim();
    if (valore && !validaDataItaliana(valore)) {
      e.target.style.borderColor = "var(--red)";
      e.target.style.backgroundColor =
        "color-mix(in srgb, var(--red) 3%, transparent)";
      showNotif(
        "Data non valida. Inserire una data nel formato gg/mm/aaaa",
        "error",
      );
    } else {
      e.target.style.borderColor = "";
      e.target.style.backgroundColor = "";
    }
  });
}
