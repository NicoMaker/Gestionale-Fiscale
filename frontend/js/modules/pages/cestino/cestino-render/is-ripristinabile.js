function isRipristinabile(item) {
  return [
    "clienti",
    "adempimenti",
    "appunti",
    "pagina_bianca",
    "adempimenti_cliente",
  ].includes(item.tabella);
}

function renderFiltroTipi() {
  const nessuno = cestinoFiltro.tabelle.size === 0;
  const STILE_ATTIVO =
    "background:var(--accent,#2563eb);color:#fff;border-color:var(--accent,#2563eb);font-weight:600;";
  const STILE_INATTIVO =
    "background:var(--bg);color:var(--text2,#374151);border-color:var(--border,#d1d5db);font-weight:400;";
  const chips = CESTINO_TIPI.map((t) => {
    const attivo = cestinoFiltro.tabelle.has(t.value);
    return `<button
      onclick="toggleFiltroTipo('${t.value}')"
      style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;font-size:12px;border-radius:20px;cursor:pointer;border:1.5px solid;transition:all 0.15s;white-space:nowrap;${attivo ? STILE_ATTIVO : STILE_INATTIVO}"
    >${t.icon} ${t.label}</button>`;
  }).join("");
  const tuttiBtn = `<button
    onclick="resetFiltroTipi()"
    style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;font-size:12px;border-radius:20px;cursor:pointer;border:1.5px solid;transition:all 0.15s;white-space:nowrap;${nessuno ? STILE_ATTIVO : STILE_INATTIVO}"
  >Tutti i tipi</button>`;
  const el = document.getElementById("cestino-filter-chips");
  if (el) el.innerHTML = tuttiBtn + chips;
}

function toggleFiltroTipo(valore) {
  if (cestinoFiltro.tabelle.has(valore)) cestinoFiltro.tabelle.delete(valore);
  else cestinoFiltro.tabelle.add(valore);
  if (cestinoFiltro.tabelle.size === CESTINO_TIPI.length)
    cestinoFiltro.tabelle.clear();
  renderFiltroTipi();
  applyCestinoFiltri();
}

function resetFiltroTipi() {
  cestinoFiltro.tabelle.clear();
  renderFiltroTipi();
  applyCestinoFiltri();
}

function renderCestinoPage() {
  cestinoSelezione.clear();
  cestinoFiltro.tabelle = new Set();
  cestinoFiltro.search = "";

  // ── Avvia ticker: rirenderizza ogni 60s così il badge si aggiorna
  // automaticamente a mezzanotte senza bisogno di refresh manuale
  clearInterval(cestinoTicker);
  cestinoTicker = setInterval(() => {
    if (state.page !== "cestino") {
      clearInterval(cestinoTicker);
      cestinoTicker = null;
      return;
    }
    const container = document.getElementById("cestino-content");
    if (container && cestinoData.length)
      renderCestinoTabella(container, getCestinoDataFiltrato());
  }, 60_000);

  document.getElementById("topbar-actions").innerHTML = `
    <div id="cestino-filter-chips" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"></div>
    <div class="search-wrap" style="width:220px">
      <span class="search-icon">🔍</span>
      <input class="input" id="cestino-search" placeholder="Cerca nel cestino…" oninput="applyCestinoFiltri()" style="font-size:13px">
    </div>
    <button class="btn btn-sm btn-danger no-print" onclick="svuotaCestino()" style="font-size:13px">🗑️ Svuota cestino</button>
  `;
  renderFiltroTipi();

  document.getElementById("content").innerHTML = `
    <div id="cestino-content" style="padding:16px">
      <div class="empty" id="cestino-loading">
        <div class="empty-icon">⏳</div>
        <p>Caricamento cestino…</p>
      </div>
    </div>
  `;

  socket.emit("get:cestino", {});
}

function applyCestinoFiltri() {
  cestinoFiltro.search = document.getElementById("cestino-search")?.value || "";
  socket.emit("get:cestino", {
    search: cestinoFiltro.search || undefined,
  });
}

function getCestinoDataFiltrato() {
  if (cestinoFiltro.tabelle.size === 0) return cestinoData;
  return cestinoData.filter((i) => cestinoFiltro.tabelle.has(i.tabella));
}

function renderCestinoTabellaParte1(ctx6) {
  ctx6.filteredData = ctx6.filteredData || getCestinoDataFiltrato();
  if (!ctx6.filteredData.length) {
    ctx6.container.innerHTML = `
      <div class="empty">
        <div class="empty-icon">🗑️</div>
        <p style="font-size:15px;margin-bottom:6px">Il cestino è vuoto</p>
        <p style="color:var(--text3);font-size:13px">Gli elementi eliminati appariranno qui per 15 giorni prima di essere rimossi definitivamente.</p>
      </div>`;
    return { v: undefined };
  }

  const now = new Date();
  ctx6.oggi = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  ctx6.tuttiSelezionati =
    ctx6.filteredData.length > 0 &&
    ctx6.filteredData.every((i) => cestinoSelezione.has(i.id));
  ctx6.qualcunoSelezionato = cestinoSelezione.size > 0;

  const selezionati = ctx6.filteredData.filter((i) =>
    cestinoSelezione.has(i.id),
  );
  ctx6.selezionatiRipristinabili = selezionati.filter(isRipristinabile);
  ctx6.tuttiRipristinabili = ctx6.filteredData.filter(isRipristinabile);
}
