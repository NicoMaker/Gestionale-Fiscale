function saveAdpStato() {
  const id = parseInt(getVal("adp-id"));
  const isCont = getVal("adp-is-contabilita") === "1";
  const isRate = getVal("adp-has-rate") === "1";
  const isCbx = getVal("adp-is-checkbox") === "1";
  const isText = getVal("adp-is-text-only") === "1";
  const isSemplice = !isCont && !isRate && !isCbx && !isText;

  const data = {
    id,
    stato: getVal("adp-stato"),
    data_scadenza: daItalianaAISO(getVal("adp-scadenza")) || null,
    data_completamento: null,
    note: getVal("adp-note") || null,
    cont_completata: 0,
  };

  if (isText) {
    data.stato = "text_only";
    data.importo = null;
    data.importo_saldo = null;
    data.importo_acconto1 = null;
    data.importo_acconto2 = null;
    data.importo_iva = null;
    data.importo_contabilita = null;
  } else if (isCbx) {
    // nessun importo
  } else if (isCont) {
    data.importo_iva = parseItalianoFloat(getVal("adp-imp-iva"));
    data.importo_contabilita = parseItalianoFloat(getVal("adp-imp-cont"));
    data.cont_completata = document.getElementById("adp-cont-completata")
      ?.checked
      ? 1
      : 0;
    data.iva_completata = document.getElementById("adp-iva-flag")?.checked
      ? 1
      : 0;
    if (data.stato === "completato")
      data.data_completamento =
        daItalianaAISO(getVal("adp-data")) || daItalianaAISO(oggiItaliano());
  } else if (isRate) {
    data.importo_saldo = parseItalianoFloat(getVal("adp-imp-saldo"));
    data.importo_acconto1 = parseItalianoFloat(getVal("adp-imp-acc1"));
    data.importo_acconto2 = parseItalianoFloat(getVal("adp-imp-acc2"));
    data.cont_completata = document.getElementById("adp-rate-cont-completata")
      ?.checked
      ? 1
      : 0;
    if (data.stato === "completato")
      data.data_completamento =
        daItalianaAISO(getVal("adp-data")) || daItalianaAISO(oggiItaliano());
  } else if (isSemplice) {
    data.importo = null;
    if (data.stato === "completato")
      data.data_completamento =
        daItalianaAISO(getVal("adp-data")) || daItalianaAISO(oggiItaliano());
    else data.data_completamento = null;
  }

  socket.emit("update:adempimento_stato", data);
}

function deleteAdpCliente() {
  if (!confirm("Rimuovere questo adempimento dallo scadenzario?")) return;
  const id = parseInt(getVal("adp-id"));
  socket.emit("delete:adempimento_cliente", { id });
}

// Esposizioni globali
window.openNuovoAdpDef = openNuovoAdpDef;

window.editAdpDef = editAdpDef;

window.deleteAdpDef = deleteAdpDef;

window.saveAdpDef = saveAdpDef;

window.onAdpTipoChange = onAdpTipoChange;

window.applyAdempimentiFiltriSearch = applyAdempimentiFiltriSearch;

window.resetAdempimentiFiltri = resetAdempimentiFiltri;
