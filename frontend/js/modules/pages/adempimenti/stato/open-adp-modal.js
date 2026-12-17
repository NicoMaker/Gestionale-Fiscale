// ═══════════════════════════════════════════════════════════════
// ADEMPIMENTI-STATO.JS — Modal stato adempimento, importi (cont/rate/checkbox),
//                         salvataggio, esposizioni globali
// Dipende da: adempimenti-lista.js
// ═══════════════════════════════════════════════════════════════
// ─── MODAL STATO ADEMPIMENTO ──────────────────────────────────
function openAdpModal(r) {
  setVal("adp-id", r.id);
  setTxt("adp-nome-label", `${r.adempimento_nome} — ${getPeriodoLabel(r)}`);
  setVal("adp-stato", r.stato || "da_fare");
  setVal("adp-scadenza", formattaDataItaliana(r.data_scadenza) || "");
  setVal("adp-data", formattaDataItaliana(r.data_completamento) || "");
  setVal("adp-note", r.note || "");
  setVal("adp-is-contabilita", r.is_contabilita || 0);
  setVal("adp-has-rate", r.has_rate || 0);
  setVal("adp-is-checkbox", r.is_checkbox || 0);
  setVal("adp-is-text-only", r.is_text_only || 0);
  setVal("adp-rate-labels-json", r.rate_labels || "");

  setTimeout(() => {
    const campoScadenza = document.getElementById("adp-scadenza");
    const campoCompletamento = document.getElementById("adp-data");
    if (campoScadenza) {
      gestisciInputData(campoScadenza);
      creaDatePicker(campoScadenza);
    }
    if (campoCompletamento) {
      gestisciInputData(campoCompletamento);
      creaDatePicker(campoCompletamento);
    }
  }, 100);

  const clienteInfo = document.getElementById("adp-cliente-info");
  if (clienteInfo) {
    clienteInfo.innerHTML = renderClienteInfoBox({
      nome: r.cliente_nome,
      tipologia_codice: r.cliente_tipologia_codice,
      sottotipologia_nome: r.cliente_sottotipologia_nome,
      codice_fiscale: r.cliente_cf,
      partita_iva: r.cliente_piva,
      periodicita: r.cliente_periodicita,
      col2_value: r.cliente_col2,
      col3_value: r.cliente_col3,
    });
  }

  const isCont = isContabilita(r);
  const isRate = hasRate(r);
  const isCbx = isCheckbox(r);
  const isText = isTextOnly(r);
  const isSemplice = !isCont && !isRate && !isCbx && !isText;

  const dataCompletamentoGroup = document.getElementById(
    "data-completamento-group",
  );
  const statoGroup = document.getElementById("stato-group");
  if (dataCompletamentoGroup)
    dataCompletamentoGroup.style.display = isCont || isRate ? "" : "none";
  if (statoGroup) statoGroup.style.display = isText ? "none" : "";

  const sectNormale = document.getElementById("sect-importo-normale");
  const sectCont = document.getElementById("sect-importo-cont");
  const sectRate = document.getElementById("sect-importo-rate");
  const sectCheckbox = document.getElementById("sect-importo-checkbox");
  const sectTextOnly = document.getElementById("sect-text-only");

  if (sectNormale) sectNormale.style.display = "none";
  if (sectCont) sectCont.style.display = "none";
  if (sectRate) sectRate.style.display = "none";
  if (sectCheckbox) sectCheckbox.style.display = "none";
  if (sectTextOnly) sectTextOnly.style.display = "none";

  if (isCbx) {
    if (sectCheckbox) sectCheckbox.style.display = "block";
    _aggiornaPulsantiCheckbox(r.stato || "da_fare");
  } else if (isCont) {
    if (sectCont) sectCont.style.display = "block";
    setVal("adp-imp-iva", formattaNumeroItaliano(r.importo_iva));
    setVal("adp-imp-cont", formattaNumeroItaliano(r.importo_contabilita));
    // FIX: ricalcola il colore in base al segno del valore appena caricato
    // (prima restava il colore inline dell'apertura precedente)
    coloraInputImporto(document.getElementById("adp-imp-iva"));
    coloraInputImporto(document.getElementById("adp-imp-cont"));
    const contCheck = document.getElementById("adp-cont-completata");
    if (contCheck) contCheck.checked = parseInt(r.cont_completata) === 1;
    const ivaFlagCheck = document.getElementById("adp-iva-flag");
    if (ivaFlagCheck) ivaFlagCheck.checked = parseInt(r.iva_completata) === 1;
    _aggiornaColoriContabilita(r);
  } else if (isRate) {
    if (sectRate) sectRate.style.display = "block";
    setVal("adp-imp-saldo", formattaNumeroItaliano(r.importo_saldo));
    setVal("adp-imp-acc1", formattaNumeroItaliano(r.importo_acconto1));
    setVal("adp-imp-acc2", formattaNumeroItaliano(r.importo_acconto2));
    ["adp-imp-saldo", "adp-imp-acc1", "adp-imp-acc2"].forEach((id) =>
      coloraInputImporto(document.getElementById(id)),
    );
    let lb = ["Saldo", "1° Acconto", "2° Acconto"];
    try {
      if (r.rate_labels) lb = JSON.parse(r.rate_labels);
    } catch (e) {}
    setTxt("rate-l0", `💰 ${lb[0]} (€)`);
    setTxt("rate-l1", `📥 ${lb[1]} (€)`);
    setTxt("rate-l2", `📥 ${lb[2]} (€)`);
    const rateContWrapper = document.getElementById(
      "rate-contabilita-checkbox-wrapper",
    );
    if (rateContWrapper) rateContWrapper.style.display = "";
    const rateContCheck = document.getElementById("adp-rate-cont-completata");
    if (rateContCheck)
      rateContCheck.checked = parseInt(r.cont_completata) === 1;
    _aggiornaColoriRateContabilita(r);
  } else if (isText) {
    if (sectTextOnly) sectTextOnly.style.display = "block";
  } else if (isSemplice) {
    if (sectNormale) sectNormale.style.display = "none";
  }
  openModal("modal-adempimento");
}

// ─── CHECKBOX PILL UI ─────────────────────────────────────────
function _aggiornaPulsantiCheckbox(stato) {
  const btnDaFare = document.getElementById("cbx-modal-dafare");
  const btnNA = document.getElementById("cbx-modal-na");
  const btnCompl = document.getElementById("cbx-modal-completato");
  if (!btnDaFare || !btnNA || !btnCompl) return;
  [btnDaFare, btnNA, btnCompl].forEach((b) => {
    b.classList.remove(
      "cbx-modal-active-red",
      "cbx-modal-active-gray",
      "cbx-modal-active-green",
    );
    b.style.opacity = "0.5";
    b.style.transform = "scale(1)";
  });
  if (stato === "da_fare") {
    btnDaFare.classList.add("cbx-modal-active-red");
    btnDaFare.style.opacity = "1";
    btnDaFare.style.transform = "scale(1.05)";
  } else if (stato === "n_a") {
    btnNA.classList.add("cbx-modal-active-gray");
    btnNA.style.opacity = "1";
    btnNA.style.transform = "scale(1.05)";
  } else if (stato === "completato") {
    btnCompl.classList.add("cbx-modal-active-green");
    btnCompl.style.opacity = "1";
    btnCompl.style.transform = "scale(1.05)";
  }
}
