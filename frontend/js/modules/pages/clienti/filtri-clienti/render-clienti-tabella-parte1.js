function renderClientiTabellaParte1(ctx7) {
  ctx7.col2Map = {
    privato: "Privato",
    ditta: "Ditta Ind.",
    socio: "Socio",
    professionista: "Prof.",
  };
  ctx7.col3Map = {
    ordinario: "Ord.",
    semplificato: "Sempl.",
    forfettario: "Forf.",
    ordinaria: "Ord.",
    semplificata: "Sempl.",
  };
  ctx7.periodicitaMap = {
    mensile: "Mensile",
    trimestrale: "Trimestrale",
    annuale: "Annuale",
  };

  ctx7.currentAnno =
    parseInt(document.getElementById("filter-anno")?.value) ||
    new Date().getFullYear();
  const allKeys = _getAllKeys();
  const isAll =
    !_filtroManualeNessuno && _activeFiltroKeys.size === allKeys.length;
  ctx7.isNone = _filtroManualeNessuno || _activeFiltroKeys.size === 0;
  const activeCount = ctx7.isNone ? 0 : _activeFiltroKeys.size;
  const totalKeys = allKeys.length;

  // ⭐ NON RIPRISTINIAMO PIÙ LA RICERCA: il campo viene gestito dalla topbar

  ctx7.filterBar = `
    <div class="filtri-avanzati no-print" style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;align-items:center;padding:12px 16px;background:var(--surface2);border-radius:var(--r-sm);">
      <span style="font-size:11px;color:var(--text3);font-weight:700;">📅 Anno:</span>
      <select id="filter-anno" class="select" style="width:110px" onchange="applyClientiFiltri()" title="Filtra per anno">
        ${buildAnniOptions(ctx7.currentAnno)}
      </select>
      <button class="btn btn-sm btn-primary" onclick="resetClientiFiltri()" style="margin-left:auto">⟳ Reset</button>
    </div>

    <div style="margin-bottom:16px">
      <div id="tip-filtro-header-row" style="display:flex;align-items:center;gap:10px;margin-bottom:6px;padding:10px 14px;background:var(--s2);border:1px solid var(--b0);border-radius:var(--r-sm);">
        <span style="font-size:12px;font-weight:700;color:var(--t2);text-transform:uppercase;letter-spacing:.06em">🏷️ Filtro Tipologie</span>
        <span id="tip-filtro-count" style="display:${ctx7.isNone ? "inline-flex" : !isAll ? "inline-flex" : "none"};align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;background:${ctx7.isNone ? "var(--red)" : "var(--accent)"};color:#fff;border-radius:10px;font-size:11px;font-weight:700">${ctx7.isNone ? "0" : activeCount}</span>
        ${ctx7.isNone ? `<span style="font-size:11px;color:var(--red);font-weight:700">⚠️ Nessuno selezionato</span>` : ""}
        <div class="tip-filtro-toggle-btn" style="margin-left:auto" onclick="event.stopPropagation()">
          ${
            _tipFiltroPanelOpen
              ? `<button class="btn btn-xs btn-secondary" onclick="closeTipFiltroPanel(event)">✕ Chiudi</button>`
              : `<button class="btn btn-xs btn-secondary" onclick="toggleTipFiltroPanel(event)">▼ Espandi</button>`
          }
        </div>
      </div>
      <div id="tip-filtro-container" style="display:${_tipFiltroPanelOpen ? "block" : "none"}">
        ${renderTipologieFiltroPanel()}
      </div>
    </div>`;

  ctx7.tableRows = "";
}
