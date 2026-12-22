/**
 * Seleziona TUTTI gli adempimenti nella tab Elimina
 */
function selezionaTuttiDelAdp() {
  const checkboxes = document.querySelectorAll(".del-adp-checkbox");
  checkboxes.forEach(function (cb) {
    cb.checked = true;
  });
  _aggiornaDelAdpCounter();

  const chkAll = document.getElementById("del-adp-seleziona-tutti");
  if (chkAll) chkAll.checked = true;

  showNotif(
    "✅ Selezionati tutti gli " + checkboxes.length + " adempimenti",
    "info",
  );
}

/**
 * Deseleziona TUTTI gli adempimenti nella tab Elimina
 */
function deselezionaTuttiDelAdp() {
  const checkboxes = document.querySelectorAll(".del-adp-checkbox");
  checkboxes.forEach(function (cb) {
    cb.checked = false;
  });
  _aggiornaDelAdpCounter();

  const chkAll = document.getElementById("del-adp-seleziona-tutti");
  if (chkAll) chkAll.checked = false;
}

/**
 * Toggle selezione tutti (usata dalla checkbox)
 */
function toggleSelezionaTuttiDelAdp() {
  const chkAll = document.getElementById("del-adp-seleziona-tutti");
  if (!chkAll) return;

  const stato = chkAll.checked;
  const checkboxes = document.querySelectorAll(".del-adp-checkbox");

  checkboxes.forEach(function (cb) {
    cb.checked = stato;
  });

  _aggiornaDelAdpCounter();
}

/**
 * Esegue l'eliminazione degli adempimenti selezionati nella tab "Elimina".
 */
function eseguiEliminaAdpCliente() {
  const checked = document.querySelectorAll(".del-adp-checkbox:checked");
  if (checked.length === 0) {
    showNotif("Seleziona almeno un adempimento", "error");
    return;
  }

  const ids_righe = [];
  checked.forEach(function (cb) {
    const parts = cb.dataset.ids ? cb.dataset.ids.split(",") : [];
    parts.forEach(function (id) {
      const n = parseInt(id);
      if (!isNaN(n)) ids_righe.push(n);
    });
  });

  if (ids_righe.length === 0) {
    showNotif("Nessun record da eliminare", "error");
    return;
  }

  const nAdp = checked.length;
  const nPeriodi = ids_righe.length;
  const anno =
    parseInt(document.getElementById("del-adp-anno")?.value) || state.anno;
  const msg =
    "Eliminerai " +
    nAdp +
    " adempiment" +
    (nAdp === 1 ? "o" : "i") +
    " (" +
    nPeriodi +
    " " +
    (nPeriodi === 1 ? "periodo" : "periodi") +
    ")" +
    " per l'anno " +
    anno +
    ".\n\nL'operazione è irreversibile. Confermi?";

  if (!confirm(msg)) return;

  const cliente = state.selectedCliente;

  socket.emit("elimina:adempimenti_cliente_bulk", {
    ids_righe: ids_righe,
    id_cliente: cliente ? cliente.id : null,
    anno: anno,
  });

  closeModal("modal-add-adp");
}

// ═══════════════════════════════════════════════════════════════
// SCADENZARIO-BULK.JS — Eliminazione multipla righe scadenzario
//                        + Modale Aggiungi/Elimina adempimento
//                          per singolo cliente
//
// ─── FUNZIONALITÀ ────────────────────────────────────────────
//  A) BULK-ROW  — selezione checkbox sulle righe della tabella
//     • toggleScadBulkMode()        apre/chiude la modalità
//     • toggleSelezionaTuttiBulk()  seleziona/deseleziona tutto
//     • eliminaBulkScadenzario()    invia elimina:adempimenti_cliente_bulk
//
//  B) MODALE AGGIUNGI / ELIMINA ADEMPIMENTO
//     • switchAddAdpTab(tab)         'aggiungi' | 'elimina'
//     • popolaDelAdpList()           riempie la lista "Elimina"
//                                    con gli adempimenti già presenti
//     • selezionaTuttiDelAdp()       seleziona TUTTI gli adempimenti
//     • deselezionaTuttiDelAdp()     deseleziona TUTTI gli adempimenti
//     • toggleSelezionaTuttiDelAdp() seleziona/deseleziona tutto (toggle)
//     • eseguiEliminaAdpCliente()    invia elimina:adempimenti_cliente_bulk
// ═══════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════
//  A) BULK-ROW MODE
// ══════════════════════════════════════════════════════════════

let _scadBulkMode = false;
