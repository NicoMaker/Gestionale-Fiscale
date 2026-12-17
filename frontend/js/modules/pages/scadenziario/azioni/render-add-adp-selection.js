function renderAddAdpSelection(filtro = "") {
  const container = document.getElementById("add-adp-list");
  if (!container) return;

  if (!state.adempimenti || state.adempimenti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:adempimenti");
    }
    container.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text3);">
      <div>📋 Caricamento adempimenti...</div>
    </div>`;
    setTimeout(() => {
      if (!state.adempimenti || state.adempimenti.length === 0) {
        renderAddAdpSelection(filtro);
      }
    }, 2000);
    return;
  }

  const annoCorrente =
    parseInt(document.getElementById("add-adp-anno")?.value) || state.anno;

  const adempimentiFiltrati = filtro
    ? state.adempimenti.filter(
        (a) =>
          (a.anno_validita == null ||
            Number(a.anno_validita) === annoCorrente) &&
          (a.nome.toLowerCase().includes(filtro) ||
            a.codice.toLowerCase().includes(filtro)),
      )
    : state.adempimenti.filter(
        (a) =>
          a.anno_validita == null || Number(a.anno_validita) === annoCorrente,
      );

  if (adempimentiFiltrati.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:16px;color:var(--text3);font-size:13px">Nessun adempimento trovato</div>`;
    return;
  }

  const checkboxes = adempimentiFiltrati
    .map((a) => {
      const checked = localStorage.getItem(`add_adp_${a.id}`) !== "false";
      localStorage.setItem(`add_adp_${a.id}`, checked);
      return `
      <label class="flag-chip" style="margin: 2px; padding: 6px 10px; font-size: 12px;">
        <input type="checkbox" 
               id="add_adp_${a.id}" 
               value="${a.id}" 
               ${checked ? "checked" : ""}
               onchange="saveAddAdpSelection(${a.id})">
        <span>${a.nome} (${a.codice})</span>
      </label>
    `;
    })
    .join("");

  container.innerHTML = checkboxes;
  updateSelectAllAddAdpCheckbox();
}

function updateSelectAllAddAdpCheckbox() {
  const selectAllCheckbox = document.getElementById("add-adp-seleziona-tutti");
  if (!selectAllCheckbox) return;

  const totalCheckboxes = state.adempimenti.filter((a) =>
    document.getElementById(`add_adp_${a.id}`),
  );
  const checkedBoxes = totalCheckboxes.filter(
    (a) => document.getElementById(`add_adp_${a.id}`).checked,
  );

  selectAllCheckbox.checked =
    totalCheckboxes.length > 0 &&
    checkedBoxes.length === totalCheckboxes.length;
}

function saveAddAdpSelection(id) {
  const checkbox = document.getElementById(`add_adp_${id}`);
  localStorage.setItem(`add_adp_${id}`, checkbox.checked);
}

function toggleSelezionaTuttiAddAdp() {
  const selectAll = document.getElementById("add-adp-seleziona-tutti").checked;
  state.adempimenti.forEach((a) => {
    const checkbox = document.getElementById(`add_adp_${a.id}`);
    if (checkbox) {
      checkbox.checked = selectAll;
      localStorage.setItem(`add_adp_${a.id}`, selectAll);
    }
  });
}

function getSelectedAddAdp() {
  return state.adempimenti
    .filter((a) => {
      const checkbox = document.getElementById(`add_adp_${a.id}`);
      return checkbox && checkbox.checked;
    })
    .map((a) => a.id);
}

function refreshAddAdpSelect() {
  const mancanti = getAdempimentiMancanti();
  const sel = document.getElementById("add-adp-select");
  if (!sel) return;

  sel.innerHTML = mancanti
    .map(
      (a) =>
        `<option value="${a.id}" data-scadenza="${a.scadenza_tipo}">${a.codice} — ${a.nome}</option>`,
    )
    .join("");

  if (!sel.dataset.ssinit) {
    initSearchableSelect("add-adp-select");
  } else {
    if (sel._ssRefresh) sel._ssRefresh();
  }

  updatePeriodoOptions();
}

function updatePeriodoOptions() {
  const sel = document.getElementById("add-adp-select");
  const perSel = document.getElementById("add-adp-periodo");
  if (!sel || !perSel) return;
  const opt = sel.options[sel.selectedIndex];
  if (!opt) {
    perSel.innerHTML = "";
    return;
  }
  const tipo = opt.dataset.scadenza;
  let opts = "";
  if (tipo === "mensile")
    opts = MESI.map(
      (m, i) => `<option value="mese:${i + 1}">📌 ${m}</option>`,
    ).join("");
  else if (tipo === "trimestrale")
    opts = [1, 2, 3, 4]
      .map((t) => `<option value="trim:${t}">🗓️ ${t}° Trimestre</option>`)
      .join("");
  else if (tipo === "semestrale")
    opts = `<option value="sem:1">📆 1° Semestre</option><option value="sem:2">📆 2° Semestre</option>`;
  else opts = `<option value="annuale">📅 Annuale</option>`;
  perSel.innerHTML = opts;
}
