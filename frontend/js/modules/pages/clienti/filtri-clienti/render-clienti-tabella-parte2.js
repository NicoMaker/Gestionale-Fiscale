function renderClientiTabellaParte2(ctx7) {
  if (!ctx7.clienti || ctx7.clienti.length === 0) {
    if (ctx7.isNone) {
      ctx7.tableRows = `<tr><td colspan="5"><div class="empty"><div class="empty-icon">🏷️</div><p>Nessun filtro selezionato — clicca <strong>✦ Tutti</strong> per vedere tutti i clienti</p></div></td></tr>`;
    } else {
      ctx7.tableRows = `<tr><td colspan="5"><div class="empty"><div class="empty-icon">👥</div><p>Nessun cliente trovato per l'anno ${ctx7.currentAnno}</p></div></td></tr>`;
    }
  } else {
    ctx7.tableRows = ctx7.clienti
      .map((c) => {
        const tipColor =
          c.tipologia_colore || getTipologiaColor(c.tipologia_codice);
        const avatar = getAvatar(c.nome);
        const sottotipoLabel = c.sottotipologia_nome || "";
        const tipInfo = TIPOLOGIE_INFO[c.tipologia_codice] || {};
        const tipBadge = `<span class="badge b-${(c.tipologia_codice || "").toLowerCase()}"
        style="background:${tipColor}22;color:${tipColor};border:1px solid ${tipColor}44;font-size:12px"
        title="${tipInfo.desc || c.tipologia_codice}">${tipInfo.icon || ""} ${c.tipologia_codice || "-"}</span>`;

        let colBadges = "";
        if (c.col2_value)
          colBadges += `<span class="badge-info" style="font-size:11px">📁 ${ctx7.col2Map[c.col2_value] || c.col2_value}</span>`;
        if (c.col3_value)
          colBadges += `<span class="badge-info" style="font-size:11px">⚙️ ${ctx7.col3Map[c.col3_value] || c.col3_value}</span>`;
        if (c.periodicita && c.col2_value !== "privato")
          colBadges += `<span class="badge-per" style="font-size:11px">📅 ${ctx7.periodicitaMap[c.periodicita] || c.periodicita}</span>`;

        const configInfo =
          c.config_anno && c.config_anno !== ctx7.currentAnno
            ? `<div style="font-size:9px;color:var(--yellow);margin-top:3px" title="Configurazione ereditata dal ${c.config_anno}">📌 eredita ${c.config_anno}</div>`
            : "";

        const cfLine = c.codice_fiscale
          ? `<div style="font-size:11px;color:var(--t2);margin-top:2px">CF: ${escAttr(c.codice_fiscale)}</div>`
          : "";
        const pivaLine = c.partita_iva
          ? `<div style="font-size:11px;color:var(--t2);margin-top:0px">P.IVA: ${escAttr(c.partita_iva)}</div>`
          : "";
        const emptyLine =
          !c.codice_fiscale && !c.partita_iva
            ? `<div style="font-size:11px;color:var(--t2);margin-top:2px">—</div>`
            : "";

        return `<tr class="clickable clienti-bulk-row" data-id="${c.id}" onclick="showClienteDettaglio(${c.id})" style="cursor:pointer">
        <td class="no-print" style="padding:12px 10px 12px 16px;width:36px" onclick="event.stopPropagation()">
          <input type="checkbox" class="clienti-bulk-cb" data-id="${c.id}" onchange="aggiornaClientiBulkToolbar()" style="width:16px;height:16px;cursor:pointer;accent-color:var(--red)">
        </td>
        <td style="padding:12px 16px">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="cliente-avatar-sm" style="background:${tipColor}22;border-color:${tipColor};color:${tipColor};width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:10px;font-weight:800;font-size:${avatarFontSize(avatar, 13)}">${avatar}</div>
            <div>
              <div style="font-weight:700;font-size:15px">${escAttr(c.nome)}</div>
              ${cfLine}
              ${pivaLine}
              ${emptyLine}
              ${configInfo}
            </div>
          </div>
        </td>
        <td style="padding:12px 16px">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">${tipBadge} ${colBadges}</div>
          ${sottotipoLabel ? `<div style="font-size:10px;color:var(--t3);margin-top:4px">🏷️ ${sottotipoLabel}</div>` : ""}
        </td>
        <td style="padding:12px 16px;color:var(--t2);font-size:13px">${c.email || "—"}</td>
        <td class="no-print" style="padding:12px 16px;white-space:nowrap">
          <div style="display:flex;gap:6px;flex-wrap:wrap" onclick="event.stopPropagation()">
            <button class="btn btn-xs btn-secondary" onclick="editCliente(${c.id})"    title="Modifica">✏️</button>
            <button class="btn btn-xs btn-success"   onclick="goScadenzario(${c.id})"  title="Scadenzario">📅</button>
            <button class="btn btn-xs btn-purple"    onclick="openPaginaBiancaPerCliente(${c.id}, '${escAttr(c.nome)}')" title="Appunti per questo cliente">📄</button>
            <button class="btn btn-xs btn-danger"    onclick="deleteCliente(${c.id})"  title="Elimina">🗑️</button>
          </div>
        </td>
      </tr>`;
      })
      .join("");
  }

  const html = `${ctx7.filterBar}
    <div class="table-wrap">
      <div class="table-header no-print" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h3>Clienti <span class="count-chip">${ctx7.clienti ? ctx7.clienti.length : 0}</span></h3>
        <div id="clienti-bulk-toolbar" style="display:none;margin-left:auto;display:none;align-items:center;gap:8px">
          <span id="clienti-bulk-count" style="font-size:13px;color:var(--t2);font-weight:600"></span>
          <button class="btn btn-sm btn-danger" onclick="eliminaClientiSelezionati()">🗑️ Elimina selezionati</button>
          <button class="btn btn-sm btn-secondary" onclick="deselezionaTuttiClienti()">✕ Deseleziona</button>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="background:var(--s2);border-bottom:1px solid var(--b0)">
            <th class="no-print" style="padding:12px 10px 12px 16px;width:36px">
              <input type="checkbox" id="clienti-select-all" onchange="toggleSelezionaTuttiClienti(this)" style="width:16px;height:16px;cursor:pointer;accent-color:var(--red)" title="Seleziona tutti">
            </th>
            <th style="text-align:left;padding:12px 16px;font-size:12px;color:var(--t2)">Cliente</th>
            <th style="text-align:left;padding:12px 16px;font-size:12px;color:var(--t2)">Classificazione ${ctx7.currentAnno}</th>
            <th style="text-align:left;padding:12px 16px;font-size:12px;color:var(--t2)">Email</th>
            <th style="text-align:left;padding:12px 16px;font-size:12px;color:var(--t2)" class="no-print">Azioni</th>
          </tr>
        </thead>
        <tbody>${ctx7.tableRows}</tbody>
      </table>
    </div>`;

  document.getElementById("content").innerHTML = html;
}

function renderClientiTabella(clienti) {
  const ctx7 = { clienti: clienti };
  renderClientiTabellaParte1(ctx7);
  renderClientiTabellaParte2(ctx7);
}

// ── BULK CLIENTI ────────────────────────────────────────────────
function aggiornaClientiBulkToolbar() {
  const cbs = document.querySelectorAll(".clienti-bulk-cb:checked");
  const toolbar = document.getElementById("clienti-bulk-toolbar");
  const countEl = document.getElementById("clienti-bulk-count");
  const selAll = document.getElementById("clienti-select-all");
  const allCbs = document.querySelectorAll(".clienti-bulk-cb");
  if (!toolbar) return;
  const n = cbs.length;
  if (n > 0) {
    toolbar.style.display = "flex";
    countEl.textContent = n + (n === 1 ? " selezionato" : " selezionati");
  } else {
    toolbar.style.display = "none";
  }
  if (selAll) {
    selAll.checked = n > 0 && n === allCbs.length;
    selAll.indeterminate = n > 0 && n < allCbs.length;
  }
}

function toggleSelezionaTuttiClienti(cb) {
  document.querySelectorAll(".clienti-bulk-cb").forEach((el) => {
    el.checked = cb.checked;
  });
  aggiornaClientiBulkToolbar();
}
