function filterAppuntiClientiSelect() {
  const q = (document.getElementById("appunti-search-cliente")?.value || "")
    .toLowerCase()
    .trim();
  const sel = document.getElementById("appunti-filtro-cliente");
  if (!sel) return;
  Array.from(sel.options).forEach((opt) => {
    if (opt.value === "") {
      opt.style.display = "";
      return;
    }
    opt.style.display = opt.text.toLowerCase().includes(q) ? "" : "none";
  });
  // Se la selezione attiva è nascosta, torna a "Tutti" e ricarica
  const cur = sel.options[sel.selectedIndex];
  if (cur && cur.style.display === "none") {
    sel.value = "";
    filterAppunti();
  }
  // Auto-seleziona se rimane solo un risultato
  if (q !== "") {
    const visibili = Array.from(sel.options).filter(
      (o) => o.value !== "" && o.style.display !== "none",
    );
    if (visibili.length === 1 && sel.value === "") {
      sel.value = visibili[0].value;
      filterAppunti();
    }
  }
}

function filterAppuntiModalClientiSelect() {
  const q = (document.getElementById("appunto-cliente-search")?.value || "")
    .toLowerCase()
    .trim();
  const sel = document.getElementById("appunto-cliente");
  if (!sel) return;
  Array.from(sel.options).forEach((opt) => {
    if (opt.value === "") {
      opt.style.display = "";
      return;
    }
    opt.style.display = opt.text.toLowerCase().includes(q) ? "" : "none";
  });
  // Auto-seleziona se rimane solo un risultato
  if (q !== "") {
    const visibili = Array.from(sel.options).filter(
      (o) => o.value !== "" && o.style.display !== "none",
    );
    if (visibili.length === 1 && sel.value === "") {
      sel.value = visibili[0].value;
    }
  }
}

function filterAppunti() {
  const search = document.getElementById("appunti-search")?.value || "";
  const completato =
    document.getElementById("appunti-filtro-completato")?.value || "";
  const priorita =
    document.getElementById("appunti-filtro-priorita")?.value || "tutte";
  const clienteSel = document.getElementById("appunti-filtro-cliente");
  const id_cliente = clienteSel
    ? Array.from(clienteSel.selectedOptions || []).map((o) => o.value)
    : [];
  appuntiFilter = { search, completato, priorita, id_cliente };
  socket.emit("get:appunti", appuntiFilter);
}

function openNuovoAppunto() {
  document.getElementById("modal-appunto-title").textContent =
    "Nuova Scadenza Studio";
  document.getElementById("appunto-id").value = "";
  document.getElementById("appunto-titolo").value = "";
  document.getElementById("appunto-contenuto").value = "";
  document.getElementById("appunto-cliente").value = "";
  document.getElementById("appunto-scadenza").value = "";
  document.getElementById("appunto-priorita").value = "media";
  setAppuntoStato(0);

  const clienteSel = document.getElementById("appunto-cliente");
  const clienteSearch = document.getElementById("appunto-cliente-search");
  if (clienteSearch) clienteSearch.value = "";
  // Inserisce il campo cerca sopra la select se non esiste ancora
  if (!clienteSearch && clienteSel) {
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
        .map((c) => `<option value="${c.id}">${escAttr(c.nome)}</option>`)
        .join("");
    // Ripristina visibilità opzioni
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
}
