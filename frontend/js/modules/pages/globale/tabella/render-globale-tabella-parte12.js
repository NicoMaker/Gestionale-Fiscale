function renderGlobaleTabellaParte12(ctx9, ctx8, gIdx) {
  ctx9.g = ctx8.gruppi[gIdx];
  const clientiArray = [];
  for (const cKey in ctx9.g.clienti) {
    if (ctx9.g.clienti.hasOwnProperty(cKey))
      clientiArray.push(ctx9.g.clienti[cKey]);
  }

  ctx9.clientiFiltrati = [];
  for (let cIdx = 0; cIdx < clientiArray.length; cIdx++) {
    const c = clientiArray[cIdx];
    if (!clientePassaFiltroStato(c.periodi, ctx8.filtroClienteStato)) continue;
    if (!clientePassaFiltroTipologie(c)) continue;
    ctx9.clientiFiltrati.push(c);
  }

  if (ctx9.clientiFiltrati.length > 0) ctx8.visAdpSet[ctx9.g.nome] = true;
  for (let vIdx = 0; vIdx < ctx9.clientiFiltrati.length; vIdx++) {
    const vc = ctx9.clientiFiltrati[vIdx];
    ctx8.visClientiSet[vc.id] = true;
    for (let vp = 0; vp < vc.periodi.length; vp++) {
      const vStato = vc.periodi[vp].stato;
      ctx8.visTotale++;
      if (vStato === "completato") ctx8.visComp++;
      else if (vStato === "da_fare") ctx8.visDaF++;
      else if (vStato === "in_corso") ctx8.visInC++;
    }
  }

  ctx9.clientiFiltrati.sort(function (a, b) {
    const primoA = a.periodi && a.periodi[0];
    const isSemplice =
      primoA &&
      !parseInt(primoA.is_contabilita) &&
      !parseInt(primoA.has_rate) &&
      !parseInt(primoA.is_checkbox);

    if (isSemplice) {
      let minDateA = null,
        minDateB = null;
      for (let pi = 0; pi < a.periodi.length; pi++) {
        if (a.periodi[pi].data_scadenza) {
          const d = new Date(a.periodi[pi].data_scadenza);
          if (!minDateA || d < minDateA) minDateA = d;
        }
      }
      for (let pj = 0; pj < b.periodi.length; pj++) {
        if (b.periodi[pj].data_scadenza) {
          const d2 = new Date(b.periodi[pj].data_scadenza);
          if (!minDateB || d2 < minDateB) minDateB = d2;
        }
      }
      if (minDateA && minDateB) {
        if (minDateA - minDateB !== 0) return minDateA - minDateB;
      } else if (minDateA) return -1;
      else if (minDateB) return 1;
    }
    return a.nome.localeCompare(b.nome, "it", { sensitivity: "base" });
  });

  if (ctx9.clientiFiltrati.length === 0) return { c: 1 };

  const allRows = [];
  for (let cfIdx = 0; cfIdx < ctx9.clientiFiltrati.length; cfIdx++) {
    const periodi = ctx9.clientiFiltrati[cfIdx].periodi;
    for (let pIdx = 0; pIdx < periodi.length; pIdx++)
      allRows.push(periodi[pIdx]);
  }
  ctx9.compG = 0;
  for (let arIdx = 0; arIdx < allRows.length; arIdx++) {
    if (allRows[arIdx].stato === "completato") ctx9.compG++;
  }
  ctx9.totG = allRows.length;
  ctx9.pG = ctx9.totG > 0 ? Math.round((ctx9.compG / ctx9.totG) * 100) : 0;

  // ── Colonne del gruppo (unione ordinata dei periodi di TUTTI i clienti:
  //    Gen..Dic / T1..T4 / S1,S2 / Ann.) — così ogni adempimento ha la sua
  //    scheda "foglio di calcolo": clienti in riga, periodi in colonna. ──
  const COL_ORDER = [
    "Gen",
    "Feb",
    "Mar",
    "Apr",
    "Mag",
    "Giu",
    "Lug",
    "Ago",
    "Set",
    "Ott",
    "Nov",
    "Dic",
    "T1",
    "T2",
    "T3",
    "T4",
    "S1",
    "S2",
    "Ann.",
  ];
  const colSetGrp = {};
  for (
    let colScanIdx = 0;
    colScanIdx < ctx9.clientiFiltrati.length;
    colScanIdx++
  ) {
    const colScanPeriodi = ctx9.clientiFiltrati[colScanIdx].periodi;
    for (let colScanP = 0; colScanP < colScanPeriodi.length; colScanP++) {
      colSetGrp[getPeriodoShort(colScanPeriodi[colScanP])] = true;
    }
  }
  ctx9.colsGrp = COL_ORDER.filter(function (k) {
    return colSetGrp[k];
  });
  // fallback: eventuali chiavi periodo non previste nell'ordine standard
  for (const k2 in colSetGrp) {
    if (colSetGrp.hasOwnProperty(k2) && ctx9.colsGrp.indexOf(k2) === -1)
      ctx9.colsGrp.push(k2);
  }

  ctx9.theadColsHtml = "";
}

function renderGlobaleTabellaParte22(ctx9, ctx8, gIdx) {
  for (let thc = 0; thc < ctx9.colsGrp.length; thc++) {
    ctx9.theadColsHtml +=
      '<th class="gxlv-th">' + escAttr(ctx9.colsGrp[thc]) + "</th>";
  }

  ctx9.clientiHtml = "";
}
