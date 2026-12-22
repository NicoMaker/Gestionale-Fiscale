function _iniettaBarraAzioni() {
  const vecchia = document.getElementById("scad-bulk-barra");
  if (vecchia) vecchia.remove();

  const wrapper =
    document.querySelector(
      ".scad-wrapper, #scad-content-wrapper, .content-inner",
    ) || document.getElementById("content");
  if (!wrapper) return;

  const barra = document.createElement("div");
  barra.id = "scad-bulk-barra";
  barra.style.cssText = [
    "display:none",
    "align-items:center",
    "gap:10px",
    "padding:10px 14px",
    "background:var(--surface2)",
    "border:1px solid var(--red)",
    "border-radius:var(--radius)",
    "margin-bottom:12px",
    "flex-wrap:wrap",
  ].join(";");

  barra.innerHTML = [
    '<span id="scad-bulk-counter" style="font-size:13px;font-weight:700;color:var(--text)">0 selezionati</span>',
    '<button class="btn btn-sm" onclick="toggleSelezionaTuttiBulk()" style="font-size:12px">☑ Seleziona tutti</button>',
    '<button id="btn-scad-bulk-elimina" class="btn btn-sm" onclick="eliminaBulkScadenzario()" disabled',
    '  style="background:var(--red);color:#fff;border-color:var(--red);font-size:12px;opacity:0.5">',
    "🗑️ Elimina selezionati</button>",
    '<span style="flex:1"></span>',
    '<button class="btn btn-sm btn-secondary" onclick="toggleScadBulkMode()" style="font-size:12px">✖ Annulla</button>',
  ].join("");

  const tabella = document.querySelector(
    ".scad-table, #scad-tabella, table.adp-table",
  );
  if (tabella && tabella.parentNode === wrapper) {
    wrapper.insertBefore(barra, tabella);
  } else {
    wrapper.insertBefore(barra, wrapper.firstChild);
  }
}

function _iniettaBotoneTopbar() {
  if (document.getElementById("btn-scad-bulk-toggle")) return;
  const topbarActions = document.getElementById("topbar-actions");
  if (!topbarActions) return;

  const btn = document.createElement("button");
  btn.id = "btn-scad-bulk-toggle";
  btn.className = "btn btn-sm no-print";
  btn.style.cssText =
    "font-size:13px;border:1px solid var(--red);color:var(--red);background:transparent";
  btn.textContent = "☑ Seleziona per eliminare";
  btn.onclick = toggleScadBulkMode;
  topbarActions.appendChild(btn);
}

/**
 * Resetta la tab al suo stato neutro (nessuna selezione) — chiamata all'apertura modal
 */
function resetAddAdpTab() {
  _addAdpTabAttiva = null;
  const panelAdd = document.getElementById("tab-panel-aggiungi");
  const panelDel = document.getElementById("tab-panel-elimina");
  const btnAdd = document.getElementById("tab-add-adp-btn");
  const btnDel = document.getElementById("tab-del-adp-btn");
  if (panelAdd) panelAdd.style.display = "none";
  if (panelDel) panelDel.style.display = "none";
  if (btnAdd) {
    btnAdd.style.background = "var(--surface2)";
    btnAdd.style.color = "var(--text2)";
  }
  if (btnDel) {
    btnDel.style.background = "var(--surface2)";
    btnDel.style.color = "var(--text2)";
  }
}

/**
 * Cambia tab nella modale (chiamata dai pulsanti tab dell'HTML)
 * @param {'aggiungi'|'elimina'} tab
 */
function switchAddAdpTab(tab) {
  _addAdpTabAttiva = tab;

  const panelAdd = document.getElementById("tab-panel-aggiungi");
  const panelDel = document.getElementById("tab-panel-elimina");
  const btnAdd = document.getElementById("tab-add-adp-btn");
  const btnDel = document.getElementById("tab-del-adp-btn");

  if (!panelAdd || !panelDel) return;

  if (tab === "aggiungi") {
    panelAdd.style.display = "";
    panelDel.style.display = "none";
    if (btnAdd) {
      btnAdd.style.background = "var(--accent)";
      btnAdd.style.color = "#fff";
    }
    if (btnDel) {
      btnDel.style.background = "var(--surface2)";
      btnDel.style.color = "var(--text2)";
    }
  } else {
    panelAdd.style.display = "none";
    panelDel.style.display = "";
    if (btnAdd) {
      btnAdd.style.background = "var(--surface2)";
      btnAdd.style.color = "var(--text2)";
    }
    if (btnDel) {
      btnDel.style.background = "var(--red)";
      btnDel.style.color = "#fff";
    }
    // Popola la lista "Elimina" ogni volta che si apre la tab
    const delSearch = document.getElementById("del-adp-search");
    if (delSearch) delSearch.value = "";
    popolaDelAdpList();
  }
}

/**
 * Popola #del-adp-list con gli adempimenti già presenti per
 * il cliente + anno correntemente selezionati.
 */
function filtraDelAdpList() {
  const q = (document.getElementById("del-adp-search")?.value || "")
    .toLowerCase()
    .trim();
  popolaDelAdpList(q);
}
