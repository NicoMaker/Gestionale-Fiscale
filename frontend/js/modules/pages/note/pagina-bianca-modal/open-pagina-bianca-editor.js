// ═══════════════════════════════════════════════════════════════
// PAGINA-BIANCA-MODAL.JS — Modale nuovo/modifica appunto,
//                           salvataggio, eliminazione, esposizioni globali
// Dipende da: pagina-bianca-render.js
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// MODALE NUOVO APPUNTO
// ═══════════════════════════════════════════════════════════════
function openPaginaBiancaEditor(id = null) {
  paginaBiancaEditMode = !!id;
  paginaBiancaCurrentEntry = id;

  if (!state.clienti || state.clienti.length === 0) {
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", (data) => {
      if (data.success) {
        state.clienti = data.data;
        showPaginaBiancaModal();
      }
    });
  } else {
    showPaginaBiancaModal();
  }
}

function showPaginaBiancaModalParte1(ctx10) {
  let modal = document.getElementById("modal-pagina-bianca");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-pagina-bianca";
    modal.className = "modal-overlay";
    modal.innerHTML = `
      <div class="modal modal-lg" style="max-width: 800px;">
        <div class="modal-title">
          <span id="pb-modal-title">✏️ Nuova Nota</span>
        </div>
        <input type="hidden" id="pb-id">
        
        <div class="form-group">
          <label>Tipo Appunto <span class="required-star">*</span></label>
          <div style="display: flex; gap: 16px; margin-top: 8px;">
            <label class="flag-chip" style="cursor: pointer;">
              <input type="radio" name="pb-tipo" value="studio" onchange="onPaginaBiancaTipoChange()">
              <span>🏢 Appunto Studio</span>
            </label>
            <label class="flag-chip" style="cursor: pointer;">
              <input type="radio" name="pb-tipo" value="cliente" onchange="onPaginaBiancaTipoChange()">
              <span>👤 Appunto Cliente</span>
            </label>
          </div>
        </div>

        <div id="pb-cliente-group" class="form-group" style="display: none;">
          <label>Cliente Associato <span class="required-star">*</span></label>
          <div style="position: relative;">
            <input type="text" 
              id="pb-modal-cliente-search" 
              class="input" 
              placeholder="🔍 Cerca cliente..." 
              style="margin-bottom: 4px;"
              oninput="filterModalClientiSelect()">
            <select id="pb-id-cliente" class="select" style="margin-top: 0px; height: 160px; overflow-y: scroll;" size="6">
              <option value="">-- Seleziona un cliente --</option>
              ${state.clienti ? state.clienti.map((c) => `<option value="${c.id}">${escAttr(c.nome)} (${c.tipologia_codice || "-"})</option>`).join("") : ""}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Titolo</label>
          <input type="text" id="pb-titolo" class="input" placeholder="Titolo della nota (opzionale)..." maxlength="200">
        </div>

        <div class="form-group">
          <label>Contenuto</label>
          <textarea id="pb-contenuto" class="input" rows="12" placeholder="Scrivi qui il tuo appunto...&#10;&#10;Puoi usare testo libero, note, promemoria, checklist, ecc." style="font-family: inherit; resize: vertical;"></textarea>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="closeModal('modal-pagina-bianca')">Annulla</button>
          <button class="btn btn-primary" onclick="savePaginaBiancaAppunto()">💾 Salva Appunto</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }

  // Reset form
  document.getElementById("pb-id").value = "";
  document.getElementById("pb-titolo").value = "";
  document.getElementById("pb-contenuto").value = "";

  const modalSearch = document.getElementById("pb-modal-cliente-search");
  if (modalSearch) modalSearch.value = "";

  ctx10.clienteSelect = document.getElementById("pb-id-cliente");
  if (ctx10.clienteSelect) ctx10.clienteSelect.value = "";

  // Reset esplicito radio e gruppo cliente prima di applicare il contesto
  ctx10.radioStudio = document.querySelector(
    'input[name="pb-tipo"][value="studio"]',
  );
  ctx10.radioCliente = document.querySelector(
    'input[name="pb-tipo"][value="cliente"]',
  );
  // Reset di default a "studio" e nascondi gruppo cliente
  if (ctx10.radioStudio) ctx10.radioStudio.checked = true;
  if (ctx10.radioCliente) ctx10.radioCliente.checked = false;
  const clienteGroupReset = document.getElementById("pb-cliente-group");
  if (clienteGroupReset) clienteGroupReset.style.display = "none";

  const pbIdsFiltro = paginaBiancaFilter.id_cliente || [];
  if (paginaBiancaFilter.tipo === "cliente" && pbIdsFiltro.length === 1) {
    if (ctx10.radioCliente) ctx10.radioCliente.checked = true;
    document.getElementById("pb-cliente-group").style.display = "block";
    setTimeout(() => {
      if (ctx10.clienteSelect) ctx10.clienteSelect.value = pbIdsFiltro[0];
      filterModalClientiSelect();
    }, 50);
    document.getElementById("pb-modal-title").textContent =
      "✏️ Nuova Nota Cliente";
  } else if (
    paginaBiancaFilter.tipo === "cliente" &&
    pbIdsFiltro.length !== 1
  ) {
    if (ctx10.radioCliente) ctx10.radioCliente.checked = true;
    document.getElementById("pb-cliente-group").style.display = "block";
    document.getElementById("pb-modal-title").textContent =
      "✏️ Nuova Nota Cliente";
  } else {
    if (ctx10.radioStudio) ctx10.radioStudio.checked = true;
    document.getElementById("pb-cliente-group").style.display = "none";
    document.getElementById("pb-modal-title").textContent =
      "✏️ Nuova Nota Studio";
  }
}
