// ═══════════════════════════════════════════════════════════════
// ADP-PILL-BULK.JS — Selezione multi-periodo (checkbox su pill)
//   Funziona sia in Vista Scadenzario (cliente singolo)
//   che in Vista Globale (tutti i clienti)
//
// ─── COME FUNZIONA ────────────────────────────────────────────
//  • Ogni periodo-pill ha un checkbox overlay in alto a sinistra
//    visibile al hover o in modalità selezione attiva.
//  • In modalità bulk attiva le pill selezionate si evidenziano.
//  • La barra azioni appare quando almeno 1 è selezionata.
//  • eliminaBulkPill() invia elimina:adempimenti_cliente_bulk
//    e poi aggiorna la vista corrente.
//
// ─── API PUBBLICA ─────────────────────────────────────────────
//  attivaModalitaSelezione(contesto)   'scad' | 'globale'
//  disattivaModalitaSelezione()
//  togglePillSelezionata(id)
//  selezionaTuttePill()
//  deselezionaTuttePill()
//  eliminaBulkPill()
// ═══════════════════════════════════════════════════════════════

let _pillBulkAttivo = false; // modalità selezione on/off

let _pillBulkContesto = null; // 'scad' | 'globale'

const _pillBulkSelezione = new Set(); // set di id (interi)

// ── ATTIVA / DISATTIVA ─────────────────────────────────────────
function attivaModalitaSelezione(contesto) {
  _pillBulkAttivo = true;
  _pillBulkContesto = contesto || "scad";
  _pillBulkSelezione.clear();
  _renderBarraBulkPill();
  _aggiornaPillBulkUI();
}

function disattivaModalitaSelezione() {
  _pillBulkAttivo = false;
  _pillBulkContesto = null;
  _pillBulkSelezione.clear();
  _aggiornaBarraBulkPill();
  _aggiornaPillBulkUI();
}

// ── SELEZIONE ──────────────────────────────────────────────────
function togglePillSelezionata(id) {
  id = parseInt(id);
  if (_pillBulkSelezione.has(id)) {
    _pillBulkSelezione.delete(id);
  } else {
    _pillBulkSelezione.add(id);
  }
  _aggiornaBarraBulkPill();
  _aggiornaPillBulkUI();
}

function selezionaTuttePill() {
  document.querySelectorAll(".periodo-pill[data-id]").forEach(function (p) {
    const id = parseInt(p.dataset.id);
    if (id) _pillBulkSelezione.add(id);
  });
  _aggiornaBarraBulkPill();
  _aggiornaPillBulkUI();
}

function deselezionaTuttePill() {
  _pillBulkSelezione.clear();
  _aggiornaBarraBulkPill();
  _aggiornaPillBulkUI();
}

// ── ELIMINA ────────────────────────────────────────────────────
function eliminaBulkPill() {
  const ids = Array.from(_pillBulkSelezione);
  if (!ids.length) {
    showNotif("Seleziona almeno un periodo", "error");
    return;
  }

  const n = ids.length;
  if (
    !confirm(
      "Eliminare " +
        n +
        " period" +
        (n === 1 ? "o" : "i") +
        " selezionat" +
        (n === 1 ? "o" : "i") +
        "?\nVerranno spostati nel cestino.",
    )
  )
    return;

  let idCliente = null;
  const anno = state.anno;
  if (_pillBulkContesto === "scad" && state.selectedCliente) {
    idCliente = state.selectedCliente.id;
  }

  socket.emit("elimina:adempimenti_cliente_bulk", {
    ids_righe: ids,
    id_cliente: idCliente,
    anno: anno,
  });
}
