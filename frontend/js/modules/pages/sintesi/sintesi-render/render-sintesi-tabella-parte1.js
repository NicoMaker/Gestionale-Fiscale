function renderSintesiTabellaParte1(ctx15) {
  if (state.page !== "sintesi") return { v: undefined };
  ctx15.container = document.getElementById("content");
  if (!ctx15.container) return { v: undefined };

  if (!state.clienti || !state.adempimenti || !state.sintesiData) {
    ctx15.container.innerHTML =
      '<div class="empty"><div class="empty-icon">⏳</div><p style="font-size:15px">Caricamento dati…</p></div>';
    return { v: undefined };
  }

  // ─── Colonne (adempimenti) ───────────────────────────────────
  const adpSel = document.getElementById("sint-filtro-adp");
  const selectedIds = adpSel
    ? Array.from(adpSel.selectedOptions || []).map(function (o) {
        return parseInt(o.value);
      })
    : [];
  const allDefs = (state.adempimenti || []).filter(function (a) {
    return (
      !a.anno_validita || parseInt(a.anno_validita) === parseInt(state.anno)
    );
  });
  ctx15.columns = selectedIds.length
    ? allDefs.filter(function (a) {
        return selectedIds.indexOf(a.id) !== -1;
      })
    : allDefs;
  ctx15.columns = ctx15.columns.slice().sort(function (a, b) {
    return (a.nome || "").localeCompare(b.nome || "", "it", {
      sensitivity: "base",
    });
  });

  // ─── Build lookup ─────────────────────────────────────────────
  ctx15.lookup = {};
  (state.sintesiData || []).forEach(function (r) {
    const k = r.cliente_id + "|" + r.id_adempimento;
    if (!ctx15.lookup[k]) ctx15.lookup[k] = [];
    ctx15.lookup[k].push(r);
  });

  // ─── Righe (clienti) ──────────────────────────────────────────
  const searchTerm = (getSharedClienteSearch() || "").toLowerCase();
  ctx15.clienti = (state.clienti || []).filter(function (c) {
    if (c.attivo === 0 || c.attivo === "0" || c.attivo === false) return false;
    if (
      _sintesiClienteFiltro.length > 0 &&
      _sintesiClienteFiltro.indexOf(c.id) === -1
    )
      return false;
    // FILTRO MULTI‑TIPO: se l'array non è vuoto, il cliente deve avere un codice incluso
    if (
      _sintesiTipiUtenteFiltro.length > 0 &&
      !_sintesiTipiUtenteFiltro.includes(c.tipologia_codice)
    )
      return false;
    if (searchTerm) {
      const nome = (c.nome || "").toLowerCase();
      const cf = (c.codice_fiscale || "").toLowerCase();
      const piva = (c.partita_iva || "").toLowerCase();
      if (
        nome.indexOf(searchTerm) === -1 &&
        cf.indexOf(searchTerm) === -1 &&
        piva.indexOf(searchTerm) === -1
      )
        return false;
    }
    return true;
  });
  ctx15.clienti = ctx15.clienti.slice().sort(function (a, b) {
    return (a.nome || "").localeCompare(b.nome || "", "it", {
      sensitivity: "base",
    });
  });

  // ─── Calcola stato per ogni cliente+adempimento ──────────────
  ctx15.statiClienti = {};
  const stats = { done: 0, partial: 0, todo: 0, na: 0 };

  ctx15.clienti.forEach(function (c) {
    ctx15.statiClienti[c.id] = {};
    ctx15.columns.forEach(function (a) {
      const key = c.id + "|" + a.id;
      const st = _sintesiStatoCella(ctx15.lookup[key] || []);
      ctx15.statiClienti[c.id][a.id] = st;
      stats[st.kind] = (stats[st.kind] || 0) + 1;
    });
  });

  // ─── FILTRO STATO: mostra clienti con ALMENO una cella corrispondente ──
  ctx15.statoFiltriAttivi = _sintesiStatoFiltriAttivi();
  ctx15.clientiVisibili = ctx15.clienti;

  if (ctx15.statoFiltriAttivi.length > 0) {
    ctx15.clientiVisibili = ctx15.clienti.filter(function (c) {
      for (let j = 0; j < ctx15.columns.length; j++) {
        const a = ctx15.columns[j];
        const st = ctx15.statiClienti[c.id][a.id];
        if (st && ctx15.statoFiltriAttivi.indexOf(st.kind) !== -1) {
          return true;
        }
      }
      return false;
    });
  }

  // ─── Calcola statistiche ──────────────────────────────────────
  ctx15.doneCells = stats.done || 0;
  ctx15.naCells = stats.na || 0;
  ctx15.partialCells = stats.partial || 0;
  ctx15.todoCells = stats.todo || 0;

  const baseCalc = ctx15.doneCells + ctx15.partialCells + ctx15.todoCells;
  ctx15.percCompletato =
    baseCalc > 0 ? Math.round((ctx15.doneCells / baseCalc) * 100) : 0;

  ctx15.clientiCountLabel =
    ctx15.statoFiltriAttivi.length > 0 &&
    ctx15.clientiVisibili.length !== ctx15.clienti.length
      ? ctx15.clientiVisibili.length + " di " + ctx15.clienti.length
      : String(ctx15.clienti.length);
}
