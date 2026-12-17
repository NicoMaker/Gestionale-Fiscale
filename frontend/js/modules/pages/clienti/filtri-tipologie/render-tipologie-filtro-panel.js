// ─── RENDER PANNELLO ──────────────────────────────────────────
function renderTipologieFiltroPanel() {
  const data = _getTipologiePercorsiData();
  const cfg = _cfg();
  const ivaPer = cfg.periodicitaIva || [];
  const annPer = cfg.periodicitaAnnuale || [];
  const allKeys = _getAllKeys();
  const totalKeys = allKeys.length;
  // ── Counter: mostra numero effettivo solo se parziale ─────
  const activeCount = _filtroManualeNessuno ? 0 : _activeFiltroKeys.size;
  const isAll = !_filtroManualeNessuno && activeCount === totalKeys;
  const isNone = _filtroManualeNessuno || activeCount === 0;
  // Badge numerico: visibile solo se parziale (né tutto né niente)
  const showBadge = !isAll && !isNone;
  const badgeNum = isNone ? "" : isAll ? "" : activeCount;

  let html = `<div class="tip-filtro-panel" id="tip-filtro-panel">
    <div class="tip-filtro-header">
      <span style="font-size:12px;font-weight:700;color:var(--t2);text-transform:uppercase;letter-spacing:.06em">🏷️ Filtra per Tipologia</span>
      <span style="font-size:11px;color:var(--t3);margin-left:4px">(${isNone ? 0 : isAll ? totalKeys : activeCount}/${totalKeys} selezionati)</span>
      <div style="display:flex;gap:6px;align-items:center;margin-left:auto">
        <button class="tip-btn-all"  onclick="event.stopPropagation(); selezionaTuttiTipFiltro(event)"   title="Seleziona tutto">✦ Tutti</button>
        <button class="tip-btn-none" onclick="event.stopPropagation(); deselezionaTuttiTipFiltro(event)" title="Deseleziona tutto">✕ Nessuno</button>
      </div>
    </div>
    <div class="tip-filtro-body">`;

  Object.entries(data).forEach(([tipCod, tip]) => {
    const allSelected = !isNone && _isTipCodAllSelected(tipCod);
    const someSelected =
      !isNone &&
      tip.percorsi.some((p) => {
        const perList = p.isForf
          ? annPer.map((x) => x.value)
          : p.hasPer
            ? ivaPer.map((x) => x.value)
            : [""];
        return perList.some((per) =>
          _activeFiltroKeys.has(_buildFiltroKey(tipCod, p.col2, p.col3, per)),
        );
      });

    html += `<div class="tip-gruppo">
      <div class="tip-gruppo-header" onclick="event.stopPropagation(); toggleTipologiaGruppo(event,'${tipCod}')"
           style="border-color:${tip.color}44;background:${tip.color}0d">
        <span class="tip-gruppo-badge" style="background:${tip.color}22;color:${tip.color};border-color:${tip.color}44">${tip.icon} ${tipCod}</span>
        <span class="tip-gruppo-desc">${tip.desc}</span>
        <span class="tip-gruppo-selall" style="color:${tip.color}" title="Seleziona/deseleziona tutto ${tipCod}">
          ${allSelected ? "✦ tutti" : someSelected ? "◐ parz." : "☐ nessuno"}
        </span>
      </div>
      <div class="tip-percorsi-grid">`;

    tip.percorsi.forEach((p) => {
      const perList = p.isForf
        ? annPer
        : p.hasPer
          ? ivaPer
          : [{ value: "", color: "" }];
      perList.forEach((perObj) => {
        const per = typeof perObj === "string" ? perObj : perObj.value || "";
        const perColor = typeof perObj === "object" ? perObj.color || "" : "";
        const key = _buildFiltroKey(tipCod, p.col2, p.col3, per);
        const isActive = !isNone && _activeFiltroKeys.has(key);

        let labelParts = [];
        if (p.col2) labelParts.push(p.col2);
        if (p.col3) labelParts.push(p.col3);
        const label = labelParts.join(" · ") || tipCod;

        const perIcon =
          per === "mensile"
            ? "📅"
            : per === "trimestrale"
              ? "📆"
              : per === "annuale"
                ? "🗓️"
                : "";

        html += `<button
          class="tip-percorso-chip${isActive ? " tip-active" : ""}"
          onclick="event.stopPropagation(); toggleFiltroPercorso(event,'${tipCod}','${p.col2 || ""}','${p.col3 || ""}','${per}')"
          style="${isActive ? `background:${tip.color}22;border-color:${tip.color};color:${tip.color}` : ""}"
          title="${p.codice}">
          <span class="tip-chip-codice">${p.codice}</span>
          <span class="tip-chip-label">${label}</span>
          ${per ? `<span class="tip-chip-per" style="color:${perColor};background:${perColor}18;border-color:${perColor}44">${perIcon} ${per}</span>` : ""}
        </button>`;
      });
    });

    html += `</div></div>`;
  });

  html += `</div></div>`;
  return html;
}

// ─── TOGGLE PANNELLO ──────────────────────────────────────────
function toggleTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _tipFiltroPanelOpen = !_tipFiltroPanelOpen;
  salvaFiltriSuStorage(); // Salva lo stato del pannello
  _aggiornaTipFiltroPanelVisibility();
}

function closeTipFiltroPanel(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _tipFiltroPanelOpen = false;
  salvaFiltriSuStorage(); // Salva lo stato del pannello
  _aggiornaTipFiltroPanelVisibility();
}

function _aggiornaTipFiltroPanelVisibility() {
  const container = document.getElementById("tip-filtro-container");
  const headerRow = document.getElementById("tip-filtro-header-row");
  if (!container) return;
  container.style.display = _tipFiltroPanelOpen ? "block" : "none";
  if (headerRow) {
    const btn = headerRow.querySelector(".tip-filtro-toggle-btn");
    if (btn) {
      btn.innerHTML = _tipFiltroPanelOpen
        ? `<button class="btn btn-xs btn-secondary" onclick="closeTipFiltroPanel(event)">✕ Chiudi</button>`
        : `<button class="btn btn-xs btn-secondary" onclick="toggleTipFiltroPanel(event)">▼ Espandi</button>`;
    }
  }
}
