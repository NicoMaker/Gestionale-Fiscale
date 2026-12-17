function renderAdempimentiTabella(adempimenti) {
  const scadIcons = {
    annuale: "📅",
    semestrale: "📆",
    trimestrale: "📊",
    mensile: "🗓️",
  };
  const scadFreq = {
    annuale: "1×/anno",
    semestrale: "2×/anno",
    trimestrale: "4×/anno",
    mensile: "12×/anno",
  };
  const scadDesc = {
    annuale: "Scadenza annuale",
    semestrale: "Scadenza semestrale",
    trimestrale: "Scadenza trimestrale",
    mensile: "Scadenza mensile",
  };

  const totAdp = adempimenti.length;
  const totAll = state.adempimenti.length;
  const isFiltrato = totAdp < totAll;

  let html = `<div style="margin-bottom:16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
    <span style="font-size:14px;color:var(--text2)">
      ${isFiltrato ? `<span style="color:var(--yellow)">⚠️ Filtro attivo:</span> ${totAdp} di ${totAll} adempimenti` : `<span style="color:var(--text3)">${totAll} adempimenti totali</span>`}
    </span>
    ${isFiltrato ? `<button class="btn btn-sm btn-primary" onclick="resetAdempimentiFiltri()" style="font-size:12px">⟳ Tutti</button>` : ""}
    <div style="display:flex;align-items:center;gap:8px;margin-left:auto">
      <button class="btn btn-sm btn-secondary" onclick="toggleSelezionaTuttiAdp()" title="Seleziona/Deseleziona tutti" style="font-size:12px">☑️ Seleziona tutti</button>
    </div>
  </div>
  <div id="adp-bulk-toolbar" style="display:none;margin-bottom:12px;padding:10px 14px;background:color-mix(in srgb, var(--red) 7%, transparent);border:1px solid color-mix(in srgb, var(--red) 20%, transparent);border-radius:var(--r-sm);align-items:center;gap:10px;flex-wrap:wrap">
    <span id="adp-bulk-count" style="font-size:13px;color:var(--t2);font-weight:600"></span>
    <button class="btn btn-sm btn-danger" onclick="eliminaAdpSelezionati()">🗑️ Elimina selezionati</button>
    <button class="btn btn-sm btn-secondary" onclick="deselezionaTuttiAdp()">✕ Deseleziona</button>
  </div>`;

  const adempimentiOrdinati = [...adempimenti].sort((a, b) =>
    a.nome.localeCompare(b.nome, "it", { sensitivity: "base" }),
  );

  const cards = adempimentiOrdinati
    .map((a) => {
      const flagsBadges = [];
      if (a.is_contabilita)
        flagsBadges.push(
          `<span class="adp-flag-badge" style="color:#22d3ee;background:#22d3ee15;border-color:#22d3ee33;font-size:11px" title="IVA + Contabilità separati">📊 Cont.</span>`,
        );
      if (a.has_rate)
        flagsBadges.push(
          `<span class="adp-flag-badge" style="color:#34d399;background:#34d39915;border-color:#34d39933;font-size:11px" title="Con rate">💰 Rate</span>`,
        );
      if (a.is_checkbox)
        flagsBadges.push(
          `<span class="adp-flag-badge" style="color:#a78bfa;background:#a78bfa15;border-color:#a78bfa33;font-size:11px" title="Checkbox semplice ✓/✗">☑️ Check</span>`,
        );
      if (a.is_text_only)
        flagsBadges.push(
          `<span class="adp-flag-badge" style="color:#c084fc;background:#c084fc15;border-color:#c084fc33;font-size:11px" title="Solo testo (nessuno stato)">📝 Testo</span>`,
        );
      if (!a.is_contabilita && !a.has_rate && !a.is_checkbox && !a.is_text_only)
        flagsBadges.push(
          `<span class="adp-flag-badge" style="color:#5b8df6;background:#5b8df615;border-color:#5b8df633;font-size:11px" title="Solo data scadenza">📅 Solo Scad.</span>`,
        );

      return `<div class="adp-def-card adp-bulk-card" data-id="${a.id}" title="${escAttr(a.nome)} — ${scadDesc[a.scadenza_tipo] || a.scadenza_tipo}" style="position:relative">
      <div class="adp-def-card-top">
        <div style="display:flex;align-items:center;gap:8px">
          <input type="checkbox" class="adp-bulk-cb" data-id="${a.id}" onchange="aggiornaAdpBulkToolbar()" onclick="event.stopPropagation()" style="width:15px;height:15px;cursor:pointer;accent-color:var(--red);flex-shrink:0" title="Seleziona">
          <div class="adp-def-codice" style="font-size:13px">${a.codice}</div>
        </div>
        <div style="display:flex;gap:5px">
          <button class="btn btn-xs btn-secondary" onclick="editAdpDef(${a.id})" title="Modifica">✏️</button>
          <button class="btn btn-xs btn-danger" onclick="deleteAdpDef(${a.id})" title="Elimina">🗑️</button>
        </div>
      </div>
      <div class="adp-def-nome" style="font-size:15px">${a.nome}</div>
      ${a.descrizione ? `<div class="adp-def-desc" style="font-size:12px">${a.descrizione}</div>` : ""}
      <div class="adp-def-meta">
        <span class="adp-scad-badge" style="font-size:12px" title="${scadDesc[a.scadenza_tipo] || a.scadenza_tipo}">
          <span style="font-size:14px">${scadIcons[a.scadenza_tipo] || "📅"}</span>
          ${a.scadenza_tipo}
          <span style="color:var(--text3);font-size:10px">(${scadFreq[a.scadenza_tipo] || ""})</span>
        </span>
        ${flagsBadges.join("")}
        ${a.anno_validita ? `<span class="adp-flag-badge" style="color:#f59e0b;background:#f59e0b18;border-color:#f59e0b44;font-size:11px" title="Valido solo per l'anno ${a.anno_validita}">📆 Solo ${a.anno_validita}</span>` : ""}
      </div>
    </div>`;
    })
    .join("");

  if (!adempimenti.length) {
    html += `<div class="empty"><div class="empty-icon">📋</div><p style="font-size:15px">Nessun adempimento trovato</p></div>`;
    document.getElementById("content").innerHTML = html;
    return;
  }

  html += `<div class="adp-def-grid-flat">${cards}</div>`;
  document.getElementById("content").innerHTML = html;
}

// ─── MODAL ADEMPIMENTO DEF ────────────────────────────────────
function openNuovoAdpDef() {
  setTxt("modal-adp-def-title", "Nuovo Adempimento");
  setVal("adp-def-id", "");
  setVal("adp-def-codice", "");
  setVal("adp-def-nome", "");
  setVal("adp-def-desc", "");
  setVal("adp-def-scadenza", "annuale");

  const sempliceRadio = document.getElementById("adp-def-semplice");
  const contRadio = document.getElementById("adp-def-contabilita");
  const rateRadio = document.getElementById("adp-def-rate");
  const checkRadio = document.getElementById("adp-def-checkbox");
  const textRadio = document.getElementById("adp-def-textonly");

  if (sempliceRadio) sempliceRadio.checked = true;
  if (contRadio) contRadio.checked = false;
  if (rateRadio) rateRadio.checked = false;
  if (checkRadio) checkRadio.checked = false;
  if (textRadio) textRadio.checked = false;

  setDisplay("sect-rate-labels", "none");
  setVal("adp-rate-l1", "Saldo");
  setVal("adp-rate-l2", "1° Acconto");
  setVal("adp-rate-l3", "2° Acconto");
  setVal("adp-def-anno-validita", "");
  openModal("modal-adp-def");
}
