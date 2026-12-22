function renderGlobaleTabellaParte1(ctx8) {
  const filtroClienteStatoEl = document.getElementById(
    "glob-filtro-cliente-stato",
  );
  ctx8.filtroClienteStato = filtroClienteStatoEl
    ? filtroClienteStatoEl.value
    : "";

  // ⬇️ RIMOSSO searchTerm (non più presente)
  ctx8.selectedClienteIds =
    state.globaleSelectedClienti && state.globaleSelectedClienti.length
      ? state.globaleSelectedClienti.map(function (id) {
          return parseInt(id);
        })
      : [];

  ctx8.data = [];
  for (let i = 0; i < ctx8.rawData.length; i++) {
    const r = ctx8.rawData[i];
    if (
      ctx8.selectedClienteIds.length &&
      ctx8.selectedClienteIds.indexOf(r.cliente_id) === -1
    )
      continue;
    // ⬇️ RIMOSSO il filtro per searchTerm
    ctx8.data.push(r);
  }

  const activeFiltroKeys = _getActiveFiltroKeys();
  const allKeysArr =
    typeof window._getAllKeys === "function" ? window._getAllKeys() : [];
  ctx8.isNone = _isManualNessuno() || activeFiltroKeys.size === 0;
  const isAll = !ctx8.isNone && activeFiltroKeys.size === allKeysArr.length;
  ctx8.tipFiltroIsNone = ctx8.isNone;
  ctx8.hasFiltroTipologie = !isAll;

  ctx8.tipFiltroCountDisplay = ctx8.isNone
    ? "0"
    : isAll
      ? ""
      : activeFiltroKeys.size;
  ctx8.showTipBadge = ctx8.isNone || (!isAll && activeFiltroKeys.size > 0);

  const adpSel = document.getElementById("glob-filtro-adp");
  ctx8.adpFiltroAttivi = adpSel
    ? Array.from(adpSel.selectedOptions || []).map(function (o) {
        return o.value;
      })
    : [];

  if (
    state.globalePreFiltroAdp &&
    state.globalePreFiltroAdp !== "" &&
    ctx8.adpFiltroAttivi.length === 0
  ) {
    ctx8.adpFiltroAttivi = [state.globalePreFiltroAdp];
  }

  // ⭐ FIX: applica davvero il filtro "adempimenti" selezionato nel select
  // sopra la tabella (prima veniva letto solo per mostrare i badge, senza
  // filtrare i dati).
  if (ctx8.adpFiltroAttivi.length > 0) {
    const adpFiltroSet = {};
    for (let afIdx = 0; afIdx < ctx8.adpFiltroAttivi.length; afIdx++) {
      adpFiltroSet[ctx8.adpFiltroAttivi[afIdx]] = true;
    }
    ctx8.data = ctx8.data.filter(function (r) {
      return adpFiltroSet[r.adempimento_nome];
    });
  }

  const filtroClienteStatoLabels = {
    con_in_corso: "🔄 Con almeno 1 in corso",
    senza_in_corso: "✅ Senza in corso",
    tutti_completati: "🏆 Tutto completato",
    con_da_fare: "Con almeno 1 da fare",
    solo_da_fare: "🚨 Solo da fare",
    non_completati: "⚠️ Non al 100%",
    con_na: "➖ Con almeno 1 N/A",
  };

  ctx8.filtroClienteStatoBadge = "";
  if (ctx8.filtroClienteStato) {
    ctx8.filtroClienteStatoBadge =
      '<div style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:5px 12px;background:color-mix(in srgb, var(--yellow) 9%, transparent);border:1px solid color-mix(in srgb, var(--yellow) 27%, transparent);border-radius:20px;font-size:12px;color:var(--yellow)">' +
      "<span>Filtro clienti:</span>" +
      "<strong>" +
      (filtroClienteStatoLabels[ctx8.filtroClienteStato] ||
        ctx8.filtroClienteStato) +
      "</strong>" +
      '<button onclick="document.getElementById(\'glob-filtro-cliente-stato\').value=\'\';applyGlobaleFiltriLocali()" style="background:none;border:none;color:var(--yellow);cursor:pointer;font-size:13px;padding:0 2px;line-height:1" title="Rimuovi filtro">✕</button>' +
      "</div>";
  }

  ctx8.clienteSelBadge = "";
}
