function renderAppuntiTabella(appunti) {
  console.log(
    "📊 renderAppuntiTabella chiamata con",
    appunti?.length,
    "appunti",
  );
  const content = document.getElementById("content");
  if (!content) return;

  const prioritaIcon = { alta: "🔴", media: "🟡", bassa: "🟢" };
  const prioritaLabel = { alta: "Alta", media: "Media", bassa: "Bassa" };

  if (!appunti || appunti.length === 0) {
    content.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📝</div>
        <p>Nessuna scadenza studio trovata</p>
        <button class="btn btn-primary" onclick="openNuovoAppunto()" style="margin-top:12px">+ Crea prima scadenza</button>
      </div>`;
    return;
  }

  const rows = appunti
    .map(
      (a) => `
    <tr class="clickable appunti-bulk-row" data-id="${a.id}" onclick="openAppunto(${a.id})" style="cursor:pointer">
      <td class="no-print" style="padding:12px 10px 12px 16px;width:36px" onclick="event.stopPropagation()">
        <input type="checkbox" class="appunti-bulk-cb" data-id="${a.id}" onchange="aggiornaAppuntiBulkToolbar()" style="width:16px;height:16px;cursor:pointer;accent-color:var(--red)">
      </td>
      <td style="padding:12px 16px">
        <div style="display:flex;align-items:center;gap:8px">
          ${appuntoStatoIcon(a.completato, 26)}
          <div>
            <div style="font-weight:700">${escAttr(a.titolo)}</div>
            <div style="font-size:12px;color:var(--text3);margin-top:2px">${a.contenuto ? (a.contenuto.length > 60 ? a.contenuto.substring(0, 60) + "..." : a.contenuto) : ""}</div>
          </div>
        </div>
      </td>
      <td style="padding:12px 16px">${a.cliente_nome ? `<span class="badge b-${(a.cliente_nome?.charAt(0) || "").toLowerCase()}">👤 ${a.cliente_nome}</span>` : `<span class="badge-info">📌 Generale</span>`}</td>
      <td style="padding:12px 16px"><span class="badge-info" style="background:${prioritaIcon[a.priorita]}20;border-color:${prioritaIcon[a.priorita]}40">${prioritaIcon[a.priorita]} ${prioritaLabel[a.priorita]}</span></td>
      <td style="padding:12px 16px;font-family:var(--mono);font-size:12px">${a.data_scadenza ? formattaDataItaliana(a.data_scadenza) : "—"}</td>
      <td class="no-print" style="padding:12px 16px;white-space:nowrap" onclick="event.stopPropagation()">
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button class="btn btn-xs btn-success" onclick="toggleAppuntoCompletato(${a.id}, ${!a.completato})" title="${a.completato ? "Segna da fare" : "Segna completato"}"><span class="st-act">${appuntoStatoIcon(!a.completato, 18)}</span></button>
          <button class="btn btn-xs btn-secondary" onclick="openAppunto(${a.id})" title="Modifica">✏️</button>
          ${a.id_cliente ? `<button class="btn btn-xs" onclick="event.stopPropagation();editCliente(${a.id_cliente})" title="Modifica cliente" style="border:1px solid var(--accent);color:var(--accent);background:transparent">👤 Cliente</button>` : ""}
          <button class="btn btn-xs btn-danger" onclick="deleteAppunto(${a.id})" title="Elimina">🗑️</button>
        </div>
      </td>
    </tr>
  `,
    )
    .join("");

  content.innerHTML = `
    <div class="table-wrap">
      <div class="table-header no-print" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h3>Scadenze Studio <span class="count-chip">${appunti.length}</span></h3>
        <div id="appunti-bulk-toolbar" style="display:none;margin-left:auto;align-items:center;gap:8px;flex-wrap:wrap">
          <span id="appunti-bulk-count" style="font-size:13px;color:var(--t2);font-weight:600"></span>
          <button class="btn btn-sm btn-danger" onclick="eliminaAppuntiSelezionati()">🗑️ Elimina selezionati</button>
          <button class="btn btn-sm btn-secondary" onclick="deselezionaTuttiAppunti()">✕ Deseleziona</button>
        </div>
      </div>
      <div class="table-scroll-wrap">
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:var(--s2);border-bottom:1px solid var(--b0)">
              <th class="no-print" style="padding:12px 10px 12px 16px;width:36px">
                <input type="checkbox" id="appunti-select-all" onchange="toggleSelezionaTuttiAppunti(this)" style="width:16px;height:16px;cursor:pointer;accent-color:var(--red)" title="Seleziona tutti">
              </th>
              <th style="text-align:left;padding:12px 16px">Scadenza Studio</th>
              <th style="text-align:left;padding:12px 16px">Cliente</th>
              <th style="text-align:left;padding:12px 16px">Priorità</th>
              <th style="text-align:left;padding:12px 16px">Scadenza</th>
              <th style="text-align:left;padding:12px 16px" class="no-print">Azioni</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

// ── BULK SCADENZE STUDIO ─────────────────────────────────────
function aggiornaAppuntiBulkToolbar() {
  const cbs = document.querySelectorAll(".appunti-bulk-cb:checked");
  const toolbar = document.getElementById("appunti-bulk-toolbar");
  const countEl = document.getElementById("appunti-bulk-count");
  const selAll = document.getElementById("appunti-select-all");
  const allCbs = document.querySelectorAll(".appunti-bulk-cb");
  if (!toolbar) return;
  const n = cbs.length;
  if (n > 0) {
    toolbar.style.display = "flex";
    countEl.textContent = n + (n === 1 ? " selezionata" : " selezionate");
  } else {
    toolbar.style.display = "none";
  }
  if (selAll) {
    selAll.checked = n > 0 && n === allCbs.length;
    selAll.indeterminate = n > 0 && n < allCbs.length;
  }
}

function toggleSelezionaTuttiAppunti(cb) {
  document.querySelectorAll(".appunti-bulk-cb").forEach((el) => {
    el.checked = cb.checked;
  });
  aggiornaAppuntiBulkToolbar();
}

function deselezionaTuttiAppunti() {
  document.querySelectorAll(".appunti-bulk-cb").forEach((el) => {
    el.checked = false;
  });
  const selAll = document.getElementById("appunti-select-all");
  if (selAll) {
    selAll.checked = false;
    selAll.indeterminate = false;
  }
  aggiornaAppuntiBulkToolbar();
}

function eliminaAppuntiSelezionati() {
  const cbs = document.querySelectorAll(".appunti-bulk-cb:checked");
  if (cbs.length === 0) return;
  const ids = Array.from(cbs).map((cb) => parseInt(cb.dataset.id));
  if (
    !confirm(
      `Eliminare ${ids.length} scadenz${ids.length === 1 ? "a" : "e"} selezionat${ids.length === 1 ? "a" : "e"}?`,
    )
  )
    return;
  if (typeof socket === "undefined") return;
  socket.emit("delete:appunti:bulk", { ids });
  socket.once("res:delete:appunti:bulk", () => {
    deselezionaTuttiAppunti();
  });
}

window.aggiornaAppuntiBulkToolbar = aggiornaAppuntiBulkToolbar;

window.toggleSelezionaTuttiAppunti = toggleSelezionaTuttiAppunti;

window.deselezionaTuttiAppunti = deselezionaTuttiAppunti;

window.eliminaAppuntiSelezionati = eliminaAppuntiSelezionati;
