// ─── COPIA CONFIGURAZIONE ─────────────────────────────────────
function openCopiaConfig(id_cliente = null) {
  document.getElementById("copia-config-cliente-id").value = id_cliente || "";
  document.getElementById("copia-config-modalita").value = id_cliente
    ? "singolo"
    : "tutti";
  document.getElementById("copia-config-da").value =
    new Date().getFullYear() - 1;
  document.getElementById("copia-config-a").value = new Date().getFullYear();
  if (id_cliente) {
    const cliente = state.clienti?.find((c) => c.id === id_cliente);
    document.getElementById("copia-config-info").innerHTML = cliente
      ? `Copia configurazione per <strong>${cliente.nome}</strong>`
      : "Copia configurazione cliente";
  } else {
    document.getElementById("copia-config-info").innerHTML =
      "Copia configurazione per <strong>tutti i clienti attivi</strong>";
  }
  openModal("modal-copia-config");
}

function openCopiaConfigTutti() {
  openCopiaConfig();
}

function eseguiCopiaConfig() {
  const modalita = document.getElementById("copia-config-modalita").value;
  const id_cliente = document.getElementById("copia-config-cliente-id").value;
  const da = parseInt(document.getElementById("copia-config-da").value);
  const a = parseInt(document.getElementById("copia-config-a").value);
  if (da >= a) {
    showNotif(
      "L'anno di partenza deve essere precedente all'anno di destinazione",
      "error",
    );
    return;
  }
  if (modalita === "singolo" && id_cliente) {
    if (typeof socket !== "undefined")
      socket.emit("copia:config_cliente", {
        id_cliente: parseInt(id_cliente),
        anno_da: da,
        anno_a: a,
      });
  } else {
    if (typeof socket !== "undefined")
      socket.emit("copia:config_tutti_clienti", { anno_da: da, anno_a: a });
  }
  closeModal("modal-copia-config");
}

// ─── ESPOSIZIONE GLOBALE ──────────────────────────────────────
window.editCliente = editCliente;

window.editClienteConfig = editClienteConfig;

window.deleteCliente = deleteCliente;

window.goScadenzario = goScadenzario;

window.showClienteDettaglio = showClienteDettaglio;

window.onDettaglioAnnoChange = onDettaglioAnnoChange;

window.editClienteFromDettaglio = editClienteFromDettaglio;

window.deleteClienteFromDettaglio = deleteClienteFromDettaglio;

window.goToClienteScadenzario = goToClienteScadenzario;

window.openCopiaConfig = openCopiaConfig;

window.openCopiaConfigTutti = openCopiaConfigTutti;

window.eseguiCopiaConfig = eseguiCopiaConfig;

window.openNuovoCliente = openNuovoCliente;

window.saveCliente = saveCliente;

window.applyClientiFiltri = applyClientiFiltri;

window.applyClientiFiltriImmediate = applyClientiFiltriImmediate;

window.resetClientiFiltri = resetClientiFiltri;

window.onTipologiaChange = onTipologiaChange;

window.onCol2Change = onCol2Change;

window.onCol3Change = onCol3Change;

window.toggleTipFiltroPanel = toggleTipFiltroPanel;

window.closeTipFiltroPanel = closeTipFiltroPanel;

window.toggleFiltroPercorso = toggleFiltroPercorso;

window.toggleTipologiaGruppo = toggleTipologiaGruppo;

window.selezionaTuttiTipFiltro = selezionaTuttiTipFiltro;

window.deselezionaTuttiTipFiltro = deselezionaTuttiTipFiltro;

window.initializeTipologieFilter = initializeTipologieFilter;

window.renderTipologieFiltroPanel = renderTipologieFiltroPanel;

window.getFiltriPerRequest = getFiltriPerRequest;

// Esposizioni per globale.js
window.TIPOLOGIE_PERCORSI_DATA = _getTipologiePercorsiData(); // snapshot iniziale

window._getAllKeys = _getAllKeys;

window._getActiveFiltroKeys = () => _activeFiltroKeys;

window._filtroManualeNessuno = false; // getter live sotto

Object.defineProperty(window, "_filtroManualeNessuno", {
  get: () => _filtroManualeNessuno,
  set: (v) => {
    _filtroManualeNessuno = v;
  },
  configurable: true,
});
