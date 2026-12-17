function openAppunto(id) {
  socket.emit("get:appunto", { id });
  socket.once("res:appunto", ({ success, data }) => {
    if (!success || !data) return;
    document.getElementById("modal-appunto-title").textContent =
      "Modifica Scadenza Studio";
    document.getElementById("appunto-id").value = data.id;
    document.getElementById("appunto-titolo").value = data.titolo || "";
    document.getElementById("appunto-contenuto").value = data.contenuto || "";
    document.getElementById("appunto-cliente").value = data.id_cliente || "";
    document.getElementById("appunto-scadenza").value =
      formattaDataItaliana(data.data_scadenza) || "";
    document.getElementById("appunto-priorita").value =
      data.priorita || "media";
    setAppuntoStato(data.completato);

    const clienteSel = document.getElementById("appunto-cliente");
    const clienteSearch = document.getElementById("appunto-cliente-search");
    if (clienteSearch) clienteSearch.value = "";
    // Inserisce il campo cerca sopra la select se non esiste ancora
    if (!document.getElementById("appunto-cliente-search") && clienteSel) {
      const searchEl = document.createElement("input");
      searchEl.id = "appunto-cliente-search";
      searchEl.className = "input";
      searchEl.placeholder = "🔍 Cerca cliente...";
      searchEl.style.cssText =
        "margin-bottom:4px;font-size:13px;padding:6px 10px";
      searchEl.setAttribute("oninput", "filterAppuntiModalClientiSelect()");
      clienteSel.parentNode.insertBefore(searchEl, clienteSel);
    }
    if (clienteSel && state.clienti) {
      clienteSel.innerHTML =
        `<option value="">-- Nessuno (appunto generale) --</option>` +
        state.clienti
          .map(
            (c) =>
              `<option value="${c.id}" ${c.id == data.id_cliente ? "selected" : ""}>${escAttr(c.nome)}</option>`,
          )
          .join("");
      Array.from(clienteSel.options).forEach((o) => (o.style.display = ""));
    }

    const scadenzaInput = document.getElementById("appunto-scadenza");
    if (scadenzaInput) {
      setTimeout(() => {
        if (typeof gestisciInputData === "function")
          gestisciInputData(scadenzaInput);
        if (typeof creaDatePicker === "function") creaDatePicker(scadenzaInput);
      }, 100);
    }
    openModal("modal-appunto");
  });
}

function saveAppunto() {
  const id = document.getElementById("appunto-id").value;
  const data = {
    titolo: document.getElementById("appunto-titolo").value.trim(),
    contenuto: document.getElementById("appunto-contenuto").value.trim(),
    id_cliente: document.getElementById("appunto-cliente").value || null,
    data_scadenza:
      daItalianaAISO(document.getElementById("appunto-scadenza").value) || null,
    priorita: document.getElementById("appunto-priorita").value,
    completato: parseInt(
      document.getElementById("appunto-completato")?.value || "0",
    ),
  };
  if (!data.titolo) {
    showNotif("Il titolo è obbligatorio", "error");
    return;
  }
  if (id) {
    data.id = parseInt(id);
    socket.emit("update:appunto", data);
  } else {
    socket.emit("create:appunto", data);
  }
  closeModal("modal-appunto");
}

function deleteAppunto(id) {
  if (confirm("Eliminare questa scadenza studio?"))
    socket.emit("delete:appunto", { id });
}

function toggleAppuntoCompletato(id, completato) {
  socket.emit("toggle:appunto_completato", {
    id,
    completato: completato ? 1 : 0,
  });
}

function openCopiaAppunti() {
  let modal = document.getElementById("modal-copia-appunti");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-copia-appunti";
    modal.className = "modal-overlay";
    modal.innerHTML = `
      <div class="modal modal-sm">
        <div class="modal-title">📋 Copia Scadenze Studio tra Anni</div>
        <div class="infobox" style="margin-bottom:16px">
          Copia tutte le scadenze studio dall'anno di partenza all'anno di destinazione.<br>
          La data di scadenza viene incrementata di un anno.
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Anno di partenza</label>
            <input class="input" id="copia-appunti-da" type="number" value="${new Date().getFullYear() - 1}">
          </div>
          <div class="form-group">
            <label>Anno destinazione</label>
            <input class="input" id="copia-appunti-a" type="number" value="${new Date().getFullYear()}">
          </div>
        </div>
        <div class="form-group">
          <label>Filtra per cliente (opzionale)</label>
          <select class="select" id="copia-appunti-cliente">
            <option value="">-- Tutti i clienti --</option>
            ${state.clienti ? state.clienti.map((c) => `<option value="${c.id}">${escAttr(c.nome)}</option>`).join("") : ""}
          </select>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="closeModal('modal-copia-appunti')">Annulla</button>
          <button class="btn btn-primary" onclick="eseguiCopiaAppunti()">📋 Copia</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }

  const clienteSel = document.getElementById("copia-appunti-cliente");
  if (clienteSel && state.clienti) {
    clienteSel.innerHTML =
      `<option value="">-- Tutti i clienti --</option>` +
      state.clienti
        .map((c) => `<option value="${c.id}">${escAttr(c.nome)}</option>`)
        .join("");
  }

  openModal("modal-copia-appunti");
}
