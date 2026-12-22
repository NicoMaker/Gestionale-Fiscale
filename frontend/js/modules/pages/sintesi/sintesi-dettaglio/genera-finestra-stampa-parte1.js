function _generaFinestraStampaParte1(ctx14) {
  // ---- 1. Preleva tutti i filtri dalla UI ----
  const adpSel = document.getElementById("sint-filtro-adp");
  const selectedAdpIds = adpSel
    ? Array.from(adpSel.selectedOptions || []).map(function (o) {
        return parseInt(o.value);
      })
    : [];

  const clienteSel = document.getElementById("sint-filtro-cliente");
  const filtroClienteIds = clienteSel
    ? Array.from(clienteSel.selectedOptions || []).map(function (o) {
        return parseInt(o.value);
      })
    : [];

  // FILTRO TIPO UTENTE (multi‑select)
  const tipoSel = document.getElementById("sint-filtro-tipo-utente");
  const filtroTipiUtente = tipoSel
    ? Array.from(tipoSel.selectedOptions || []).map(function (o) {
        return o.value;
      })
    : [];

  const searchTerm = (getSharedClienteSearch() || "").toLowerCase();

  // ---- 2. Filtra clienti (attivi, search, cliente specifico, tipi utente) ----
  const clienti = (state.clienti || []).filter(function (c) {
    if (c.attivo === 0 || c.attivo === "0" || c.attivo === false) return false;
    if (filtroClienteIds.length > 0 && filtroClienteIds.indexOf(c.id) === -1)
      return false;
    if (
      filtroTipiUtente.length > 0 &&
      !filtroTipiUtente.includes(c.tipologia_codice)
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
  clienti.sort(function (a, b) {
    return (a.nome || "").localeCompare(b.nome || "", "it", {
      sensitivity: "base",
    });
  });

  // ---- 3. Filtra adempimenti (anno e selezione) ----
  const allDefs = (state.adempimenti || []).filter(function (a) {
    return (
      !a.anno_validita || parseInt(a.anno_validita) === parseInt(state.anno)
    );
  });
  ctx14.columns = selectedAdpIds.length
    ? allDefs.filter(function (a) {
        return selectedAdpIds.indexOf(a.id) !== -1;
      })
    : allDefs;
  ctx14.columns.sort(function (a, b) {
    return (a.nome || "").localeCompare(b.nome || "", "it", {
      sensitivity: "base",
    });
  });

  // ---- 4. Build lookup periodi ----
  const lookup = {};
  (state.sintesiData || []).forEach(function (r) {
    const k = r.cliente_id + "|" + r.id_adempimento;
    if (!lookup[k]) lookup[k] = [];
    lookup[k].push(r);
  });

  // ---- 5. Stato filtri cella ----
  const statoFiltriAttivi = _sintesiStatoFiltriAttivi();

  // ---- 6. Per ogni cliente, costruisci la lista di adempimenti da mostrare ----
  ctx14.clientiDaStampare = [];
  clienti.forEach(function (cliente) {
    const adempimentiCliente = [];
    ctx14.columns.forEach(function (adp) {
      const key = cliente.id + "|" + adp.id;
      const periodi = lookup[key] || [];
      const st = _sintesiStatoCella(periodi);
      if (
        statoFiltriAttivi.length > 0 &&
        statoFiltriAttivi.indexOf(st.kind) === -1
      ) {
        return;
      }
      adempimentiCliente.push({
        adp: adp,
        periodi: periodi,
        stato: st,
      });
    });
    if (adempimentiCliente.length > 0) {
      ctx14.clientiDaStampare.push({
        cliente: cliente,
        adempimenti: adempimentiCliente,
      });
    }
  });

  // ---- 7. Genera HTML per la stampa — VERO FOGLIO DI CALCOLO ----
  ctx14.htmlParts = [];
  ctx14.htmlParts.push(
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Sintesi Adempimenti ' +
      state.anno +
      "</title><style>",
  );
  ctx14.htmlParts.push(
    '@page{size:landscape;margin:10mm 10mm 14mm;@bottom-right{content:"Pagina " counter(page) " di " counter(pages);font-family:Arial,sans-serif;font-size:9px;color:#555}}',
  );
}
