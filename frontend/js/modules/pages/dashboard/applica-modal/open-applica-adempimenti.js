function openApplicaAdempimenti() {
  _applicaTipFiltro = new Set(); // reset filtro tipologia all'apertura
  _applicaModalita = null; // ⭐ reset modalità: obbligatorio scegliere ogni volta
  // Ricarica sempre i dati freschi dal server: usare la cache di state.adempimenti
  // può mostrare adempimenti con anno_validita ormai superato (es. modificati
  // in un'altra pagina/tab nella stessa sessione).
  socket.emit("get:adempimenti");
  socket.once("res:adempimenti", function (data) {
    if (data.success) {
      state.adempimenti = data.data;
      renderApplicaAdempimentiModal();
    }
  });
  socket.emit("get:clienti", { anno: state.anno });
  socket.once("res:clienti", function (data) {
    if (data.success) {
      state.clienti = data.data;
      renderApplicaClientiList();
    }
  });
  const infoBox = document.querySelector("#modal-applica-adempimenti .infobox");
  if (infoBox) {
    infoBox.innerHTML =
      "✅ Seleziona <strong>uno o più adempimenti</strong> e <strong>uno o più clienti</strong>.<br>📌 Gli adempimenti già presenti vengono conservati.";
    infoBox.style.background = "";
    infoBox.style.borderColor = "";
    infoBox.style.color = "";
  }
  document.getElementById("applica-adempimenti-anno").value = state.anno;
  // ⭐ Aggiorna visivamente i bottoni in base alla modalità corrente (persistente)
  setTimeout(function () {
    setApplicaModalita(_applicaModalita);
  }, 0);
  openModal("modal-applica-adempimenti");
}

function renderApplicaAdempimentiModal() {
  const container = document.getElementById("applica-adp-list");
  if (!container) return;
  if (!state.adempimenti || state.adempimenti.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:20px">📋 Nessun adempimento</div>';
    return;
  }
  // Mantieni selezioni precedenti durante il re-render (es. dopo ricerca)
  const prevSelezionati = new Set(
    Array.from(document.querySelectorAll(".applica-adp-checkbox:checked")).map(
      function (cb) {
        return cb.value;
      },
    ),
  );
  const q = (
    document.getElementById("applica-adp-search")
      ? document.getElementById("applica-adp-search").value
      : ""
  )
    .toLowerCase()
    .trim();
  const annoCorrente = parseInt(
    document.getElementById("applica-adempimenti-anno")?.value || state.anno,
  );
  const adpOrdinati = state.adempimenti
    .filter(function (a) {
      // Mostra solo adempimenti senza vincolo d'anno, o validi per l'anno scelto
      return (
        a.anno_validita == null || Number(a.anno_validita) === annoCorrente
      );
    })
    .sort(function (a, b) {
      return a.nome.localeCompare(b.nome);
    });
  const adpFiltrati = q
    ? adpOrdinati.filter(function (adp) {
        return (
          (adp.codice && adp.codice.toLowerCase().indexOf(q) !== -1) ||
          (adp.nome && adp.nome.toLowerCase().indexOf(q) !== -1)
        );
      })
    : adpOrdinati;

  if (adpFiltrati.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:20px;color:var(--text3)">Nessun adempimento valido per l\'anno ' +
      annoCorrente +
      "</div>";
    _aggiornaAdpSelezionaTuttiBtn();
    return;
  }
  let html = '<div style="display:flex;flex-wrap:wrap">';
  adpFiltrati.forEach(function (adp) {
    const isChecked = prevSelezionati.has(String(adp.id));
    html +=
      '<label class="flag-chip" style="margin:4px;padding:6px 12px;font-size:13px;width:calc(33% - 8px)">' +
      '<input type="checkbox" class="applica-adp-checkbox" value="' +
      adp.id +
      '"' +
      (isChecked ? " checked" : "") +
      ' onchange="_aggiornaAdpSelezionaTuttiBtn()">' +
      "<span><strong>" +
      adp.codice +
      "</strong> — " +
      adp.nome +
      "</span></label>";
  });
  html += "</div>";
  container.innerHTML = html;
  _aggiornaAdpSelezionaTuttiBtn();
}

function filtraAdpApplica() {
  renderApplicaAdempimentiModal();
}

// ─── STATO FILTRO TIPOLOGIA APPLICA ──────────────────────────
let _applicaTipFiltro = new Set(); // vuoto = tutti

function _getApplicaClientiFiltrati() {
  const attiviCheck = document.getElementById("applica-clienti-solo-attivi");
  const soloAttivi = !attiviCheck || attiviCheck.checked !== false;
  let clientiFiltrati = (state.clienti || []).filter(function (c) {
    return !soloAttivi || c.attivo === 1;
  });
  const searchInput = document.getElementById("applica-clienti-search");
  if (searchInput && searchInput.value) {
    const q = searchInput.value.toLowerCase();
    clientiFiltrati = clientiFiltrati.filter(function (c) {
      return (
        (c.nome && c.nome.toLowerCase().indexOf(q) !== -1) ||
        (c.codice_fiscale && c.codice_fiscale.toLowerCase().indexOf(q) !== -1)
      );
    });
  }
  clientiFiltrati.sort(function (a, b) {
    return a.nome.localeCompare(b.nome);
  });
  return clientiFiltrati;
}
