function toggleScadBulkMode() {
  _scadBulkMode = !_scadBulkMode;
  _aggiornaUIBulkMode();
}

function _aggiornaUIBulkMode() {
  const btnToggle = document.getElementById("btn-scad-bulk-toggle");
  const barraAzioni = document.getElementById("scad-bulk-barra");

  if (btnToggle) {
    if (_scadBulkMode) {
      btnToggle.textContent = "✖ Annulla selezione";
      btnToggle.style.background = "var(--surface3)";
      btnToggle.style.color = "var(--text2)";
      btnToggle.style.borderColor = "var(--border)";
    } else {
      btnToggle.textContent = "☑ Seleziona per eliminare";
      btnToggle.style.background = "";
      btnToggle.style.color = "";
      btnToggle.style.borderColor = "";
    }
  }

  if (barraAzioni) {
    barraAzioni.style.display = _scadBulkMode ? "flex" : "none";
  }

  document.querySelectorAll(".scad-bulk-checkbox-col").forEach(function (el) {
    el.style.display = _scadBulkMode ? "" : "none";
  });

  if (!_scadBulkMode) {
    document.querySelectorAll(".scad-row-checkbox").forEach(function (cb) {
      cb.checked = false;
    });
    _aggiornaBulkCounter();
  }
}

function toggleSelezionaTuttiBulk() {
  const checkboxes = document.querySelectorAll(".scad-row-checkbox");
  const tuttiChecked = Array.from(checkboxes).every(function (cb) {
    return cb.checked;
  });
  checkboxes.forEach(function (cb) {
    cb.checked = !tuttiChecked;
  });
  _aggiornaBulkCounter();
}

function _aggiornaBulkCounter() {
  const n = document.querySelectorAll(".scad-row-checkbox:checked").length;
  const btn = document.getElementById("btn-scad-bulk-elimina");
  const counter = document.getElementById("scad-bulk-counter");
  if (counter) counter.textContent = n + " selezionat" + (n === 1 ? "o" : "i");
  if (btn) {
    btn.disabled = n === 0;
    btn.style.opacity = n === 0 ? "0.5" : "1";
  }
}

function eliminaBulkScadenzario() {
  const checkboxes = document.querySelectorAll(".scad-row-checkbox:checked");
  const ids = Array.from(checkboxes).map(function (cb) {
    return parseInt(cb.value);
  });

  if (ids.length === 0) {
    showNotif("Seleziona almeno un adempimento", "error");
    return;
  }

  if (
    !confirm(
      "Eliminerai " +
        ids.length +
        " adempiment" +
        (ids.length === 1 ? "o" : "i") +
        " dal cliente.\n\nL'operazione è irreversibile. Confermi?",
    )
  )
    return;

  const cliente = state.selectedCliente;
  const anno = state.anno;

  socket.emit("elimina:adempimenti_cliente_bulk", {
    ids_righe: ids,
    id_cliente: cliente ? cliente.id : null,
    anno: anno,
  });
}

// ─── PATCH renderScadenzarioTabella ──────────────────────────
function patchScadBulk() {
  const tabella = document.querySelector(
    ".scad-table, #scad-tabella, table.adp-table",
  );
  if (!tabella) return;
  if (tabella.dataset.bulkPatched) return;
  tabella.dataset.bulkPatched = "1";

  _iniettaColonnaCheckbox(tabella);
  _iniettaBarraAzioni();
  _iniettaBotoneTopbar();

  if (_scadBulkMode) _aggiornaUIBulkMode();
}

function _iniettaColonnaCheckbox(tabella) {
  const thead = tabella.querySelector("thead tr");
  if (thead) {
    const th = document.createElement("th");
    th.className = "scad-bulk-checkbox-col";
    th.style.cssText = "width:36px;text-align:center;padding:4px;display:none";
    th.innerHTML =
      '<input type="checkbox" title="Seleziona tutti" onchange="toggleSelezionaTuttiBulk()" style="cursor:pointer;width:15px;height:15px">';
    thead.insertBefore(th, thead.firstChild);
  }

  tabella.querySelectorAll("tbody tr[data-id]").forEach(function (tr) {
    const rigaId = tr.dataset.id;
    const td = document.createElement("td");
    td.className = "scad-bulk-checkbox-col";
    td.style.cssText =
      "width:36px;text-align:center;padding:4px 8px;display:none;vertical-align:middle";
    td.innerHTML =
      '<input type="checkbox" class="scad-row-checkbox" value="' +
      rigaId +
      '" onchange="_aggiornaBulkCounter()" style="cursor:pointer;width:15px;height:15px">';
    tr.insertBefore(td, tr.firstChild);
  });
}
