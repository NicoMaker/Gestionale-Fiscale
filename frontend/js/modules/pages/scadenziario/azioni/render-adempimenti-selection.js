function renderAdempimentiSelection() {
  const container = document.getElementById("genera-tutti-adempimenti-list");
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
        renderAdempimentiSelection();
      }
    }, 2000);
    return;
  }

  const checkboxes = state.adempimenti
    .map((a) => {
      const checked = localStorage.getItem(`gen_adp_${a.id}`) !== "false";
      localStorage.setItem(`gen_adp_${a.id}`, checked);
      return `
      <label class="flag-chip" style="margin: 2px; padding: 6px 10px; font-size: 12px;">
        <input type="checkbox" 
               id="gen_adp_${a.id}" 
               value="${a.id}" 
               ${checked ? "checked" : ""}
               onchange="saveAdpSelection(${a.id})">
        <span>${a.nome} (${a.codice})</span>
      </label>
    `;
    })
    .join("");

  container.innerHTML = checkboxes;
  updateSelectAllCheckbox();
}

function updateSelectAllCheckbox() {
  const selectAllCheckbox = document.getElementById(
    "genera-tutti-seleziona-tutti",
  );
  if (!selectAllCheckbox) return;

  const totalCheckboxes = state.adempimenti.filter((a) =>
    document.getElementById(`gen_adp_${a.id}`),
  );
  const checkedBoxes = totalCheckboxes.filter(
    (a) => document.getElementById(`gen_adp_${a.id}`).checked,
  );

  selectAllCheckbox.checked =
    totalCheckboxes.length > 0 &&
    checkedBoxes.length === totalCheckboxes.length;
}

function saveAdpSelection(id) {
  const checkbox = document.getElementById(`gen_adp_${id}`);
  localStorage.setItem(`gen_adp_${id}`, checkbox.checked);
}

function toggleSelezionaTuttiAdempimenti() {
  const selectAll = document.getElementById(
    "genera-tutti-seleziona-tutti",
  ).checked;
  state.adempimenti.forEach((a) => {
    const checkbox = document.getElementById(`gen_adp_${a.id}`);
    if (checkbox) {
      checkbox.checked = selectAll;
      localStorage.setItem(`gen_adp_${a.id}`, selectAll);
    }
  });
}

function getSelectedAdempimenti() {
  return state.adempimenti
    .filter((a) => {
      const checkbox = document.getElementById(`gen_adp_${a.id}`);
      return checkbox && checkbox.checked;
    })
    .map((a) => a.id);
}

function eseguiGeneraTutti() {
  const anno = parseInt(document.getElementById("genera-tutti-anno").value);
  const selectedAdempimenti = getSelectedAdempimenti();
  const modalita =
    document.querySelector('input[name="genera-modalita"]:checked')?.value ||
    "normale";

  if (selectedAdempimenti.length === 0) {
    showNotif("Seleziona almeno un adempimento da generare", "error");
    return;
  }

  if (typeof socket !== "undefined") {
    if (modalita === "rigenera") {
      socket.emit("rigenera:tutti", { anno, adempimenti: selectedAdempimenti });
    } else {
      socket.emit("genera:tutti", { anno, adempimenti: selectedAdempimenti });
    }
  }
}

function openAddAdp(id_cliente) {
  document.getElementById("add-adp-cliente-id").value = id_cliente;
  document.getElementById("add-adp-anno").value = state.anno;

  const searchEl = document.getElementById("add-adp-search");
  if (searchEl) searchEl.value = "";

  if (!state.adempimenti || state.adempimenti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:adempimenti");
    }
    const container = document.getElementById("add-adp-list");
    if (container) {
      container.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text3);">
        <div>📋 Caricamento adempimenti...</div>
      </div>`;
    }
  } else {
    renderAddAdpSelection();
  }

  const c = state.selectedCliente;
  if (c)
    document.getElementById("add-adp-cliente-info").innerHTML =
      renderClienteInfoBox(c);
  if (typeof resetAddAdpTab === "function") {
    setTimeout(function () {
      resetAddAdpTab();
    }, 0);
  }
  openModal("modal-add-adp");
}

function filtraAddAdpList() {
  const q =
    document.getElementById("add-adp-search")?.value.toLowerCase().trim() || "";
  renderAddAdpSelection(q);
}
