function openEditClienteModal(cliente, anno) {
  document.getElementById("modal-cliente-title").textContent =
    `Modifica Cliente — ${anno}`;
  document.getElementById("cliente-id").value = cliente.id;
  document.getElementById("cliente-edit-anno").value = anno;
  const annoInfo = document.getElementById("cliente-anno-info");
  if (annoInfo) {
    annoInfo.innerHTML = `<div class="infobox" style="margin-bottom:16px;background:var(--accent-d);border-color:var(--accent)">
      📅 Configurazione per <strong>${anno}</strong>. Le modifiche non influenzeranno gli anni precedenti.</div>`;
  }
  const fields = {
    "c-nome": cliente.nome,
    "c-cf": cliente.codice_fiscale,
    "c-piva": cliente.partita_iva,
    "c-email": cliente.email,
    "c-tel": cliente.telefono,
    "c-indirizzo": cliente.indirizzo,
    "c-note": cliente.note,
    "c-pec": cliente.pec,
    "c-sdi": cliente.sdi,
    "c-citta": cliente.citta,
    "c-cap": cliente.cap,
    "c-prov": cliente.provincia,
    "c-referente": cliente.referente,
    "c-iban": cliente.iban,
  };
  Object.entries(fields).forEach(([elId, val]) => {
    const el = document.getElementById(elId);
    if (el) el.value = val || "";
  });
  populateTipologiaSelect(cliente.id_tipologia);
  const col2Val = cliente.col2_value || "",
    col3Val = cliente.col3_value || "",
    col4Val = cliente.periodicita || "";
  const badge = document.getElementById("col4-forfettario-badge");
  if (badge) badge.style.display = "none";

  // Store the values that need to be set after the columns are updated
  lastClienteFormValues = { col2: col2Val, col3: col3Val, col4: col4Val };

  setTimeout(() => {
    // First update the columns structure
    aggiornaColonneCliente();

    setTimeout(() => {
      // Then set the actual values after the DOM is ready
      if (document.getElementById("c-col2"))
        document.getElementById("c-col2").value = col2Val;
      if (document.getElementById("c-col3"))
        document.getElementById("c-col3").value = col3Val;

      const tipCodice = _getTipologiaCodice();

      // Per privato e socio: nascondi col3 e col4 (non servono)
      if (col2Val === "privato" || col2Val === "socio") {
        const col3Wrap = document.getElementById("wrap-col3");
        const col4Wrap = document.getElementById("wrap-col4");
        if (col3Wrap) col3Wrap.style.display = "none";
        if (col4Wrap) col4Wrap.style.display = "none";
        const col3Sel = document.getElementById("c-col3");
        const col4Sel = document.getElementById("c-col4");
        if (col3Sel) col3Sel.value = "";
        if (col4Sel) col4Sel.value = "";
      } else if (REGIMI_ANNUALI.includes(col3Val)) {
        _aggiornCol4BasedOnCol3(tipCodice, col3Val);
      } else if (document.getElementById("c-col4")) {
        document.getElementById("c-col4").value = col4Val;
      }

      aggiornaRiepilogoClassificazione();
    }, 50);
  }, 60);
  openModal("modal-cliente");
}

function openNuovoCliente() {
  const currentAnno =
    parseInt(document.getElementById("filter-anno")?.value) ||
    new Date().getFullYear();
  document.getElementById("modal-cliente-title").textContent =
    `Nuovo Cliente — ${currentAnno}`;
  document.getElementById("cliente-id").value = "";
  document.getElementById("cliente-edit-anno").value = currentAnno;
  const annoInfo = document.getElementById("cliente-anno-info");
  if (annoInfo) {
    annoInfo.innerHTML = `<div class="infobox" style="margin-bottom:16px;background:var(--accent-d);border-color:var(--accent)">
      📅 Creazione cliente per l'anno <strong>${currentAnno}</strong>.</div>`;
  }
  [
    "c-nome",
    "c-cf",
    "c-piva",
    "c-email",
    "c-tel",
    "c-indirizzo",
    "c-note",
    "c-pec",
    "c-sdi",
    "c-citta",
    "c-cap",
    "c-prov",
    "c-referente",
    "c-iban",
    "c-col2",
    "c-col3",
    "c-col4",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const badge = document.getElementById("col4-forfettario-badge");
  if (badge) badge.style.display = "none";
  lastClienteFormValues = { col2: "", col3: "", col4: "" };
  if (state.tipologie && state.tipologie.length > 0)
    populateTipologiaSelect(state.tipologie[0].id);
  else populateTipologiaSelect("");
  setTimeout(() => {
    aggiornaColonneCliente();
    aggiornaRiepilogoClassificazione();
  }, 50);
  openModal("modal-cliente");
}
