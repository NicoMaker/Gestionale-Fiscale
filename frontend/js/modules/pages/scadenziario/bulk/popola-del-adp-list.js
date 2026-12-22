function popolaDelAdpList(filtro) {
  filtro = filtro || "";
  const container = document.getElementById("del-adp-list");
  const annoInput = document.getElementById("del-adp-anno");
  const avviso = document.getElementById("del-adp-avviso");
  const btnElim = document.getElementById("btn-esegui-elimina-adp");
  const chkTutti = document.getElementById("del-adp-seleziona-tutti");

  if (!container) return;

  // Sincronizza l'anno con il campo "aggiungi"
  const anno =
    parseInt(document.getElementById("add-adp-anno")?.value) || state.anno;
  if (annoInput) annoInput.value = anno;

  // Recupera le righe dello scadenzario del cliente per l'anno
  const righe = (state.scadenzario || []).filter(function (r) {
    return parseInt(r.anno) === anno;
  });

  // Raggruppa per id_adempimento: una checkbox per adempimento, non per periodo
  const adpMap = {};
  righe.forEach(function (r) {
    const adpId = r.id_adempimento;
    if (!adpMap[adpId]) {
      adpMap[adpId] = {
        id_adempimento: adpId,
        nome: r.adempimento_nome,
        codice: r.adempimento_codice,
        ids_righe: [],
      };
    }
    adpMap[adpId].ids_righe.push(r.id);
  });

  let adpList = Object.values(adpMap).sort(function (a, b) {
    return a.nome.localeCompare(b.nome);
  });

  // Filtra per ricerca
  if (filtro) {
    adpList = adpList.filter(function (a) {
      return (
        a.nome.toLowerCase().includes(filtro) ||
        a.codice.toLowerCase().includes(filtro)
      );
    });
  }

  if (avviso) avviso.style.display = adpList.length > 0 ? "" : "none";

  if (adpList.length === 0) {
    container.innerHTML =
      '<div style="padding:14px;text-align:center;color:var(--text3);font-size:13px">' +
      (filtro
        ? "Nessun adempimento trovato"
        : "Nessun adempimento presente per questo cliente / anno") +
      "</div>";
    if (btnElim) {
      btnElim.disabled = true;
      btnElim.style.opacity = "0.5";
    }
    // Reset della checkbox "Seleziona tutti"
    if (chkTutti) {
      chkTutti.checked = false;
      chkTutti.indeterminate = false;
    }
    return;
  }

  container.innerHTML = "";
  adpList.forEach(function (adp) {
    const label = document.createElement("label");
    label.className = "flag-chip";
    label.style.cssText =
      "display:flex;align-items:center;gap:8px;padding:7px 10px;" +
      "margin-bottom:4px;border-radius:6px;cursor:pointer;transition:background .12s";
    label.innerHTML =
      '<input type="checkbox" class="del-adp-checkbox"' +
      ' data-ids="' +
      adp.ids_righe.join(",") +
      '"' +
      ' data-id-adp="' +
      adp.id_adempimento +
      '"' +
      ' onchange="_aggiornaDelAdpCounter()"' +
      ' style="width:15px;height:15px;cursor:pointer">' +
      '<span style="font-size:13px;font-weight:600">' +
      escapeHtml(adp.nome) +
      "</span>" +
      '<span style="font-size:11px;color:var(--text3);margin-left:auto;font-family:var(--mono)">' +
      escapeHtml(adp.codice) +
      "</span>" +
      '<span style="font-size:10px;color:var(--text3);white-space:nowrap">' +
      "(" +
      adp.ids_righe.length +
      " " +
      (adp.ids_righe.length === 1 ? "periodo" : "periodi") +
      ")" +
      "</span>";
    container.appendChild(label);
  });

  // Reset della checkbox "Seleziona tutti"
  if (chkTutti) {
    chkTutti.checked = false;
    chkTutti.indeterminate = false;
  }

  _aggiornaDelAdpCounter();
}

// Funzione helper per escape HTML
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function _aggiornaDelAdpCounter() {
  const n = document.querySelectorAll(".del-adp-checkbox:checked").length;
  const btn = document.getElementById("btn-esegui-elimina-adp");
  const chk = document.getElementById("del-adp-seleziona-tutti");

  if (btn) {
    btn.disabled = n === 0;
    btn.style.opacity = n === 0 ? "0.5" : "1";
  }

  if (chk) {
    const tot = document.querySelectorAll(".del-adp-checkbox").length;
    chk.checked = tot > 0 && n === tot;
    chk.indeterminate = n > 0 && n < tot;
  }
}
