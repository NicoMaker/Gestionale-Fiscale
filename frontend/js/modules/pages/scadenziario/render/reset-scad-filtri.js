function resetScadFiltri() {
  // Reset stato
  const statoSelect = document.getElementById("scad-filtro-stato");
  if (statoSelect) {
    Array.from(statoSelect.options).forEach((o) => (o.selected = false));
    if (statoSelect._ssRefresh) statoSelect._ssRefresh();
  }
  // Reset adp
  const adpSelect = document.getElementById("scad-filtro-adp");
  if (adpSelect) {
    Array.from(adpSelect.options).forEach((o) => (o.selected = false));
    if (adpSelect._ssRefresh) adpSelect._ssRefresh();
  }
  const adpFilterSearch = document.getElementById("adp-filter-search");
  if (adpFilterSearch) adpFilterSearch.value = "";

  document.querySelectorAll(".adempimento-filter-btn").forEach((btn) => {
    btn.classList.remove("active");
    btn.style.display = "";
  });

  if (state.scadenzario) renderScadenzarioTabella(state.scadenzario);
}

function renderScadenzarioTabellaParte1(ctx12) {
  ctx12.c = state.selectedCliente;
  if (!ctx12.c) return { v: undefined };

  aggiornaFiltroAdpScad(ctx12.data);

  // ── Filtro per adempimenti ──
  const adpFiltroIds = getScadFiltroAdpIds();
  ctx12.dataFiltrata = adpFiltroIds.length
    ? ctx12.data.filter((r) => adpFiltroIds.includes(String(r.id_adempimento)))
    : ctx12.data;

  // ── Filtro per stato (multiselect) ──
  const statoSelect = document.getElementById("scad-filtro-stato");
  const statiSelezionati = statoSelect
    ? Array.from(statoSelect.selectedOptions || []).map((o) => o.value)
    : [];
  if (statiSelezionati.length > 0) {
    ctx12.dataFiltrata = ctx12.dataFiltrata.filter((r) =>
      statiSelezionati.includes(r.stato),
    );
  }

  // ── Calcoli statistiche ──
  ctx12.totale = ctx12.dataFiltrata.length;
  ctx12.comp = ctx12.dataFiltrata.filter(
    (r) => r.stato === "completato",
  ).length;
  ctx12.daF = ctx12.dataFiltrata.filter((r) => r.stato === "da_fare").length;
  ctx12.inC = ctx12.dataFiltrata.filter((r) => r.stato === "in_corso").length;
  ctx12.perc =
    ctx12.totale > 0 ? Math.round((ctx12.comp / ctx12.totale) * 100) : 0;
  ctx12.avatar = getAvatar(ctx12.c.nome);
  ctx12.tipColor =
    ctx12.c.tipologia_colore || getTipologiaColor(ctx12.c.tipologia_codice);
  ctx12.sottotipoLabel =
    ctx12.c.sottotipologia_nome || getLabelSottotipologia(ctx12.c);

  ctx12.col2Map = {
    privato: "Privato",
    ditta: "Ditta Ind.",
    socio: "Socio",
    professionista: "Prof.",
  };
  ctx12.col3Map = {
    ordinario: "Ord.",
    semplificato: "Sempl.",
    forfettario: "Forf.",
    ordinaria: "Ord.",
    semplificata: "Sempl.",
  };
  ctx12.pgColor =
    ctx12.perc === 100
      ? "var(--green)"
      : ctx12.perc > 50
        ? "var(--yellow)"
        : "var(--red)";

  const hasDati = ctx12.data && ctx12.data.length > 0;
  const mancanti = getAdempimentiMancanti();
  const tuttiGenerati =
    hasDati && state.adempimenti.length > 0 && mancanti.length === 0;
  const hasDatiDaGenerare = !tuttiGenerati;

  let generaBtnClass = "btn btn-sm btn-orange";
  let generaBtnTitle = "Genera adempimenti mancanti per l'anno selezionato";
  let generaBtnIcon = "⚡";

  if (!hasDati) {
    generaBtnTitle =
      "Nessun adempimento presente. Genera lo scadenzario per l'anno selezionato";
  } else if (tuttiGenerati) {
    generaBtnClass = "btn btn-sm btn-success";
    generaBtnTitle =
      "✅ Tutti gli adempimenti sono già stati generati per quest'anno";
    generaBtnIcon = "✓";
  } else {
    generaBtnTitle = `Genera ${mancanti.length} adempimento/i mancante/i per l'anno selezionato`;
  }

  const adpFiltroNomi = adpFiltroIds.map((id) => {
    const r = ctx12.data.find((x) => String(x.id_adempimento) === id);
    return { id, nome: r ? r.adempimento_nome : id };
  });
  ctx12.filtroBadge = adpFiltroNomi.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:6px">` +
      adpFiltroNomi
        .map(
          (
            f,
          ) => `<span style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:color-mix(in srgb, var(--accent) 9%, transparent);border:1px solid color-mix(in srgb, var(--accent) 27%, transparent);border-radius:20px;font-size:12px;color:var(--accent)">
        🔍 ${escAttr(f.nome)}
        <button onclick="filtraScadPerAdp(${f.id})" style="background:none;border:none;color:var(--accent);cursor:pointer;font-size:13px;padding:0 2px;line-height:1" title="Rimuovi questo filtro">✕</button>
      </span>`,
        )
        .join("") +
      (adpFiltroNomi.length > 1
        ? `<button onclick="resetScadFiltri()" class="btn btn-xs" style="font-size:11px">✕ Cancella tutti</button>`
        : "") +
      `</div>`
    : "";

  ctx12.configAnnoInfo =
    ctx12.c.config_anno && ctx12.c.config_anno !== state.anno
      ? `<div class="infobox" style="margin-bottom:12px;font-size:12px;background:color-mix(in srgb, var(--yellow) 9%, transparent);color:var(--yellow)">
        ⚠️ Configurazione ereditata dall'anno ${ctx12.c.config_anno} (nessuna configurazione specifica per il ${state.anno})
       </div>`
      : "";
}
