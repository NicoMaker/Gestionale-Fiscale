function editAdpDef(id) {
  const a = state.adempimenti.find((x) => x.id === id);
  if (!a) return;

  setTxt("modal-adp-def-title", "Modifica Adempimento");
  setVal("adp-def-id", a.id);
  setVal("adp-def-codice", a.codice);
  setVal("adp-def-nome", a.nome);
  setVal("adp-def-desc", a.descrizione || "");
  setVal("adp-def-scadenza", a.scadenza_tipo || "annuale");
  setVal("adp-def-anno-validita", a.anno_validita || "");

  const isCont = a.is_contabilita === 1;
  const isRate = a.has_rate === 1;
  const isCheck = a.is_checkbox === 1;
  const isText = a.is_text_only === 1;

  const sempliceRadio = document.getElementById("adp-def-semplice");
  const contRadio = document.getElementById("adp-def-contabilita");
  const rateRadio = document.getElementById("adp-def-rate");
  const checkRadio = document.getElementById("adp-def-checkbox");
  const textRadio = document.getElementById("adp-def-textonly");

  if (isCont && contRadio) {
    contRadio.checked = true;
    sempliceRadio.checked = false;
    rateRadio.checked = false;
    checkRadio.checked = false;
    textRadio.checked = false;
  } else if (isRate && rateRadio) {
    rateRadio.checked = true;
    sempliceRadio.checked = false;
    contRadio.checked = false;
    checkRadio.checked = false;
    textRadio.checked = false;
  } else if (isCheck && checkRadio) {
    checkRadio.checked = true;
    sempliceRadio.checked = false;
    contRadio.checked = false;
    rateRadio.checked = false;
    textRadio.checked = false;
  } else if (isText && textRadio) {
    textRadio.checked = true;
    sempliceRadio.checked = false;
    contRadio.checked = false;
    rateRadio.checked = false;
    checkRadio.checked = false;
  } else {
    if (sempliceRadio) sempliceRadio.checked = true;
  }

  let lb = ["Saldo", "1° Acconto", "2° Acconto"];
  try {
    if (a.rate_labels) lb = JSON.parse(a.rate_labels);
  } catch (e) {}
  setVal("adp-rate-l1", lb[0] || "Saldo");
  setVal("adp-rate-l2", lb[1] || "1° Acconto");
  setVal("adp-rate-l3", lb[2] || "2° Acconto");

  onAdpTipoChange();
  openModal("modal-adp-def");
}

function onAdpTipoChange() {
  const isRate = document.getElementById("adp-def-rate")?.checked || false;
  setDisplay("sect-rate-labels", isRate ? "" : "none");
}

function saveAdpDef() {
  const id = getVal("adp-def-id");
  const codice = String(getVal("adp-def-codice")).trim().toUpperCase();
  const nome = String(getVal("adp-def-nome")).trim();
  if (!codice || !nome) {
    showNotif("Codice e nome sono obbligatori", "error");
    return;
  }

  const isSemplice =
    document.getElementById("adp-def-semplice")?.checked || false;
  const isCont =
    document.getElementById("adp-def-contabilita")?.checked || false;
  const isRate = document.getElementById("adp-def-rate")?.checked || false;
  const isCheck = document.getElementById("adp-def-checkbox")?.checked || false;
  const isText = document.getElementById("adp-def-textonly")?.checked || false;

  const data = {
    codice,
    nome,
    descrizione: String(getVal("adp-def-desc")).trim() || null,
    scadenza_tipo: getVal("adp-def-scadenza"),
    anno_validita: (function () {
      const v = String(getVal("adp-def-anno-validita")).trim();
      const n = parseInt(v, 10);
      return v.length === 4 && n >= 2000 && n <= 2099 ? n : null;
    })(),
    is_contabilita: 0,
    has_rate: 0,
    is_checkbox: 0,
    is_text_only: 0,
  };

  if (isCont) data.is_contabilita = 1;
  else if (isRate) data.has_rate = 1;
  else if (isCheck) data.is_checkbox = 1;
  else if (isText) data.is_text_only = 1;

  if (data.has_rate)
    data.rate_labels = [
      getVal("adp-rate-l1"),
      getVal("adp-rate-l2"),
      getVal("adp-rate-l3"),
    ];

  if (id) {
    data.id = parseInt(id);
    socket.emit("update:adempimento", data);
  } else socket.emit("create:adempimento", data);
}

function deleteAdpDef(id) {
  if (confirm("Eliminare questo adempimento?"))
    socket.emit("delete:adempimento", { id });
}

// ── BULK ADEMPIMENTI ─────────────────────────────────────────
function aggiornaAdpBulkToolbar() {
  const cbs = document.querySelectorAll(".adp-bulk-cb:checked");
  const toolbar = document.getElementById("adp-bulk-toolbar");
  const countEl = document.getElementById("adp-bulk-count");
  if (!toolbar) return;
  const n = cbs.length;
  if (n > 0) {
    toolbar.style.display = "flex";
    countEl.textContent = n + (n === 1 ? " selezionato" : " selezionati");
  } else {
    toolbar.style.display = "none";
  }
}

function toggleSelezionaTuttiAdp() {
  const allCbs = document.querySelectorAll(".adp-bulk-cb");
  const checked = document.querySelectorAll(".adp-bulk-cb:checked");
  const selectAll = checked.length < allCbs.length;
  allCbs.forEach((cb) => {
    cb.checked = selectAll;
  });
  aggiornaAdpBulkToolbar();
}
