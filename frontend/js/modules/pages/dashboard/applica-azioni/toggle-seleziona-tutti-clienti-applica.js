function toggleSelezionaTuttiClientiApplica() {
  toggleSelezionaTuttiClientiApplicaBtn();
}

function resetSelezioneAdpApplica() {
  document.querySelectorAll(".applica-adp-checkbox").forEach(function (cb) {
    cb.checked = false;
  });
  _aggiornaAdpSelezionaTuttiBtn();
}

function getSelectedAdempimentiApplica() {
  return Array.from(
    document.querySelectorAll(".applica-adp-checkbox:checked"),
  ).map(function (cb) {
    return parseInt(cb.value);
  });
}

function getSelectedClientiApplica() {
  return Array.from(
    document.querySelectorAll(".applica-cliente-checkbox:checked"),
  ).map(function (cb) {
    return parseInt(cb.value);
  });
}

function eseguiApplicaAdempimenti() {
  if (!_applicaModalita) {
    showNotif("⬆ Scegli prima la modalità: Inserisci o Elimina", "error");
    return;
  }
  const adpIds = getSelectedAdempimentiApplica();
  const clientiIds = getSelectedClientiApplica();
  const anno = parseInt(
    document.getElementById("applica-adempimenti-anno")?.value || state.anno,
  );
  if (adpIds.length === 0) {
    showNotif("Seleziona almeno un adempimento", "error");
    return;
  }
  if (clientiIds.length === 0) {
    showNotif("Seleziona almeno un cliente", "error");
    return;
  }

  if (_applicaModalita === "elimina") {
    const nAdp = adpIds.length;
    const nCli = clientiIds.length;
    if (
      !confirm(
        "Eliminerai " +
          nAdp +
          " adempiment" +
          (nAdp === 1 ? "o" : "i") +
          " da " +
          nCli +
          " client" +
          (nCli === 1 ? "e" : "i") +
          " per l'anno " +
          anno +
          ".\n\nI clienti che non hanno l'adempimento vengono ignorati.\n\nConfermi?",
      )
    )
      return;
    socket.emit("elimina:adempimenti_a_clienti", {
      adempimenti_ids: adpIds,
      clienti_ids: clientiIds,
      anno,
    });
  } else {
    socket.emit("applica:adempimenti_a_clienti", {
      adempimenti_ids: adpIds,
      clienti_ids: clientiIds,
      anno,
    });
  }
  closeModal("modal-applica-adempimenti");
}

// Aggiungi/modifica queste funzioni in dashboard/applica.js

function _aggiornaAdpSelezionaTuttiBtn() {
  const tot = document.querySelectorAll(".applica-adp-checkbox").length;
  const checked = document.querySelectorAll(
    ".applica-adp-checkbox:checked",
  ).length;
  const tuttiSelezionati = tot > 0 && checked === tot;
  const btn = document.getElementById("applica-adp-btn-seleziona-tutti");
  if (btn) {
    if (tuttiSelezionati) {
      btn.textContent = "☑️ Deseleziona tutti gli adempimenti";
      btn.classList.add("attivo");
    } else {
      btn.textContent = "✅ Seleziona tutti gli adempimenti";
      btn.classList.remove("attivo");
    }
  }
}

function _aggiornaApplicaSelezionaTuttiCounter() {
  const tot = document.querySelectorAll(".applica-cliente-checkbox").length;
  const checked = document.querySelectorAll(
    ".applica-cliente-checkbox:checked",
  ).length;
  const tuttiSelezionati = tot > 0 && checked === tot;
  const btn = document.getElementById("applica-clienti-btn-seleziona-tutti");
  if (btn) {
    if (tuttiSelezionati) {
      btn.textContent = "☑️ Deseleziona tutti i clienti";
      btn.classList.add("attivo");
    } else {
      btn.textContent = "✅ Seleziona tutti i clienti";
      btn.classList.remove("attivo");
    }
  }
}

// Funzione per i bottoni di gruppo (tipologia)
function _aggiornaBottoniGruppo() {
  document.querySelectorAll("[data-gruppo-tc]").forEach(function (btn) {
    const tc = btn.dataset.gruppoTc;
    const checkboxes = Array.from(
      document.querySelectorAll(
        ".applica-cliente-checkbox[data-tc='" + tc + "']",
      ),
    );
    if (checkboxes.length === 0) return;
    const tuttiChecked = checkboxes.every(function (cb) {
      return cb.checked;
    });
    btn.textContent = tuttiChecked
      ? "− Deseleziona tutti"
      : "+ Seleziona tutti";
    if (tuttiChecked) {
      btn.classList.add("attivo");
    } else {
      btn.classList.remove("attivo");
    }
  });
}

// ─── ESPOSIZIONE GLOBALE ──────────────────────────────────────
window.openApplicaAdempimenti = openApplicaAdempimenti;

window._applicaSetTipFiltro = _applicaSetTipFiltro;

window._applicaToggleTipFiltro = _applicaToggleTipFiltro;
